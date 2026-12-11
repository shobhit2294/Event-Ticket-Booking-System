import { ArrowUpRight, CheckCircle2, Heart, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Header, type PageName } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { useAuth } from './contexts/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';
import type { EventItem } from './types';

export function App() {
  const { token, user } = useAuth();
  const [activePage, setActivePage] = useState<PageName>('events');
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user && (activePage === 'bookings' || activePage === 'admin')) setActivePage('events');
    if (user && user.role !== 'admin' && activePage === 'admin') setActivePage('events');
  }, [user, activePage]);

  function navigate(page: PageName) {
    if ((page === 'bookings' || page === 'admin') && !user) {
      setActivePage(page);
      setAuthOpen(true);
      return;
    }
    if (page === 'admin' && user?.role !== 'admin') return;
    setActivePage(page);
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showSuccess(message: string) {
    setSuccess(message);
    setActivePage('bookings');
  }

  return (
    <div className="app-shell">
      <Header activePage={activePage} onNavigate={navigate} onOpenAuth={() => setAuthOpen(true)} />
      <main>
        {success && <div className="global-toast"><CheckCircle2 size={16} /><span>{success}</span><button onClick={() => setSuccess('')} aria-label="Dismiss confirmation">×</button><button className="toast-action" onClick={() => navigate('bookings')}>My tickets <ArrowUpRight size={14} /></button></div>}
        {activePage === 'events' && <EventsPage token={token} onRequireAuth={() => setAuthOpen(true)} onOpenEvent={setSelectedEvent} />}
        {activePage === 'bookings' && token && <BookingsPage token={token} onExplore={() => navigate('events')} />}
        {activePage === 'admin' && token && user?.role === 'admin' && <AdminPage token={token} />}
      </main>
      <footer className="site-footer">
        <div className="footer-top"><div className="footer-brand"><span className="brand-mark"><span /></span><span>gather<span className="brand-period">.</span></span></div><p>Go where the good things are.</p><button className="footer-discover" onClick={() => navigate('events')}>Find your thing <ArrowUpRight size={15} /></button></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Gather. Made for being there.</span><span className="footer-made"><Heart size={13} />A little more life, together</span><span className="footer-ticket"><Ticket size={14} />Good nights start here</span></div>
      </footer>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      {selectedEvent && token && <BookingModal event={selectedEvent} token={token} onClose={() => setSelectedEvent(null)} onBooked={showSuccess} />}
    </div>
  );
}
