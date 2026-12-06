import { supabase } from '@/integrations/supabase/client';

/** Asks the server to publish the article for the current 07:00/17:00 slot (once per slot, de-duplicated server-side). */
export function kickBlogAutopublish() {
  try {
    const key = 'ag_blog_kick';
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 30 * 60 * 1000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch { /* ignore */ }
  supabase.functions.invoke('blog-autopublish', { body: {} }).catch((e) => console.warn('blog autopublish', e));
}

export function formatPostDate(iso: string) {
  return new Date(iso).toLocaleString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' });
}
