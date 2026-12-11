import { ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react';
import type { EventItem } from '../types';
import { categoryNames, categoryThemes, formatDate, formatMoney, formatTime } from '../services/format';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const soldOut = event.seatsAvailable < 1;
  const started = new Date(event.startsAt).getTime() <= Date.now();
  const date = new Date(event.startsAt);

  return (
    <article className="event-card">
      <div className={`event-art ${categoryThemes[event.category]}`}>
        <div className="art-glow art-glow-one" />
        <div className="art-glow art-glow-two" />
        <div className="art-orbit"><span /><span /><span /></div>
        <div className="event-card-topline">
          <span className="category-pill">{categoryNames[event.category]}</span>
          <span className="event-card-code">{event.eventCode}</span>
        </div>
        <div className="art-date">
          <strong>{new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date)}</strong>
          <span>{new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).toUpperCase()}</span>
        </div>
        <span className="art-caption">Make a day of it</span>
      </div>

      <div className="event-card-content">
        <div className="event-card-title-row">
          <h3>{event.name}</h3>
          <span className="event-price">{formatMoney(event.ticketPrice)}<small> / ticket</small></span>
        </div>
        <div className="event-meta">
          <span><CalendarDays size={15} />{formatDate(event.startsAt)} <i>·</i> {formatTime(event.startsAt)}</span>
          <span><MapPin size={15} />{event.venue}</span>
        </div>
        <div className="event-card-footer">
          <span className={soldOut ? 'seat-note seat-note--sold' : 'seat-note'}>
            <Ticket size={15} />{soldOut ? 'Sold out' : `${event.seatsAvailable.toLocaleString('en-IN')} spots left`}
          </span>
          <button className="button button-small button-green" disabled={soldOut || started} onClick={() => onBook(event)}>
            {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}<ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
