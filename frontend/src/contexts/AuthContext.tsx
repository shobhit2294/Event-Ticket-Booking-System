import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { api } from '../services/api';

interface AuthState {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

interface StoredSession {
  token: string;
  user: User;
}

const AuthContext = createContext<AuthState | null>(null);

function readSession(): StoredSession | null {
  try {
    const value = localStorage.getItem('gather-session');
    if (!value) return null;
    const parsed = JSON.parse(value) as StoredSession;
    return parsed.token && parsed.user?.id ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(readSession);

  async function acceptSession(path: '/auth/login' | '/auth/register', body: Record<string, string>) {
    const next = await api<StoredSession>(path, { method: 'POST', body });
    localStorage.setItem('gather-session', JSON.stringify(next));
    setSession(next);
  }

  function logout() {
    localStorage.removeItem('gather-session');
    setSession(null);
  }

  const value = useMemo<AuthState>(() => ({
    token: session?.token ?? null,
    user: session?.user ?? null,
    login: (email, password) => acceptSession('/auth/login', { email, password }),
    register: (name, email, password) => acceptSession('/auth/register', { name, email, password }),
    logout,
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
