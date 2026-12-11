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

## Project structure

```text
.
├── backend/
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/database.ts
│   │   ├── db/migrations/001_initial.sql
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

The visible Git history in this checkout contains only the `Initial commit`; the test-first and implementation commit sequence and their AI co-author trailers are not present here.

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

I used OpenAI Codex (ChatGPT) during this assessment to read the requirements, plan the module boundaries and API behaviors, draft the test cases, implement the backend and frontend, diagnose build issues, and prepare this documentation. The backend tests were written before the API implementation. I used their red result to confirm the missing behavior, then implemented the API and repeated the suite until it passed.

AI sped up the initial project structure and let me spend more time checking business rules such as overselling, price snapshots, cancellation ownership, and seat restoration. Generated code still needed review: I ran the backend tests and both production builds, fixed issues reported by those checks, and kept secrets and real payment processing out of the repository. Assessment chat records are not included in this checkout.

## Assessment context

The original assessment PDF is supplied outside this repository. The related conversation link and textual session copy are not included in this checkout, so the original rubric could not be checked line by line here.
