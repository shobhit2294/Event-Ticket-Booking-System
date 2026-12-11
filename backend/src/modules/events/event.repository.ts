import { randomUUID } from 'node:crypto';
import type { SqliteDatabase } from '../../config/database.js';
import { HttpError } from '../../shared/errors.js';
import { fromCents } from '../../shared/money.js';
import type { EventInput, EventItem, EventRow, EventSearch } from './event.types.js';

function toEvent(row: EventRow): EventItem {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    startsAt: row.starts_at,
    ticketPrice: fromCents(row.ticket_price_cents),
    ticketPriceCents: row.ticket_price_cents,
    seatsAvailable: row.seats_available,
    totalSeats: row.total_seats,
    ticketsSold: Math.max(0, row.total_seats - row.seats_available),
    createdAt: row.created_at,
  };
}

export class EventRepository {
  constructor(private readonly database: SqliteDatabase) {}

  findById(id: string): EventItem | undefined {
    const row = this.database.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row ? toEvent(row) : undefined;
  }

  listAll(): EventItem[] {
    const rows = this.database.prepare('SELECT * FROM events ORDER BY starts_at ASC').all() as EventRow[];
    return rows.map(toEvent);
  }

  listUpcoming(search: EventSearch = {}, now = new Date().toISOString()): EventItem[] {
    const conditions = ['starts_at > ?'];
    const values: Array<string | number> = [now];
    if (search.q) {
      conditions.push("(name LIKE ? ESCAPE '\\' COLLATE NOCASE OR venue LIKE ? ESCAPE '\\' COLLATE NOCASE OR event_code LIKE ? ESCAPE '\\' COLLATE NOCASE)");
      const match = `%${escapeLike(search.q)}%`;
      values.push(match, match, match);
    }
    if (search.name) {
      conditions.push("name LIKE ? ESCAPE '\\' COLLATE NOCASE");
      values.push(`%${escapeLike(search.name)}%`);
    }
    if (search.venue) {
      conditions.push("venue LIKE ? ESCAPE '\\' COLLATE NOCASE");
      values.push(`%${escapeLike(search.venue)}%`);
    }
    if (search.category) {
      conditions.push('category = ?');
      values.push(search.category);
    }
    if (search.from) {
      conditions.push('starts_at >= ?');
      values.push(`${search.from}T00:00:00.000Z`);
    }
    if (search.to) {
      conditions.push('starts_at <= ?');
      values.push(`${search.to}T23:59:59.999Z`);
    }
    if (search.minPrice !== undefined) {
      conditions.push('ticket_price_cents >= ?');
      values.push(Math.round(search.minPrice * 100));
    }
    if (search.maxPrice !== undefined) {
      conditions.push('ticket_price_cents <= ?');
      values.push(Math.round(search.maxPrice * 100));
    }

    const rows = this.database.prepare(
      `SELECT * FROM events WHERE ${conditions.join(' AND ')} ORDER BY starts_at ASC`,
    ).all(...values) as EventRow[];
    return rows.map(toEvent);
  }

  create(input: EventInput & { ticketPriceCents: number }): EventItem {
    const id = randomUUID();
    try {
      this.database.prepare(
        `INSERT INTO events (id, event_code, name, venue, category, starts_at, ticket_price_cents, seats_available, total_seats)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id, input.eventCode, input.name, input.venue, input.category,
        new Date(input.startsAt).toISOString(), input.ticketPriceCents, input.seatsAvailable, input.seatsAvailable,
      );
    } catch (error) {
      if (isUniqueConstraint(error)) throw new HttpError(409, 'An event with this event code already exists.', 'DUPLICATE_EVENT_CODE');
      throw error;
    }
    return this.findById(id)!;
  }

  update(id: string, input: EventInput & { ticketPriceCents: number }): EventItem {
    try {
      const result = this.database.prepare(
        `UPDATE events SET event_code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
         ticket_price_cents = ?, seats_available = ?,
         total_seats = ? + COALESCE((SELECT SUM(tickets) FROM bookings WHERE event_id = ? AND status = 'confirmed'), 0),
         half_sold_notified = 0 WHERE id = ?`,
      ).run(
        input.eventCode, input.name, input.venue, input.category,
        new Date(input.startsAt).toISOString(), input.ticketPriceCents, input.seatsAvailable,
        input.seatsAvailable, id, id,
      );
      if (result.changes === 0) throw new HttpError(404, 'Event not found.');
    } catch (error) {
      if (isUniqueConstraint(error)) throw new HttpError(409, 'An event with this event code already exists.', 'DUPLICATE_EVENT_CODE');
      throw error;
    }
    return this.findById(id)!;
  }

  delete(id: string): void {
    try {
      const result = this.database.prepare('DELETE FROM events WHERE id = ?').run(id);
      if (result.changes === 0) throw new HttpError(404, 'Event not found.');
    } catch (error) {
      if (error instanceof HttpError) throw error;
      if (error instanceof Error && 'code' in error && String(error.code).includes('CONSTRAINT_FOREIGNKEY')) {
        throw new HttpError(409, 'Events with booking history cannot be deleted.');
      }
      throw error;
    }
  }

  addSeats(id: string, seats: number): EventItem {
    const result = this.database.prepare(
      'UPDATE events SET seats_available = seats_available + ?, total_seats = total_seats + ?, half_sold_notified = 0 WHERE id = ?',
    ).run(seats, seats, id);
    if (result.changes === 0) throw new HttpError(404, 'Event not found.');
    return this.findById(id)!;
  }

  claimHalfSoldNotification(id: string): boolean {
    const result = this.database.prepare(
      `UPDATE events SET half_sold_notified = 1
       WHERE id = ? AND half_sold_notified = 0 AND total_seats > 0 AND seats_available * 2 <= total_seats`,
    ).run(id);
    return result.changes === 1;
  }

  resetHalfSoldNotification(id: string): void {
    this.database.prepare('UPDATE events SET half_sold_notified = 0 WHERE id = ?').run(id);
  }

  decrementSeats(id: string, tickets: number, now: string): boolean {
    const result = this.database.prepare(
      'UPDATE events SET seats_available = seats_available - ? WHERE id = ? AND seats_available >= ? AND starts_at > ?',
    ).run(tickets, id, tickets, now);
    return result.changes === 1;
  }

  incrementSeats(id: string, tickets: number): void {
    this.database.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(tickets, id);
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

function isUniqueConstraint(error: unknown): boolean {
  return error instanceof Error && 'code' in error && String(error.code).includes('CONSTRAINT_UNIQUE');
}
