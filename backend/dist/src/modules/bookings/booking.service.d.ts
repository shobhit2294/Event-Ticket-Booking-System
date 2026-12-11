import type { SqliteDatabase } from '../../config/database.js';
import { BookingRepository } from './booking.repository.js';
import { EventRepository } from '../events/event.repository.js';
import type { Booking } from './booking.types.js';
import type { User } from '../auth/auth.types.js';
import { type EmailNotificationService } from '../notifications/notificationEmail.service.js';
export declare class BookingService {
    private readonly database;
    private readonly bookings;
    private readonly events;
    private readonly notifications;
    constructor(database: SqliteDatabase, bookings: BookingRepository, events: EventRepository, notifications?: EmailNotificationService);
    book(user: User, eventId: string, tickets: number): Promise<Booking>;
    listMine(userId: string): Booking[];
    cancel(user: User, bookingId: string): Promise<Booking>;
    private trySend;
}
