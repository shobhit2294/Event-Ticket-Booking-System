import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LoaderCircle, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

const REMEMBERED_EMAIL_KEY = 'gather-remembered-email';

function getRememberedEmail(): string {
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveRememberedEmail(email: string, remember: boolean): void {
  try {
    if (remember) localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
    else localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  } catch {
    // Sign-in should still work when browser storage is unavailable.
  }
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(getRememberedEmail);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const sent = await register(name.trim(), email.trim(), password);
        saveRememberedEmail(email.trim(), rememberEmail);
        setPassword('');
        setEmailSent(sent);
        setNotice(sent
          ? `Registration notification sent to ${email.trim()}.`
          : 'Your account is ready, but the registration notification email could not be sent. Check SMTP settings in backend/.env.');
        setName('');
        setMode('login');
        return;
      }
      await login(email.trim(), password);
      saveRememberedEmail(email.trim(), rememberEmail);
      setPassword('');
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function changeMode(next: 'login' | 'register') {
    setMode(next);
    setError('');
    setNotice('');
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-modal modal-panel" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close icon-button" onClick={onClose} aria-label="Close sign in"><X size={19} /></button>
        <div className="auth-modal-art">
          <span className="auth-art-mark">g<span>.</span></span>
          <div className="auth-art-note"><span className="tiny-dot" />The good nights are closer than you think</div>
        </div>
        <div className="auth-modal-body">
          <div className="eyebrow">YOUR NEXT GOOD STORY</div>
          <h2 id="auth-title">{mode === 'login' ? 'Welcome back.' : 'Come on in.'}</h2>
          <p className="auth-subtitle">{mode === 'login' ? 'Sign in to find your people and pick up where you left off.' : 'Create an account and find something worth getting out for.'}</p>

          <div className="auth-tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'auth-tab is-active' : 'auth-tab'} onClick={() => changeMode('login')}>Sign in</button>
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'auth-tab is-active' : 'auth-tab'} onClick={() => changeMode('register')}>Create account</button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Avery Chen" minLength={2} maxLength={80} required /></label>}
            <label>Email address<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254} required /></label>
            <label>Password<div className="password-field"><input autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'login' ? 'Your password' : 'At least 8 characters'} minLength={mode === 'login' ? 1 : 8} maxLength={128} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
            <label className="remember-email-option"><input type="checkbox" checked={rememberEmail} onChange={(event) => setRememberEmail(event.target.checked)} /><span>Remember my email on this device</span></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            {notice && <div className={emailSent ? 'form-success' : 'form-error'} role="status">{notice}</div>}
            <button className="button button-dark auth-submit" disabled={loading} type="submit">
              {loading ? <LoaderCircle size={17} className="spin" /> : mode === 'login' ? <ArrowRight size={17} /> : <Check size={17} />}
              {mode === 'login' ? 'Sign in to Gather' : 'Create your account'}
            </button>
          </form>
          <p className="auth-footnote">By continuing, you agree to our community guidelines.</p>
          {mode === 'login' && <button className="back-to-discover" onClick={onClose}><ArrowLeft size={14} />Back to discovering</button>}
        </div>
      </section>
    </div>
  );
}
