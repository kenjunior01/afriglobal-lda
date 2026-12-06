import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

// Signs short-lived URLs for media that is meant to be public (photos of active
// listings by verified sellers; avatar/gallery of verified public shoppers),
// plus the caller's own files and anything for admins. Storage itself only
// lets owners/admins read, so nothing else is downloadable.
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { bucket, paths } = await req.json();
    if (!['market-photos', 'shopper-public'].includes(bucket)) return json({ error: 'invalid bucket' }, 400);
    if (!Array.isArray(paths) || paths.length > 100 || paths.some((p) => typeof p !== 'string' || p.length > 300))
      return json({ error: 'invalid paths' }, 400);
    const list = [...new Set(paths as string[])].filter(Boolean);
    if (!list.length) return json({ urls: {} });

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    let uid: string | null = null;
    let isAdmin = false;
    const auth = req.headers.get('Authorization');
    if (auth?.startsWith('Bearer ')) {
      const { data } = await admin.auth.getUser(auth.slice(7));
      uid = data.user?.id ?? null;
      if (uid) {
        const { data: r } = await admin.rpc('has_role', { _user_id: uid, _role: 'admin' });
        isAdmin = r === true;
      }
    }

    const allowed = new Set<string>();
    if (isAdmin) list.forEach((p) => allowed.add(p));
    if (uid) list.filter((p) => p.split('/')[0] === uid).forEach((p) => allowed.add(p));

    const rest = list.filter((p) => !allowed.has(p));
    if (rest.length) {
      if (bucket === 'market-photos') {
        const { data } = await admin.from('market_products')
          .select('photo_paths, sellers!inner(status)').eq('active', true).eq('sellers.status', 'verified')
          .overlaps('photo_paths', rest);
        (data || []).forEach((r: { photo_paths: string[] }) => r.photo_paths.forEach((p) => rest.includes(p) && allowed.add(p)));
      } else {
        const q = () => admin.from('shoppers').select('avatar_path, gallery_paths').eq('status', 'verified').eq('public_profile', true);
        const [a1, a2] = await Promise.all([q().in('avatar_path', rest), q().overlaps('gallery_paths', rest)]);
        [...(a1.data || []), ...(a2.data || [])].forEach((r: { avatar_path: string | null; gallery_paths: string[] }) =>
          [r.avatar_path, ...(r.gallery_paths || [])].forEach((p) => p && rest.includes(p) && allowed.add(p)));
      }
    }

    const ok = [...allowed];
    if (!ok.length) return json({ urls: {} });
    const { data, error } = await admin.storage.from(bucket).createSignedUrls(ok, 3600);
    if (error) throw error;
    const urls: Record<string, string> = {};
    (data || []).forEach((d) => { if (d.signedUrl && d.path) urls[d.path] = d.signedUrl; });
    return json({ urls });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
