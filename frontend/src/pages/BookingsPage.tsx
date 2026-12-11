import { ArrowRight, CalendarDays, CheckCircle2, CircleAlert, Clock3, LoaderCircle, MapPin, Ticket, TicketCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { Booking } from '../types';
import { api } from '../services/api';
import { formatDate, formatMoney, formatTime } from '../services/format';

interface BookingsPageProps {
  token: string;
  onExplore: () => void;
}

export function BookingsPage({ token, onExplore }: BookingsPageProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadBookings = useCallback(async () => {
    setError('');
    try {
      const result = await api<{ bookings: Booking[] }>('/bookings/me', { token });
      setBookings(result.bookings);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load your tickets.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void loadBookings(); }, [loadBookings]);

  async function cancel(booking: Booking) {
    setBusyId(booking.id);
    setNotice('');
    setError('');
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'POST', token });
      setNotice('Your booking has been cancelled and the seats have been released.');
      await loadBookings();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not cancel this booking.');
    } finally {
      setBusyId('');
    }
  }

  const now = Date.now();
  const upcoming = bookings.filter((booking) => booking.status === 'confirmed' && new Date(booking.startsAt).getTime() > now);
  const past = bookings.filter((booking) => !upcoming.includes(booking));

  return (
    <section className="page-shell bookings-page">
      <div className="page-intro">
        <div className="eyebrow"><TicketCheck size={14} /> YOUR GATHERINGS</div>
        <h1>Your good <em>plans.</em></h1>
        <p>Everything you’re looking forward to, all in one place.</p>
      </div>

      {notice && <div className="notice notice-success"><CheckCircle2 size={17} />{notice}</div>}
      {error && <div className="notice notice-error"><CircleAlert size={17} />{error}<button onClick={() => void loadBookings()}>Try again</button></div>}

      {loading ? <div className="booking-loading"><LoaderCircle size={22} className="spin" />Finding your tickets…</div> : bookings.length === 0 ? (
        <div className="empty-state bookings-empty"><div className="empty-icon"><Ticket size={22} /></div><h3>Your next story is still unwritten.</h3><p>Find something you love and it’ll show up here.</p><button className="button button-dark" onClick={onExplore}>Find an event <ArrowRight size={16} /></button></div>
      ) : <div className="booking-sections">
        {upcoming.length > 0 && <section className="booking-list-section"><div className="booking-section-heading"><h2>Coming up</h2><span>{upcoming.length} {upcoming.length === 1 ? 'plan' : 'plans'}</span></div>
          <div className="booking-list">{upcoming.map((booking) => (
            <article className="booking-ticket" key={booking.id}>
              <div className="ticket-side ticket-side--green"><div className="ticket-date"><strong>{new Date(booking.startsAt).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><span>{new Date(booking.startsAt).toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</span></div><span className="ticket-side-code">{booking.eventCode}</span></div>
              <div className="ticket-main"><div className="ticket-status"><span className="status-dot" />CONFIRMED</div><h3>{booking.eventName}</h3><div className="ticket-meta"><span><CalendarDays size={14} />{formatDate(booking.startsAt)} at {formatTime(booking.startsAt)}</span><span><MapPin size={14} />{booking.venue}</span></div><div className="ticket-bottom"><span><Ticket size={14} />{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} <i>·</i> {formatMoney(booking.totalPrice)}</span><button className="text-button text-button-danger" disabled={busyId === booking.id} onClick={() => void cancel(booking)}>{busyId === booking.id ? <LoaderCircle size={14} className="spin" /> : <Clock3 size={14} />}Cancel booking</button></div></div>
            </article>
          ))}</div>
        </section>}

        {past.length > 0 && <section className="booking-list-section past-section"><div className="booking-section-heading"><h2>Past or cancelled</h2><span>{past.length} {past.length === 1 ? 'ticket' : 'tickets'}</span></div>
          <div className="past-bookings">{past.map((booking) => <article className="past-booking" key={booking.id}><div className={booking.status === 'cancelled' ? 'past-icon is-cancelled' : 'past-icon'}><TicketCheck size={18} /></div><div className="past-copy"><h3>{booking.eventName}</h3><span>{formatDate(booking.startsAt)} · {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</span></div><span className={booking.status === 'cancelled' ? 'past-status is-cancelled' : 'past-status'}>{booking.status}</span></article>)}</div>
        </section>}
      </div>}
    </section>
  );
}
