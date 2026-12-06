import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import LocationConfirmation from './LocationConfirmation';
import type { ConfirmedLocation } from '@/lib/location-confirmation';

export default function TripLocationConfirmation({ tripId, english = false, refreshKey = 0 }: { tripId?: string; english?: boolean; refreshKey?: number }) {
  const { user } = useAuth();
  const key = `${user?.id || ''}:${tripId || ''}`;
  const [state, setState] = useState<{ key: string; location: ConfirmedLocation | null; loading: boolean; error: boolean }>();
  useEffect(() => {
    if (!tripId) { setState(undefined); return; }
    let cancelled = false;
    async function load() {
      if (!tripId) return;
      try {
        const { data, error } = await supabase.rpc('trip_presence', { _trip_ids: [tripId] });
        if (!cancelled) setState({ key, location: error ? null : data?.[0] || null, loading: false, error: !!error });
      } catch { if (!cancelled) setState({ key, location: null, loading: false, error: true }); }
    }
    setState({ key, location: null, loading: true, error: false });
    void load();
    const timer = window.setInterval(load, 60000);
    window.addEventListener('focus', load);
    return () => { cancelled = true; window.clearInterval(timer); window.removeEventListener('focus', load); };
  }, [key, tripId, refreshKey]);
  const current = state?.key === key ? state : undefined;
  return <LocationConfirmation english={english} location={current?.location} loading={!!tripId && (!current || current.loading)} error={current?.error} />;
}