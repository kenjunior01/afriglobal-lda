import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';

export type AppNotification = Tables<'notifications'>;

export function useNotifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const generation = useRef(0);
  const [state, setState] = useState<{ userId?: string; items: AppNotification[]; unread: number | null }>({ items: [], unread: null });
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const request = ++generation.current;
    setLoading(true);
    try {
      const [list, total] = await Promise.all([
        supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
        supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('read', false),
      ]);
      if (request !== generation.current) return;
      if (list.error || total.error || total.count === null) throw new Error('Unavailable');
      setState({ userId, items: list.data || [], unread: total.count });
      setError(false);
    } catch {
      if (request === generation.current) {
        setError(true);
        setState(previous => ({ ...previous, unread: null }));
      }
    } finally {
      if (request === generation.current) setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setState({ userId, items: [], unread: null });
    setError(false);
    load();
    if (!userId) return;
    const channel = supabase
      .channel(`notifications-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
        load();
        const n = payload.new as AppNotification;
        if (payload.eventType === 'INSERT' && n.user_id === userId && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`Afri Global · ${n.title}`, { body: n.body, icon: '/icon-192.png' });
        }
      })
      .subscribe();
    const refreshVisible = () => { if (document.visibilityState === 'visible') load(); };
    const timer = window.setInterval(refreshVisible, 30_000);
    window.addEventListener('focus', refreshVisible);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      generation.current++;
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshVisible);
      document.removeEventListener('visibilitychange', refreshVisible);
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  const markAllRead = async () => {
    if (!userId || marking) return;
    const request = generation.current;
    setMarking(true);
    try {
      const { error: failure } = await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
      if (request !== generation.current) return;
      if (failure) { setError(true); return; }
      await load();
    } catch { if (request === generation.current) setError(true); }
    finally { setMarking(false); }
  };

  const current = state.userId === userId && !!userId;
  return { items: current ? state.items : [], unread: current ? state.unread : null, markAllRead, loading, error, marking, refresh: load };
}
