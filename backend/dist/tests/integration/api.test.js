import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createDatabase } from '../../src/config/database.js';
const TEST_SECRET = 'test-only-secret-that-is-long-enough';
const inFuture = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
describe('Event Ticket Booking API', () => {
    let app;
    let db;
    let bookingNotificationCount = 0;
    let cancellationNotificationCount = 0;
    let halfSoldAlertCount = 0;
    beforeEach(() => {
        db = createDatabase(':memory:');
        bookingNotificationCount = 0;
        cancellationNotificationCount = 0;
        halfSoldAlertCount = 0;
        app = createApp(db, {
            jwtSecret: TEST_SECRET,
            seedDemoEvents: false,
            emailNotifications: {
                sendRegistrationNotification: async () => true,
                sendBookingConfirmation: async () => { bookingNotificationCount += 1; return true; },
                sendBookingCancellation: async () => { cancellationNotificationCount += 1; return true; },
                sendHalfSoldAlert: async () => { halfSoldAlertCount += 1; return true; },
            },
        });
    });
    afterEach(() => db.close());
    async function register(email) {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Test Guest',
            email,
            password: 'correct-horse-21',
        });
        expect(response.status).toBe(201);
        return response.body.token;
    }
    async function createAdmin(email = 'admin@example.com') {
        await register(email);
        db.prepare('UPDATE users SET role = ? WHERE email = ?').run('admin', email);
        const response = await request(app).post('/api/auth/login').send({
            email,
            password: 'correct-horse-21',
        });
        expect(response.status).toBe(200);
        return response.body.token;
    }
    async function createEvent(adminToken, overrides = {}) {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            eventCode: 'LIVE-2027',
            name: 'Live 2027',
            venue: 'The Forum',
            category: 'concert',
            startsAt: inFuture(180),
            ticketPrice: 12.5,
            seatsAvailable: 3,
            ...overrides,
        });
        expect(response.status).toBe(201);
        return response.body.event;
    }
    it('registers users and returns a token without granting admin access', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Avery Chen',
            email: 'avery@example.com',
            password: 'correct-horse-21',
        });
        expect(response.status).toBe(201);
        expect(response.body.token).toEqual(expect.any(String));
        expect(response.body.user).toMatchObject({ email: 'avery@example.com', role: 'user' });
        expect(response.body.registrationNotificationSent).toBe(true);
    });
    it('keeps registration successful when its notification email delivery is unavailable', async () => {
        app = createApp(db, {
            jwtSecret: TEST_SECRET,
            seedDemoEvents: false,
            emailNotifications: {
                sendRegistrationNotification: async () => false,
                sendBookingConfirmation: async () => false,
                sendBookingCancellation: async () => false,
                sendHalfSoldAlert: async () => false,
            },
        });
        const response = await request(app).post('/api/auth/register').send({
            name: 'Avery Chen',
            email: 'avery@example.com',
            password: 'correct-horse-21',
        });
        expect(response.status).toBe(201);
        expect(response.body.registrationNotificationSent).toBe(false);
        expect(response.body.user).toMatchObject({ email: 'avery@example.com', role: 'user' });
    });
    it('tracks event sales and sends a single admin alert when half the seats sell', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken, { seatsAvailable: 4 });
        const guestToken = await register('guest@example.com');
        for (const tickets of [1, 1, 1]) {
            const response = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${guestToken}`)
                .send({ tickets });
            expect(response.status).toBe(201);
        }
        expect(bookingNotificationCount).toBe(3);
        expect(halfSoldAlertCount).toBe(1);
        const managed = await request(app)
            .get('/api/events/manage')
            .set('Authorization', `Bearer ${adminToken}`);
        const trackedEvent = managed.body.events.find((item) => item.id === event.id);
        expect(trackedEvent).toMatchObject({ totalSeats: 4, ticketsSold: 3, seatsAvailable: 1 });
    });
    it('rejects duplicate event codes with a clear conflict response', async () => {
        const adminToken = await createAdmin();
        await createEvent(adminToken);
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            eventCode: 'LIVE-2027',
            name: 'Another Show',
            venue: 'Other Hall',
            category: 'theatre',
            startsAt: inFuture(181),
            ticketPrice: 20,
            seatsAvailable: 30,
        });
        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/event code/i);
    });
    it('limits the management event list to admins and includes past events', async () => {
        const guestToken = await register('guest@example.com');
        const adminToken = await createAdmin();
        await createEvent(adminToken, {
            eventCode: 'PAST-2027',
            startsAt: new Date(Date.now() - 60_000).toISOString(),
        });
        await createEvent(adminToken, { eventCode: 'NEXT-2027' });
        const publicEvents = await request(app).get('/api/events');
        expect(publicEvents.body.events.map((event) => event.eventCode)).toEqual(['NEXT-2027']);
        const unauthenticated = await request(app).get('/api/events/manage');
        expect(unauthenticated.status).toBe(401);
        const forbidden = await request(app)
            .get('/api/events/manage')
            .set('Authorization', `Bearer ${guestToken}`);
        expect(forbidden.status).toBe(403);
        const managedEvents = await request(app)
            .get('/api/events/manage')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(managedEvents.status).toBe(200);
        expect(managedEvents.body.events.map((event) => event.eventCode)).toEqual([
            'PAST-2027', 'NEXT-2027',
        ]);
    });
    it('restricts event management to admins and supports updates, seat additions, and deletion', async () => {
        const guestToken = await register('guest@example.com');
        const unauthorized = await request(app).post('/api/events').send({});
        expect(unauthorized.status).toBe(401);
        const forbidden = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${guestToken}`)
            .send({});
        expect(forbidden.status).toBe(403);
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken);
        const update = await request(app)
            .put(`/api/events/${event.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            eventCode: 'LIVE-UPDATED',
            name: 'Live 2027: New Set',
            venue: 'The Forum, Hall B',
            category: 'concert',
            startsAt: inFuture(180),
            ticketPrice: 14,
            seatsAvailable: 3,
        });
        expect(update.status).toBe(200);
        expect(update.body.event.name).toBe('Live 2027: New Set');
        const secondEvent = await createEvent(adminToken, { eventCode: 'LIVE-SECOND' });
        const duplicateUpdate = await request(app)
            .put(`/api/events/${secondEvent.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            eventCode: 'LIVE-UPDATED',
            name: 'Another Event',
            venue: 'Other Hall',
            category: 'theatre',
            startsAt: inFuture(200),
            ticketPrice: 18,
            seatsAvailable: 30,
        });
        expect(duplicateUpdate.status).toBe(409);
        const addSeats = await request(app)
            .post(`/api/events/${event.id}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 7 });
        expect(addSeats.status).toBe(200);
        expect(addSeats.body.event.seatsAvailable).toBe(10);
        const deletion = await request(app)
            .delete(`/api/events/${event.id}`)
            .set('Authorization', `Bearer ${adminToken}`);
        expect(deletion.status).toBe(204);
        expect((await request(app).get(`/api/events/${event.id}`)).status).toBe(404);
    });
    it('books tickets, records the price snapshot, and restores seats on cancellation', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken);
        const guestToken = await register('guest@example.com');
        const bookingResponse = await request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${guestToken}`)
            .send({ tickets: 2 });
        expect(bookingResponse.status).toBe(201);
        expect(bookingResponse.body.booking).toMatchObject({ tickets: 2, totalPrice: 25, status: 'confirmed' });
        const eventAfterBooking = await request(app).get(`/api/events/${event.id}`);
        expect(eventAfterBooking.body.event.seatsAvailable).toBe(1);
        const bookings = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${guestToken}`);
        expect(bookings.body.bookings).toHaveLength(1);
        const bookingId = bookings.body.bookings[0].id;
        const cancellation = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${guestToken}`);
        expect(cancellation.status).toBe(200);
        expect(cancellation.body.booking.status).toBe('cancelled');
        expect(cancellationNotificationCount).toBe(1);
        const eventAfterCancellation = await request(app).get(`/api/events/${event.id}`);
        expect(eventAfterCancellation.body.event.seatsAvailable).toBe(3);
    });
    it('does not change inventory for invalid ticket counts or sold-out requests', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken);
        const guestToken = await register('guest@example.com');
        for (const tickets of [0, -1, 1.5]) {
            const response = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${guestToken}`)
                .send({ tickets });
            expect(response.status).toBe(400);
        }
        const tooMany = await request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${guestToken}`)
            .send({ tickets: 4 });
        expect(tooMany.status).toBe(409);
        const latest = await request(app).get(`/api/events/${event.id}`);
        expect(latest.body.event.seatsAvailable).toBe(3);
    });
    it('prevents another user from cancelling a booking and rejects repeat cancellation', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken);
        const guestToken = await register('guest@example.com');
        const otherToken = await register('other@example.com');
        const booking = await request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${guestToken}`)
            .send({ tickets: 1 });
        const bookingId = booking.body.booking.id;
        const forbidden = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${otherToken}`);
        expect(forbidden.status).toBe(403);
        const cancelled = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${guestToken}`);
        expect(cancelled.status).toBe(200);
        const repeated = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${guestToken}`);
        expect(repeated.status).toBe(409);
    });
    it('rejects booking a past event without changing its available seats', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken, { startsAt: new Date(Date.now() - 60_000).toISOString() });
        const guestToken = await register('guest@example.com');
        const response = await request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${guestToken}`)
            .send({ tickets: 1 });
        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/started/i);
        const latest = await request(app).get(`/api/events/${event.id}`);
        expect(latest.body.event.seatsAvailable).toBe(3);
    });
    it('does not allow a confirmed booking to be cancelled after the event starts', async () => {
        const adminToken = await createAdmin();
        const event = await createEvent(adminToken);
        const guestToken = await register('guest@example.com');
        const booking = await request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${guestToken}`)
            .send({ tickets: 1 });
        const bookingId = booking.body.booking.id;
        await request(app)
            .put(`/api/events/${event.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            eventCode: 'LIVE-2027',
            name: 'Live 2027',
            venue: 'The Forum',
            category: 'concert',
            startsAt: new Date(Date.now() - 60_000).toISOString(),
            ticketPrice: 12.5,
            seatsAvailable: 2,
        });
        const cancellation = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${guestToken}`);
        expect(cancellation.status).toBe(409);
        expect(cancellation.body.message).toMatch(/before the event starts/i);
        const bookings = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${guestToken}`);
        expect(bookings.body.bookings[0].status).toBe('confirmed');
        expect((await request(app).get(`/api/events/${event.id}`)).body.event.seatsAvailable).toBe(2);
    });
    it('searches upcoming events by query, category, date and price range', async () => {
        const adminToken = await createAdmin();
        await createEvent(adminToken, { name: 'Jazz Under Stars', category: 'concert', ticketPrice: 12.5 });
        await createEvent(adminToken, {
            eventCode: 'TECH-2027',
            name: 'Design Systems Summit',
            venue: 'Innovation Center',
            category: 'conference',
            startsAt: inFuture(210),
            ticketPrice: 99,
            seatsAvailable: 80,
        });
        const response = await request(app).get('/api/events/search').query({
            q: 'jazz',
            category: 'concert',
            minPrice: 10,
            maxPrice: 20,
            from: new Date().toISOString().slice(0, 10),
            to: inFuture(365).slice(0, 10),
        });
        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].name).toBe('Jazz Under Stars');
    });
});
//# sourceMappingURL=api.test.js.map