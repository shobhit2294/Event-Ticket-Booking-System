import type { SqliteDatabase } from '../../config/database.js';
import { HttpError } from '../../shared/errors.js';
import { BookingRepository } from './booking.repository.js';
import { EventRepository } from '../events/event.repository.js';
import type { Booking } from './booking.types.js';

export class BookingService {
  constructor(
    private readonly database: SqliteDatabase,
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
  ) {}

  book(userId: string, eventId: string, tickets: number): Booking {
    const now = new Date().toISOString();
    const event = this.events.findById(eventId);
    if (!event) throw new HttpError(404, 'Event not found.');
    if (Date.parse(event.startsAt) <= Date.parse(now)) throw new HttpError(409, 'Tickets cannot be booked for an event that has started.');
    if (event.seatsAvailable < tickets) throw new HttpError(409, 'There are not enough seats available for this booking.');

    return this.database.transaction(() => {
      if (!this.events.decrementSeats(eventId, tickets, now)) {
        throw new HttpError(409, 'There are not enough seats available for this booking.');
      }
      return this.bookings.create({
        userId,
        eventId,
        tickets,
        unitPriceCents: event.ticketPriceCents,
      });
    })();
  }

  listMine(userId: string): Booking[] {
    return this.bookings.findByUser(userId);
  }

  cancel(userId: string, bookingId: string): Booking {
    return this.database.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new HttpError(404, 'Booking not found.');
      if (booking.userId !== userId) throw new HttpError(403, 'You can only cancel your own bookings.');
      if (booking.status === 'cancelled') throw new HttpError(409, 'This booking has already been cancelled.');
      if (Date.parse(booking.startsAt) <= Date.now()) throw new HttpError(409, 'Bookings can only be cancelled before the event starts.');

      this.bookings.setCancelled(bookingId);
      this.events.incrementSeats(booking.eventId, booking.tickets);
      return this.bookings.findById(bookingId)!;
    })();
  }
}
