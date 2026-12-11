import { describe, expect, it } from 'vitest';
import { SmtpEmailNotificationService } from '../../src/modules/notifications/notificationEmail.service.js';

describe('SmtpEmailNotificationService', () => {
  it('reports that notifications were not sent when SMTP is not configured', async () => {
    const sender = new SmtpEmailNotificationService({});

    await expect(sender.sendRegistrationConfirmation({ name: 'Avery Chen', email: 'avery@example.com' }))
      .resolves.toBe(false);
    await expect(sender.sendBookingConfirmation({ name: 'Avery Chen', email: 'avery@example.com' }, {
      id: 'booking-id', userId: 'user-id', eventId: 'event-id', eventCode: 'LIVE-2027', eventName: 'Live 2027',
      venue: 'The Forum', startsAt: new Date(Date.now() + 60_000).toISOString(), tickets: 2,
      unitPrice: 12.5, totalPrice: 25, bookedAt: new Date().toISOString(), status: 'confirmed',
    })).resolves.toBe(false);
    await expect(sender.sendBookingCancellation({ name: 'Avery Chen', email: 'avery@example.com' }, {
      id: 'booking-id', userId: 'user-id', eventId: 'event-id', eventCode: 'LIVE-2027', eventName: 'Live 2027',
      venue: 'The Forum', startsAt: new Date(Date.now() + 60_000).toISOString(), tickets: 2,
      unitPrice: 12.5, totalPrice: 25, bookedAt: new Date().toISOString(), status: 'cancelled',
    })).resolves.toBe(false);
    await expect(sender.sendHalfSoldAlert({
      id: 'event-id', eventCode: 'LIVE-2027', name: 'Live 2027', venue: 'The Forum', category: 'concert',
      startsAt: new Date(Date.now() + 60_000).toISOString(), ticketPrice: 12.5, ticketPriceCents: 1250,
      seatsAvailable: 2, totalSeats: 4, ticketsSold: 2, createdAt: new Date().toISOString(),
    })).resolves.toBe(false);
  });
});
