import { EventRepository } from './event.repository.js';
import type { EventInput, EventItem, EventSearch } from './event.types.js';
export declare class EventService {
    private readonly repository;
    constructor(repository: EventRepository);
    list(search?: EventSearch): EventItem[];
    listAll(): EventItem[];
    getById(id: string): EventItem;
    create(input: EventInput): EventItem;
    update(id: string, input: EventInput): EventItem;
    delete(id: string): void;
    addSeats(id: string, seats: number): EventItem;
    private normalize;
}
