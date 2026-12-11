import type { SqliteDatabase } from '../../config/database.js';
import { EventRepository } from './event.repository.js';
import type { EventInput } from './event.types.js';

const samples = [
  { eventCode: 'GATH-001', name: 'An Evening with the City Lights', venue: 'The Foundry, Mumbai', category: 'concert', days: 12, ticketPrice: 1850, seatsAvailable: 420 },
  { eventCode: 'GATH-002', name: 'Ideas in Motion', venue: 'Jio World Convention Centre', category: 'conference', days: 23, ticketPrice: 3200, seatsAvailable: 680 },
  { eventCode: 'GATH-003', name: 'Mumbai Mariners vs Bengaluru FC', venue: 'Cooperage Ground', category: 'sports', days: 31, ticketPrice: 950, seatsAvailable: 1200 },
  { eventCode: 'GATH-004', name: 'The Last Monsoon', venue: 'NCPA, Nariman Point', category: 'theatre', days: 39, ticketPrice: 1400, seatsAvailable: 185 },
  { eventCode: 'GATH-005', name: 'Sitar Under the Stars', venue: 'Nehru Centre, Worli', category: 'concert', days: 48, ticketPrice: 2100, seatsAvailable: 260 },
  { eventCode: 'GATH-006', name: 'Future of Good Design', venue: 'Bandra Kurla Complex', category: 'conference', days: 57, ticketPrice: 2750, seatsAvailable: 340 },
  { eventCode: 'GATH-007', name: 'City Half Marathon', venue: 'Marine Drive', category: 'sports', days: 72, ticketPrice: 650, seatsAvailable: 1800 },
  { eventCode: 'GATH-008', name: 'A Midsummer Night', venue: 'Prithvi Theatre', category: 'theatre', days: 86, ticketPrice: 1100, seatsAvailable: 90 },
] as const;

export function seedDemoEvents(database: SqliteDatabase): void {
  const count = database.prepare('SELECT COUNT(*) AS count FROM events').get() as { count: number };
  if (count.count > 0) return;

  const repository = new EventRepository(database);
  for (const sample of samples) {
    const startsAt = new Date(Date.now() + sample.days * 24 * 60 * 60 * 1000);
    startsAt.setUTCHours(18, 30, 0, 0);
    const input: EventInput = {
      eventCode: sample.eventCode,
      name: sample.name,
      venue: sample.venue,
      category: sample.category,
      startsAt: startsAt.toISOString(),
      ticketPrice: sample.ticketPrice,
      seatsAvailable: sample.seatsAvailable,
    };
    repository.create({ ...input, ticketPriceCents: sample.ticketPrice * 100 });
  }
}
