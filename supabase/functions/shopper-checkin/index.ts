import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serverKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !anonKey || !serverKey) return json({ error: 'service_unavailable' }, 503);
    const auth = req.headers.get('Authorization') ?? '';
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'unauthorized' }, 401);

    const input = await req.json();
    if (!input || typeof input !== 'object') return json({ error: 'invalid_input' }, 400);
    const { lat: rawLat, lng: rawLng, accuracy, trip_id, as } = input;
    if (typeof rawLat !== 'number' || typeof rawLng !== 'number' || !Number.isFinite(rawLat) || !Number.isFinite(rawLng) || Math.abs(rawLat) > 90 || Math.abs(rawLng) > 180) return json({ error: 'invalid_coords' }, 400);
    if (typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 50000) return json({ error: 'low_accuracy' }, 400);
    if (trip_id != null && (typeof trip_id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trip_id))) return json({ error: 'invalid_trip' }, 400);
    const lat = Math.round(rawLat * 100) / 100;
    const lng = Math.round(rawLng * 100) / 100;

    const admin = createClient(url, serverKey);
    if (as === 'seller') {
      const { data: seller } = await admin.from('sellers').select('id').eq('user_id', user.id).maybeSingle();
      if (!seller) return json({ error: 'not_seller' }, 403);
      const geo = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=pt`);
      if (!geo.ok) return json({ error: 'geocode_failed' }, 502);
      const g = await geo.json();
      if (g.countryCode !== 'MZ') return json({ error: 'outside_mz', country_name: g.countryName }, 422);
      const adm = (g.localityInfo?.administrative ?? []) as { adminLevel?: number; name?: string }[];
      const province = g.principalSubdivision || null;
      const district = adm.find((a) => a.adminLevel === 6)?.name || adm.find((a) => a.adminLevel === 5)?.name || null;
      const { error } = await admin.from('sellers').update({ gps_province: province, gps_district: district, gps_verified_at: new Date().toISOString() }).eq('id', seller.id);
      if (error) throw error;
      return json({ province, district, country_name: g.countryName });
    }
    const { data: shopper } = await admin.from('shoppers').select('id, status').eq('user_id', user.id).maybeSingle();
    if (!shopper || shopper.status !== 'verified') return json({ error: 'not_verified' }, 403);
    if (trip_id) {
      const { data: trip } = await admin.from('shopper_trips').select('id').eq('id', trip_id).eq('shopper_id', shopper.id).eq('status', 'open').maybeSingle();
      if (!trip) return json({ error: 'trip_not_found' }, 404);
    }

    const geo = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=pt`);
    if (!geo.ok) return json({ error: 'geocode_failed' }, 502);
    const g = await geo.json();
    if (!g.countryCode) return json({ error: 'no_country' }, 422);

    const adm = (g.localityInfo?.administrative ?? []) as { adminLevel?: number; name?: string }[];
    const province = g.principalSubdivision || null;
    const district = adm.find((a) => a.adminLevel === 6)?.name || adm.find((a) => a.adminLevel === 5)?.name || null;
    const row = { province: null, district: null, shopper_id: shopper.id, trip_id: trip_id ?? null, country_code: g.countryCode, country_name: g.countryName, city: g.city || g.principalSubdivision || null, accuracy_m: null };
    const { data: saved, error } = await admin.from('shopper_checkins').insert(row).select('created_at').single();
    if (error) throw error;
    if (g.countryCode === 'MZ') await admin.from('shoppers').update({ province, district }).eq('id', shopper.id);
    return json({ country_name: row.country_name, city: row.city, checked_at: saved?.created_at });
  } catch (e) {
    return json({ error: 'checkin_failed' }, e instanceof SyntaxError ? 400 : 500);
  }
});
