import { ArrowUpRight, CalendarDays, LogOut, Menu, Ticket, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export type PageName = 'events' | 'bookings' | 'admin';

interface HeaderProps {
  activePage: PageName;
  onNavigate: (page: PageName) => void;
  onOpenAuth: () => void;
}

const navItems: { id: PageName; label: string }[] = [
  { id: 'events', label: 'Discover' },
  { id: 'bookings', label: 'My tickets' },
];

export function Header({ activePage, onNavigate, onOpenAuth }: HeaderProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  function navigate(page: PageName) {
    onNavigate(page);
    setMobileOpen(false);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => navigate('events')} aria-label="Gather home">
          <span className="brand-mark"><span /></span>
          <span>gather<span className="brand-period">.</span></span>
        </button>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={activePage === item.id ? 'nav-link is-active' : 'nav-link'} onClick={() => navigate(item.id)}>
              {item.label}
            </button>
          ))}
          {user?.role === 'admin' && (
            <button className={activePage === 'admin' ? 'nav-link is-active' : 'nav-link'} onClick={() => navigate('admin')}>
              Organizer studio
            </button>
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="account-chip">
              <div className="avatar">{user.name.trim().charAt(0).toUpperCase()}</div>
              <span className="account-name">{user.name.split(' ')[0]}</span>
              <button className="icon-button logout-button" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
            </div>
          ) : (
            <button className="button button-dark header-signin" onClick={onOpenAuth}><UserRound size={16} /> Sign in</button>
          )}
          <button className="mobile-menu-button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-nav">
          {navItems.map((item) => <button key={item.id} onClick={() => navigate(item.id)}><Ticket size={16} />{item.label}</button>)}
          {user?.role === 'admin' && <button onClick={() => navigate('admin')}><CalendarDays size={16} />Organizer studio</button>}
          {!user && <button onClick={() => { setMobileOpen(false); onOpenAuth(); }}><ArrowUpRight size={16} />Sign in or join</button>}
          {user && <button onClick={() => { logout(); setMobileOpen(false); }}><LogOut size={16} />Sign out</button>}
        </div>
      )}
    </header>
  );
}
