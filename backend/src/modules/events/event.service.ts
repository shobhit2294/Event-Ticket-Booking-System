import { HttpError } from '../../shared/errors.js';
import { toCents } from '../../shared/money.js';
import { EventRepository } from './event.repository.js';
import type { EventInput, EventItem, EventSearch } from './event.types.js';

export class EventService {
  constructor(private readonly repository: EventRepository) {}

  list(search: EventSearch = {}): EventItem[] {
    if (search.minPrice !== undefined && search.maxPrice !== undefined && search.minPrice > search.maxPrice) {
      throw new HttpError(400, 'Minimum price cannot exceed maximum price.');
    }
    if (search.from && search.to && search.from > search.to) {
      throw new HttpError(400, 'Start date must be before end date.');
    }
    return this.repository.listUpcoming(search);
  }

  listAll(): EventItem[] {
    return this.repository.listAll();
  }

  getById(id: string): EventItem {
    const event = this.repository.findById(id);
    if (!event) throw new HttpError(404, 'Event not found.');
    return event;
  }

  create(input: EventInput): EventItem {
    return this.repository.create(this.normalize(input));
  }

  update(id: string, input: EventInput): EventItem {
    this.getById(id);
    return this.repository.update(id, this.normalize(input));
  }

  delete(id: string): void {
    this.repository.delete(id);
  }

  addSeats(id: string, seats: number): EventItem {
    return this.repository.addSeats(id, seats);
  }

  private normalize(input: EventInput): EventInput & { ticketPriceCents: number } {
    const startsAt = new Date(input.startsAt);
    if (Number.isNaN(startsAt.getTime())) throw new HttpError(400, 'Event date and time are invalid.');
    return {
      ...input,
      eventCode: input.eventCode.trim().toUpperCase(),
      name: input.name.trim(),
      venue: input.venue.trim(),
      startsAt: startsAt.toISOString(),
      ticketPrice: Number(input.ticketPrice.toFixed(2)),
      ticketPriceCents: toCents(input.ticketPrice),
    };
  }
}
