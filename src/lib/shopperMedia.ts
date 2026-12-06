import { supabase } from '@/integrations/supabase/client';

/** Signed URLs (1h) for shopper media; only public-profile media (or own/admin) is returned. */
export async function signShopperMedia(paths: string[]): Promise<Record<string, string>> {
  const list = [...new Set(paths.filter(Boolean))];
  if (!list.length) return {};
  const { data } = await supabase.functions.invoke('public-media', { body: { bucket: 'shopper-public', paths: list } });
  return (data?.urls as Record<string, string>) || {};
}
