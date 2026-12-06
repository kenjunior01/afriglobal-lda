import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import { useAuthStore } from '@/hooks/useAuthStore';

interface ProvidersContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  refreshSession: () => Promise<void>;
}

const ProvidersContext = createContext<ProvidersContextType | undefined>(undefined);

export function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { setUser: setAuthUser, setSession: setAuthSession, setLoading: setAuthLoading } = useAuthStore();

  const refreshSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setSession(session);
    setUser(session?.user ?? null);
    setAuthSession(session);
    setAuthUser(session?.user ?? null);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setAuthSession(session);
      setAuthUser(session?.user ?? null);
      setLoading(false);
      setAuthLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setAuthSession(session);
      setAuthUser(session?.user ?? null);
      setLoading(false);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [setAuthSession, setAuthUser, setAuthLoading]);

  return (
    <ProvidersContext.Provider value={{ user, session, loading, refreshSession }}>
      {children}
    </ProvidersContext.Provider>
  );
}

export function useProviders() {
  const context = useContext(ProvidersContext);
  if (!context) {
    throw new Error('useProviders must be used within a Providers');
  }
  return context;
}