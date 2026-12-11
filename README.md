# Gather — Event Ticket Booking

Gather is a full-stack event discovery and ticket booking app built for the Incubyte Event Ticket Booking System assessment. Attendees can find upcoming events, filter the catalogue, reserve tickets, and manage cancellations. Organizers can create and maintain events from a protected admin studio.

The backend is an Express REST API written in TypeScript. It stores users, events, and bookings in a persistent SQLite database. The frontend is a responsive React single-page app styled with Tailwind CSS and a small set of custom design styles.

## Screenshots

Screenshots for the discover page and organizer studio are not included in this checkout.

## Features

### Attendees

- Register and sign in with an email and password. Passwords are stored as bcrypt hashes, authenticated routes use 30-day JWTs, and users receive email notifications after registration, booking, and cancellation when SMTP is configured.
- Stay signed in across visits; sign out clears the saved email from the next sign-in form.
- Browse upcoming concerts, conferences, sports, theatre, and other events.
- Search by event name, venue, or event code. Filter by category, date range, and ticket price.
- Book one or more tickets while seats are available. Inventory is reduced in a SQLite transaction, and each booking keeps the ticket price charged at the time of booking.
- View booking history, cancel a confirmed booking before the event starts, and see the released seats returned to the event.

### Organizers

- Create, update, and delete events. Event codes are unique, including when an existing event is updated.
- Add seats to an event without changing its other details.
- Track tickets sold, seats available, and event capacity in the organizer studio; receive an email alert when an event first reaches 50% sold.
- Organizer access is granted only to accounts created from the server environment; public registration always creates an attendee account.

## Technology

- Backend: Node.js 24, TypeScript, Express 5, SQLite (`better-sqlite3`), bcrypt, JWT, and Zod validation.
- Frontend: React 19, TypeScript, Vite, Tailwind CSS, and Lucide icons.
- Tests: Vitest, Supertest, and an isolated in-memory SQLite database per integration test.
- Local containers: Docker Compose with a named persistent volume for SQLite data.

## High-level design and flows

The React app sends JSON requests to the Express API. Authentication middleware checks JWTs on protected routes, and Zod validates request bodies. Services enforce event and booking rules; repositories read and write the persistent SQLite database. Booking and cancellation changes are transactional. The notification service sends SMTP email when configured, while booking itself remains successful if email delivery is unavailable.

The diagrams are collapsible so you can expand only the view you want.

<details>
<summary>High-level architecture</summary>

```mermaid
flowchart LR
  subgraph Browser[Browser]
    SPA[React single-page app<br/>Discover · Sign in · My Bookings · Admin]
  end

  subgraph API[Node.js and Express API]
    Routes[REST routes]
    Security[JWT authentication<br/>Zod validation]
    Services[Auth · Event · Booking services]
    Repositories[Repositories]
    Notifications[SMTP notification service]
    Routes --> Security --> Services --> Repositories
    Services --> Notifications
  end

  Database[(SQLite database<br/>Users · Events · Bookings · Migrations)]
  SMTP[SMTP provider]

  SPA -->|JSON over HTTP; JWT on protected requests| Routes
  Repositories -->|Persistent reads and writes| Database
  Notifications -->|Welcome, booking, cancellation,<br/>and 50% sold alerts| SMTP
```

</details>

<details>
<summary>Attendee and organizer flows</summary>

```mermaid
flowchart TD
  Visitor[Visitor] --> Auth[Register or log in]
  Auth --> Session[Validate credentials; issue JWT]
  Auth -->|Registration| Welcome[Send welcome notification when SMTP is configured]
  Session --> Discover[Browse and search upcoming events]
  Discover --> Choose[Choose ticket quantity]
  Choose --> Check{Valid quantity, future event,<br/>and enough seats?}
  Check -->|No| Error[Return a clear error;<br/>keep inventory unchanged]
  Check -->|Yes| Book[Transaction: reduce seats<br/>and save confirmed booking]
  Book --> BookingNotice[Send booking notification when SMTP is configured]
  Book --> MyBookings[View My Bookings]
  MyBookings --> CancelCheck{Booking owner, confirmed,<br/>and event not started?}
  CancelCheck -->|No| CancelError[Reject cancellation]
  CancelCheck -->|Yes| Cancel[Transaction: mark cancelled<br/>and return seats]
  Cancel --> CancelNotice[Send cancellation notification when SMTP is configured]

  Organizer[Organizer] --> AdminLogin[Log in with designated admin account]
  AdminLogin --> AdminCheck{Valid JWT and admin role?}
  AdminCheck -->|No| Forbidden[Reject admin request]
  AdminCheck -->|Yes| Studio[Create, update, or delete events;<br/>add seats]
  Studio --> Track[Track sold tickets,<br/>capacity, and availability]
  Book --> Track
  Track --> Threshold{First reaches 50% sold?}
  Threshold -->|Yes| AdminNotice[Send admin email alert when SMTP is configured]
```

</details>

## Project structure

