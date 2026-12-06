import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import type { RegistrationPurpose } from '@/lib/service-registration';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, redirectPath?: string, purpose?: RegistrationPurpose) => Promise<{ error: any; hasSession: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: (redirectPath?: string) => Promise<{ error: any }>;
  signInWithProvider: (provider: 'google' | 'apple' | 'microsoft' | 'lovable') => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const sessionVersion = useRef(0);

  // Role is checked server-side (user_roles + RLS). Loading stays true until the role is known,
  // so admin pages never flash "access denied" for real admins.
  const applySession = async (s: Session | null) => {
    const version = ++sessionVersion.current;
    try {
      const { data, error } = s ? await supabase.auth.getUser() : { data: { user: null }, error: null };
      if (version !== sessionVersion.current) return;
      const verifiedUser = error ? null : data.user;
      setSession(verifiedUser ? s : null);
      setUser(verifiedUser);
      setIsAdmin(false);
      if (verifiedUser) {
        const { data: role, error: roleError } = await supabase.rpc('has_role', { _user_id: verifiedUser.id, _role: 'admin' });
        if (version !== sessionVersion.current) return;
        setIsAdmin(!roleError && role === true);
      }
    } catch {
      if (version !== sessionVersion.current) return;
      setUser(null);
      setSession(null);
      setIsAdmin(false);
    } finally {
      if (version === sessionVersion.current) setLoading(false);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setTimeout(() => applySession(s), 0);
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => applySession(s)).catch(() => applySession(null));
    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, redirectPath?: string, purpose?: RegistrationPurpose) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectPath ? new URL(redirectPath, window.location.origin).href : window.location.origin,
        data: { full_name: fullName, registration_purpose: purpose ?? 'customer' },
      },
    });
    return { error, hasSession: Boolean(data.session) };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signInWithGoogle = async (_redirectPath?: string) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth`,
        queryParams: { access_type: 'offline', prompt: 'select_account' },
      },
    });
    return { error };
  };

  const signInWithProvider = async (provider: 'google' | 'apple' | 'microsoft' | 'lovable') => {
    if (provider === 'google') return signInWithGoogle();
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    return { error: (result as any).error ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, loading, signUp, signIn, signInWithGoogle, signInWithProvider, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
