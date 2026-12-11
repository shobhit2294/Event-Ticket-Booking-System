ALTER TABLE events ADD COLUMN total_seats INTEGER NOT NULL DEFAULT 0 CHECK (total_seats >= 0);
ALTER TABLE events ADD COLUMN half_sold_notified INTEGER NOT NULL DEFAULT 0 CHECK (half_sold_notified IN (0, 1));

UPDATE events
SET total_seats = seats_available + COALESCE((
  SELECT SUM(bookings.tickets)
  FROM bookings
  WHERE bookings.event_id = events.id AND bookings.status = 'confirmed'
), 0);