```text
.
├── backend/
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/database.ts
│   │   ├── db/migrations/001_initial.sql, 002_event_sales_tracking.sql
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── events/
│   │   │   └── bookings/
│   │   ├── middleware/
│   │   └── scripts/seedAdmin.ts
│   ├── tests/unit/
│   └── tests/integration/
├── frontend/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       └── services/
├── docker-compose.yml
└── README.md
```

## Run locally

### Prerequisites

- Node.js 24 or later and npm 11 or later.
- No separate database server is needed. The API creates `backend/data/event-booking.sqlite` and applies its migration on first start.

### 1. Configure the backend

In PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` and set `JWT_SECRET` to a private random value with at least 32 characters. To enable the organizer studio, also set both `ADMIN_EMAIL` and `ADMIN_PASSWORD`; the server creates the first admin on startup, or updates the password and promotes an existing account with that email. Use a password of at least 12 characters. Do not commit `.env`.

To send registration, booking, cancellation, and half-sold notifications, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS` in `backend/.env`; `MAIL_FROM` is optional and defaults to the SMTP user. Use port 587 with `SMTP_SECURE=false` for STARTTLS, or port 465 with `SMTP_SECURE=true`. Account creation and bookings still succeed if email delivery is unavailable.

Then start the API:

```powershell
cd backend
npm ci
npm run dev
```

The API listens on `http://localhost:5000`. The seeded upcoming event catalogue is added when the database is empty.

### 2. Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the backend.

### Run with Docker Compose

Create `backend/.env` as above, then run from the repository root:

```powershell
docker compose up --build
```

The app is available at `http://localhost:5173`, the API at `http://localhost:5000`, and the SQLite database is kept in the `event-ticket-data` named volume.

## Tests and build

The backend tests use a fresh in-memory database for each integration test. They cover attendee registration notifications, admin-only event management, event-code uniqueness, event filtering, booking totals and price snapshots, inventory limits, past-event booking, booking ownership, repeat cancellation, seat restoration, sold-ticket tracking, and the 50% admin alert.

Run the suite and production builds:

```powershell
cd backend
npm test
npm run build

cd ../frontend
npm run build
```

### Test report

| Check | Result |
| --- | --- |
| Backend unit and integration tests | 19 passed, 0 failed |
| Backend TypeScript compile and migration copy | Passed |
| Frontend TypeScript and Vite production build | Passed |

The visible Git history in this checkout contains eight commits. It does not include AI co-author trailers or show a complete red-green-refactor sequence, so those process requirements are not evidenced by this history.

## API reference

All request and response bodies use JSON. Authentication uses `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create an attendee account and return a JWT. |
| `POST` | `/api/auth/login` | Public | Sign in and return a JWT. |
| `GET` | `/api/events` | Public | List upcoming events. |
| `GET` | `/api/events/search` | Public | Search with `q`, `name`, `venue`, `category`, `from`, `to`, `minPrice`, and `maxPrice` query parameters. |
| `GET` | `/api/events/manage` | Admin | List all events, including past events, in the organizer studio. |
| `GET` | `/api/events/:id` | Public | Read event details and current seat availability. |
| `POST` | `/api/events` | Admin | Create an event. |
| `PUT` | `/api/events/:id` | Admin | Update an event. |
| `DELETE` | `/api/events/:id` | Admin | Delete an event without booking history. |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats with `{ "seats": 50 }`. |
| `POST` | `/api/events/:id/book` | Signed-in attendee | Book tickets with `{ "tickets": 2 }`. |
| `GET` | `/api/bookings/me` | Signed-in attendee | List the current user’s bookings. |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel a confirmed booking before its event starts. |
| `GET` | `/api/health` | Public | API health check. |

Event creation and update use `eventCode`, `name`, `venue`, `category`, `startsAt` (ISO 8601), `ticketPrice`, and `seatsAvailable`. Event responses also include `totalSeats` and `ticketsSold` for the organizer studio. Price ranges are stored as integer cents. Booking and seat changes run in a transaction so a failed booking does not change inventory.

## My AI Usage

I used OpenAI Codex (ChatGPT) during this assessment to read the requirements, plan the module boundaries and API behaviors, review the backend and frontend, diagnose build issues, and prepare this documentation. I checked the requirements against the API and UI, then used the existing backend suite and production builds to review the implementation. The current run passed all 19 backend tests and both backend and frontend builds.

AI sped up code review and implementation, while I still needed to check edge cases such as overselling, price snapshots, cancellation ownership, and seat restoration. The exact, unedited AI chat exports required by the assessment are not included in this checkout. Add every exported session under `prompts/` before submission; a summary is not a substitute.

## Assessment context

The assessment PDF was checked against the current code. The feature implementation and test/build checks pass, but screenshots and exact AI chat exports are still missing from this checkout. The visible Git history also lacks the required AI co-author trailers and does not prove a complete TDD sequence. Confirm that this is a fresh repository and that its first commit followed receipt of the assessment before submitting.
