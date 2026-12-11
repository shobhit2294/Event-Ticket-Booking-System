import { HttpError } from '../../shared/errors.js';
import { toCents } from '../../shared/money.js';
export class EventService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    list(search = {}) {
        if (search.minPrice !== undefined && search.maxPrice !== undefined && search.minPrice > search.maxPrice) {
            throw new HttpError(400, 'Minimum price cannot exceed maximum price.');
        }
        if (search.from && search.to && search.from > search.to) {
            throw new HttpError(400, 'Start date must be before end date.');
        }
        return this.repository.listUpcoming(search);
    }
    listAll() {
        return this.repository.listAll();
    }
    getById(id) {
        const event = this.repository.findById(id);
        if (!event)
            throw new HttpError(404, 'Event not found.');
        return event;
    }
    create(input) {
        return this.repository.create(this.normalize(input));
    }
    update(id, input) {
        this.getById(id);
        return this.repository.update(id, this.normalize(input));
    }
    delete(id) {
        this.repository.delete(id);
    }
    addSeats(id, seats) {
        return this.repository.addSeats(id, seats);
    }
    normalize(input) {
        const startsAt = new Date(input.startsAt);
        if (Number.isNaN(startsAt.getTime()))
            throw new HttpError(400, 'Event date and time are invalid.');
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
//# sourceMappingURL=event.service.js.map