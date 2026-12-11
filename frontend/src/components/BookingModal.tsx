import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Minus, Plus, Ticket, X } from 'lucide-react';
import { useState } from 'react';
import type { EventItem } from '../types';
import { api } from '../services/api';
import { categoryNames, formatDate, formatMoney, formatTime } from '../services/format';

interface BookingModalProps {
  event: EventItem;
  token: string;
  onClose: () => void;
  onBooked: (message: string) => void;
}

export function BookingModal({ event, token, onClose, onBooked }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const maxTickets = Math.min(10, event.seatsAvailable);

  async function confirmBooking() {
    setBusy(true);
    setError('');
    try {
      await api(`/events/${event.id}/book`, { method: 'POST', token, body: { tickets } });
      onBooked(`${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name} ${tickets === 1 ? 'is' : 'are'} confirmed.`);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not complete this booking.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="booking-modal modal-panel" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className="modal-close icon-button" onClick={onClose} aria-label="Close booking"><X size={19} /></button>
        <div className="booking-modal-art">
          <span className="category-pill">{categoryNames[event.category]}</span>
          <span className="booking-code">{event.eventCode}</span>
          <h2 id="booking-title">You’re in for<br /><em>{event.name}</em></h2>
        </div>
        <div className="booking-modal-body">
          <div className="booking-event-details">
            <span><CalendarDays size={16} />{formatDate(event.startsAt)} at {formatTime(event.startsAt)}</span>
            <span><MapPin size={16} />{event.venue}</span>
          </div>
          <div className="ticket-picker-row">
            <div><strong>How many are coming?</strong><span>Up to {maxTickets} tickets in one booking</span></div>
            <div className="quantity-control">
              <button onClick={() => setTickets((count) => Math.max(1, count - 1))} disabled={tickets <= 1} aria-label="Remove one ticket"><Minus size={15} /></button>
              <span>{tickets}</span>
              <button onClick={() => setTickets((count) => Math.min(maxTickets, count + 1))} disabled={tickets >= maxTickets} aria-label="Add one ticket"><Plus size={15} /></button>
            </div>
          </div>
          <div className="booking-total"><span><Ticket size={16} />{formatMoney(event.ticketPrice)} × {tickets}</span><strong>{formatMoney(event.ticketPrice * tickets)}</strong></div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-dark booking-confirm" onClick={confirmBooking} disabled={busy}>
            {busy ? 'Confirming…' : <>Confirm booking <ArrowRight size={17} /></>}
          </button>
          <p className="booking-note"><CheckCircle2 size={14} />No payment is collected in this assessment demo.</p>
        </div>
      </section>
    </div>
  );
}
