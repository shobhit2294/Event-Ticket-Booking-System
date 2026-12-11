import type { SqliteDatabase } from '../../config/database.js';
import { BookingRepository } from './booking.repository.js';
import { EventRepository } from '../events/event.repository.js';
import type { Booking } from './booking.types.js';
export declare class BookingService {
    private readonly database;
    private readonly bookings;
    private readonly events;
    constructor(database: SqliteDatabase, bookings: BookingRepository, events: EventRepository);
    book(userId: string, eventId: string, tickets: number): Booking;
    listMine(userId: string): Booking[];
    cancel(userId: string, bookingId: string): Booking;
}
