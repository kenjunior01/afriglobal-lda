import { supabase } from '@/integrations/supabase/client';

/** Signed URLs (1h) for product photos; only published photos (or own/admin) are returned. */
export async function signMarketPhotos(paths: string[]): Promise<Record<string, string>> {
  const list = [...new Set(paths.filter(Boolean))];
  if (!list.length) return {};
  const { data } = await supabase.functions.invoke('public-media', { body: { bucket: 'market-photos', paths: list } });
  return (data?.urls as Record<string, string>) || {};
}
