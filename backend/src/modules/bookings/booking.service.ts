import type { SqliteDatabase } from '../../config/database.js';
import { HttpError } from '../../shared/errors.js';
import { BookingRepository } from './booking.repository.js';
import { EventRepository } from '../events/event.repository.js';
import type { Booking } from './booking.types.js';
import type { User } from '../auth/auth.types.js';
import { SmtpEmailNotificationService, type EmailNotificationService } from '../notifications/notificationEmail.service.js';

export class BookingService {
  constructor(
    private readonly database: SqliteDatabase,
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly notifications: EmailNotificationService = new SmtpEmailNotificationService(),
  ) {}

  async book(user: User, eventId: string, tickets: number): Promise<Booking> {
    const now = new Date().toISOString();
    const event = this.events.findById(eventId);
    if (!event) throw new HttpError(404, 'Event not found.');
    if (Date.parse(event.startsAt) <= Date.parse(now)) throw new HttpError(409, 'Tickets cannot be booked for an event that has started.');
    if (event.seatsAvailable < tickets) throw new HttpError(409, 'There are not enough seats available for this booking.');

    const result = this.database.transaction(() => {
      if (!this.events.decrementSeats(eventId, tickets, now)) {
        throw new HttpError(409, 'There are not enough seats available for this booking.');
      }
      const booking = this.bookings.create({
        userId: user.id,
        eventId,
        tickets,
        unitPriceCents: event.ticketPriceCents,
      });
      const notifyAdmin = this.events.claimHalfSoldNotification(eventId);
      return { booking, notifyAdmin, event: this.events.findById(eventId)! };
    })();

    await this.trySend(() => this.notifications.sendBookingConfirmation(user, result.booking));
    if (result.notifyAdmin) {
      const emailSent = await this.trySend(() => this.notifications.sendHalfSoldAlert(result.event));
      if (!emailSent) this.events.resetHalfSoldNotification(eventId);
    }
    return result.booking;
  }

  listMine(userId: string): Booking[] {
    return this.bookings.findByUser(userId);
  }

  async cancel(user: User, bookingId: string): Promise<Booking> {
    const booking = this.database.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new HttpError(404, 'Booking not found.');
      if (booking.userId !== user.id) throw new HttpError(403, 'You can only cancel your own bookings.');
      if (booking.status === 'cancelled') throw new HttpError(409, 'This booking has already been cancelled.');
      if (Date.parse(booking.startsAt) <= Date.now()) throw new HttpError(409, 'Bookings can only be cancelled before the event starts.');

      this.bookings.setCancelled(bookingId);
      this.events.incrementSeats(booking.eventId, booking.tickets);
      return this.bookings.findById(bookingId)!;
    })();
    await this.trySend(() => this.notifications.sendBookingCancellation(user, booking));
    return booking;
  }

  private async trySend(send: () => Promise<boolean>): Promise<boolean> {
    try {
      return await send();
    } catch {
      console.error('Email notification could not be sent. Check SMTP settings.');
      return false;
    }
  }
}
