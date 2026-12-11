import type { SqliteDatabase } from '../../config/database.js';
import type { EventInput, EventItem, EventSearch } from './event.types.js';
export declare class EventRepository {
    private readonly database;
    constructor(database: SqliteDatabase);
    findById(id: string): EventItem | undefined;
    listUpcoming(search?: EventSearch, now?: string): EventItem[];
    create(input: EventInput & {
        ticketPriceCents: number;
    }): EventItem;
    update(id: string, input: EventInput & {
        ticketPriceCents: number;
    }): EventItem;
    delete(id: string): void;
    addSeats(id: string, seats: number): EventItem;
    decrementSeats(id: string, tickets: number, now: string): boolean;
    incrementSeats(id: string, tickets: number): void;
}
