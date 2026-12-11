import type { SqliteDatabase } from '../../config/database.js';
import type { Booking } from './booking.types.js';
export declare class BookingRepository {
    private readonly database;
    constructor(database: SqliteDatabase);
    create(input: {
        userId: string;
        eventId: string;
        tickets: number;
        unitPriceCents: number;
    }): Booking;
    findById(id: string): Booking | undefined;
    findByUser(userId: string): Booking[];
    setCancelled(id: string): void;
}
