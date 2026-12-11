import { ArrowUpRight, CalendarDays, CheckCircle2, CircleAlert, Clock3, LoaderCircle, MapPin, Pencil, Plus, PlusCircle, Save, Ticket, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { EventCategory, EventItem } from '../types';
import { api } from '../services/api';
import { categoryNames, formatMoney, formatTime } from '../services/format';

interface AdminPageProps {
  token: string;
}

interface EventFormData {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: string;
  seatsAvailable: string;
}

function nextDateTime() {
  const date = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

const freshForm = (): EventFormData => ({
  eventCode: '', name: '', venue: '', category: 'concert', startsAt: nextDateTime(), ticketPrice: '', seatsAvailable: '100',
});

function localDateTime(value: string) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function AdminPage({ token }: AdminPageProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventFormData>(freshForm);
  const [editingId, setEditingId] = useState('');
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadEvents = useCallback(async () => {
    setError('');
    try {
      const result = await api<{ events: EventItem[] }>('/events/manage', { token });
      setEvents(result.events);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load the event catalogue.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void loadEvents(); }, [loadEvents]);

  function updateForm(field: keyof EventFormData, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const body = {
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        startsAt: new Date(form.startsAt).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };
      await api(editingId ? `/events/${editingId}` : '/events', { method: editingId ? 'PUT' : 'POST', token, body });
      setNotice(editingId ? 'Event details updated.' : 'Your event is now on the calendar.');
      setEditingId('');
      setForm(freshForm());
      await loadEvents();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the event.');
    } finally {
      setSaving(false);
    }
  }

  function editEvent(event: EventItem) {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: localDateTime(event.startsAt),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });
    document.getElementById('event-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function deleteEvent(event: EventItem) {
    if (!window.confirm(`Delete “${event.name}”? Events with booking history can’t be removed.`)) return;
    setBusyId(event.id);
    setError('');
    setNotice('');
    try {
      await api(`/events/${event.id}`, { method: 'DELETE', token });
      setNotice('Event removed from the catalogue.');
      await loadEvents();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete this event.');
    } finally {
      setBusyId('');
    }
  }

  async function addSeats(event: EventItem) {
    const seats = Number(seatInputs[event.id]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of seats greater than zero.');
      return;
    }
    setBusyId(event.id);
    setError('');
    setNotice('');
    try {
      await api(`/events/${event.id}/add-seats`, { method: 'POST', token, body: { seats } });
      setNotice(`${seats} seats added to ${event.name}.`);
      setSeatInputs((current) => ({ ...current, [event.id]: '' }));
      await loadEvents();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not add seats.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="page-shell admin-page">
      <div className="page-intro admin-intro">
        <div className="eyebrow"><span className="tiny-dot" /> ORGANIZER STUDIO</div>
        <h1>Make a little <em>magic.</em></h1>
        <p>Put something good on the calendar, then bring your people together.</p>
        <span className="admin-intro-icon"><CalendarDays size={25} /></span>
      </div>

      {notice && <div className="notice notice-success"><CheckCircle2 size={17} />{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X size={15} /></button></div>}
      {error && <div className="notice notice-error"><CircleAlert size={17} />{error}<button aria-label="Dismiss" onClick={() => setError('')}><X size={15} /></button></div>}

      <div className="admin-layout">
        <section className="admin-editor-panel" id="event-editor">
          <div className="admin-panel-heading"><div><div className="eyebrow">EVENT DETAILS</div><h2>{editingId ? 'A few changes.' : 'Start with a good idea.'}</h2></div><span className="editor-step">01 <i>/</i> 02</span></div>
          <form className="admin-event-form" onSubmit={saveEvent}>
            <div className="form-field-row">
              <label>Event code<input value={form.eventCode} onChange={(event) => updateForm('eventCode', event.target.value)} placeholder="SUMMER-2027" minLength={2} maxLength={30} required /></label>
              <label>Category<select value={form.category} onChange={(event) => updateForm('category', event.target.value as EventCategory)}><option value="concert">Live music</option><option value="conference">Ideas & culture</option><option value="sports">Sports</option><option value="theatre">Theatre</option><option value="other">Other</option></select></label>
            </div>
            <label>Event name<input value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="A name people will remember" minLength={2} maxLength={120} required /></label>
            <label>Venue<input value={form.venue} onChange={(event) => updateForm('venue', event.target.value)} placeholder="Where it all happens" minLength={2} maxLength={160} required /></label>
            <div className="form-field-row">
              <label>Date & time<input type="datetime-local" value={form.startsAt} onChange={(event) => updateForm('startsAt', event.target.value)} required /></label>
              <label>Ticket price (₹)<input type="number" inputMode="decimal" min="0" max="90071992547409.91" step="0.01" value={form.ticketPrice} onChange={(event) => updateForm('ticketPrice', event.target.value)} placeholder="1,250" required /></label>
            </div>
            <label>Seats available<input type="number" inputMode="numeric" min="0" max="1000000" step="1" value={form.seatsAvailable} onChange={(event) => updateForm('seatsAvailable', event.target.value)} required /></label>
            <div className="editor-actions">
              <button className="button button-dark" type="submit" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : editingId ? <Save size={16} /> : <Plus size={17} />}{editingId ? 'Save event changes' : 'Add this event'}</button>
              {editingId && <button type="button" className="button button-quiet" onClick={() => { setEditingId(''); setForm(freshForm()); }}>Cancel edit</button>}
            </div>
          </form>
          <p className="admin-form-note"><CheckCircle2 size={14} />Event codes need to be unique across your calendar.</p>
        </section>

        <section className="admin-events-panel">
          <div className="admin-panel-heading admin-events-heading"><div><div className="eyebrow">EVENT MANAGEMENT</div><h2>All events.</h2></div><span className="event-count-badge">{events.length.toString().padStart(2, '0')}</span></div>
          {loading ? <div className="booking-loading"><LoaderCircle size={20} className="spin" />Loading events…</div> : events.length === 0 ? <div className="admin-empty"><div className="empty-icon"><CalendarDays size={20} /></div><strong>A fresh calendar.</strong><span>Your first event will appear right here.</span></div> : <div className="admin-event-list">
            {events.map((event) => {
              const soldPercent = event.totalSeats > 0 ? Math.min(100, Math.floor((event.ticketsSold / event.totalSeats) * 100)) : 0;
              return <article className="admin-event-row" key={event.id}>
              <div className={`admin-event-date admin-event-date--${event.category}`}><strong>{new Date(event.startsAt).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><span>{new Date(event.startsAt).toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</span></div>
              <div className="admin-event-details"><span className="admin-event-type">{categoryNames[event.category]} <i>·</i> {event.eventCode}{Date.parse(event.startsAt) <= Date.now() && <><i>·</i> Past event</>}</span><h3>{event.name}</h3><div className="admin-event-meta"><span><MapPin size={13} />{event.venue}</span><span><Clock3 size={13} />{formatTime(event.startsAt)}</span></div><div className="admin-event-sales"><span><Ticket size={13} />{event.ticketsSold.toLocaleString('en-IN')} / {event.totalSeats.toLocaleString('en-IN')} sold</span><span>{event.seatsAvailable.toLocaleString('en-IN')} available</span><span>{formatMoney(event.ticketPrice)} / ticket</span></div><div className="admin-sales-meter" role="progressbar" aria-label={`Tickets sold for ${event.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={soldPercent}><span style={{ width: `${soldPercent}%` }} /></div><span className={soldPercent >= 50 ? 'admin-sales-percent is-half-sold' : 'admin-sales-percent'}>{soldPercent}% sold{soldPercent >= 50 ? ' · admin alert threshold reached' : ''}</span>
                <div className="admin-row-actions">
                  <div className="add-seats-control"><input aria-label={`Seats to add for ${event.name}`} type="number" min="1" max="1000000" step="1" placeholder="Seats" value={seatInputs[event.id] ?? ''} onChange={(e) => setSeatInputs((current) => ({ ...current, [event.id]: e.target.value }))} /><button disabled={busyId === event.id} onClick={() => void addSeats(event)}><PlusCircle size={14} />Add seats</button></div>
                  <button className="icon-button row-action" onClick={() => editEvent(event)} aria-label={`Edit ${event.name}`} title="Edit event"><Pencil size={14} /></button>
                  <button className="icon-button row-action row-action--danger" disabled={busyId === event.id} onClick={() => void deleteEvent(event)} aria-label={`Delete ${event.name}`} title="Delete event"><Trash2 size={14} /></button>
                </div>
              </div>
            </article>;
            })}
          </div>}
          {!loading && events.length > 0 && <p className="admin-list-foot"><ArrowUpRight size={14} />Past events stay here for management; Discover shows upcoming events.</p>}
        </section>
      </div>
    </section>
  );
}
