import { randomUUID } from 'node:crypto';
import type { SqliteDatabase } from '../../config/database.js';
import { fromCents } from '../../shared/money.js';
import type { Booking, BookingRow } from './booking.types.js';

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    eventCode: row.event_code,
    eventName: row.event_name,
    venue: row.venue,
    startsAt: row.starts_at,
    tickets: row.tickets,
    unitPrice: fromCents(row.unit_price_cents),
    totalPrice: fromCents(row.total_price_cents),
    bookedAt: row.booked_at,
    status: row.status,
  };
}

const bookingSelect = `SELECT b.*, e.event_code, e.name AS event_name, e.venue, e.starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

export class BookingRepository {
  constructor(private readonly database: SqliteDatabase) {}

  create(input: { userId: string; eventId: string; tickets: number; unitPriceCents: number }): Booking {
    const id = randomUUID();
    const totalPriceCents = input.unitPriceCents * input.tickets;
    this.database.prepare(
      `INSERT INTO bookings (id, user_id, event_id, tickets, unit_price_cents, total_price_cents)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(id, input.userId, input.eventId, input.tickets, input.unitPriceCents, totalPriceCents);
    return this.findById(id)!;
  }

  findById(id: string): Booking | undefined {
    const row = this.database.prepare(`${bookingSelect} WHERE b.id = ?`).get(id) as BookingRow | undefined;
    return row ? toBooking(row) : undefined;
  }

  findByUser(userId: string): Booking[] {
    const rows = this.database.prepare(
      `${bookingSelect} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`,
    ).all(userId) as BookingRow[];
    return rows.map(toBooking);
  }

  setCancelled(id: string): void {
    this.database.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'confirmed'").run(id);
  }
}
