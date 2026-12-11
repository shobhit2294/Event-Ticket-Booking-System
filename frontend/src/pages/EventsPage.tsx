import { ArrowDown, ArrowRight, CalendarDays, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EventCategory, EventItem } from '../types';
import { api } from '../services/api';
import { EventCard } from '../components/EventCard';

interface EventsPageProps {
  token: string | null;
  onRequireAuth: () => void;
  onOpenEvent: (event: EventItem) => void;
}

const categories: { value: EventCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All events' },
  { value: 'concert', label: 'Live music' },
  { value: 'conference', label: 'Ideas & culture' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'other', label: 'Other' },
];

export function EventsPage({ token, onRequireAuth, onOpenEvent }: EventsPageProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EventCategory | 'all'>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let current = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError('');
      const search = new URLSearchParams();
      if (query.trim()) search.set('q', query.trim());
      if (category !== 'all') search.set('category', category);
      if (from) search.set('from', from);
      if (to) search.set('to', to);
      if (minPrice) search.set('minPrice', minPrice);
      if (maxPrice) search.set('maxPrice', maxPrice);
      try {
        const result = await api<{ events: EventItem[] }>(`/events/search?${search.toString()}`);
        if (current) setEvents(result.events);
      } catch (reason) {
        if (current) setError(reason instanceof Error ? reason.message : 'Could not load events.');
      } finally {
        if (current) setLoading(false);
      }
    }, 160);
    return () => { current = false; window.clearTimeout(timer); };
  }, [query, category, from, to, minPrice, maxPrice, refreshKey]);

  function openBooking(event: EventItem) {
    if (!token) {
      onRequireAuth();
      return;
    }
    onOpenEvent(event);
  }

  function clearFilters() {
    setQuery('');
    setCategory('all');
    setFrom('');
    setTo('');
    setMinPrice('');
    setMaxPrice('');
  }

  const hasExtraFilters = Boolean(from || to || minPrice || maxPrice);

  return (
    <>
      <section className="hero-wrap">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="tiny-dot" />Good things happen together</div>
          <h1>Find your next<br /><em>favorite.</em></h1>
          <p>Little plans make the best stories. Find a show, a match, a moment you’ll be talking about long after.</p>
          <button className="hero-link" onClick={() => document.getElementById('event-list')?.scrollIntoView({ behavior: 'smooth' })}>
            See what’s on <ArrowDown size={16} />
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-orbit hero-orbit--one" />
          <div className="hero-orbit hero-orbit--two" />
          <div className="hero-spark hero-spark--one">✳</div>
          <div className="hero-spark hero-spark--two">✳</div>
          <div className="hero-stamp"><span>MAKE<br />ROOM<br />FOR JOY</span><i>✷</i></div>
          <div className="hero-art-caption"><Sparkles size={14} /> Mumbai is better together <span>·</span> 08 events this week</div>
        </div>
      </section>

      <section className="event-section" id="event-list">
        <div className="section-heading">
          <div>
            <div className="eyebrow">CURATED FOR YOUR CITY</div>
            <h2>Good things are <em>happening.</em></h2>
            <p>A few very good reasons to get out there.</p>
          </div>
          <div className="section-side-note"><CalendarDays size={16} /><span>Made for real life<br /><strong>and good company</strong></span></div>
        </div>

        <div className="event-controls">
          <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events, venues, moments…" aria-label="Search events" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}</label>
          <button className={showFilters || hasExtraFilters ? 'filter-button is-active' : 'filter-button'} onClick={() => setShowFilters((show) => !show)}><SlidersHorizontal size={16} />Filters{hasExtraFilters && <span className="filter-count">{[from, to, minPrice, maxPrice].filter(Boolean).length}</span>}</button>
        </div>

        {showFilters && <div className="extra-filter-panel">
          <label>From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label>To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} min={from || undefined} /></label>
          <label>Min price<input inputMode="numeric" type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="₹0" /></label>
          <label>Max price<input inputMode="numeric" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="No limit" /></label>
          {hasExtraFilters && <button className="clear-filters" onClick={clearFilters}>Clear all</button>}
        </div>}

        <div className="category-row" role="tablist" aria-label="Filter by event category">
          {categories.map((item) => <button key={item.value} role="tab" aria-selected={category === item.value} className={category === item.value ? 'category-tab is-active' : 'category-tab'} onClick={() => setCategory(item.value)}>{item.label}</button>)}
          <span className="result-count">{events.length} {events.length === 1 ? 'event' : 'events'}</span>
        </div>

        {error && <div className="notice notice-error"><span>{error}</span><button onClick={() => setRefreshKey((value) => value + 1)}>Try again <ArrowRight size={15} /></button></div>}
        {loading ? <div className="loading-grid" aria-label="Loading events">{Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><div /><span /><span /></div>)}</div> : events.length > 0 ? (
          <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event} onBook={openBooking} />)}</div>
        ) : !error && <div className="empty-state"><div className="empty-icon"><CalendarDays size={22} /></div><h3>No events matched those filters.</h3><p>Try another search or clear the filters to see what’s happening.</p><button className="button button-outline" onClick={clearFilters}>Show all upcoming events</button></div>}
      </section>
    </>
  );
}
