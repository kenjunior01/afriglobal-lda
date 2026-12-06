CREATE OR REPLACE FUNCTION public.shopper_public_profile(_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'id', s.id, 'display_name', s.display_name, 'city', s.city, 'countries', s.countries,
    'bio', s.bio, 'niches', s.niches, 'service_scope', s.service_scope,
    'province', s.province, 'district', NULL, 'member_since', s.created_at,
    'avatar_path', CASE WHEN s.public_profile THEN s.avatar_path END,
    'gallery_paths', CASE WHEN s.public_profile THEN s.gallery_paths ELSE '{}'::text[] END,
    'rating', (SELECT round(avg(r.rating)::numeric,1) FROM public.shopper_reviews r WHERE r.shopper_id = s.id),
    'completed', (SELECT count(*) FROM public.shopper_orders o WHERE o.shopper_id = s.id AND o.status = 'delivered'),
    'last_location', (SELECT jsonb_build_object('country_name', c.country_name, 'city', c.city, 'checked_at', c.created_at)
       FROM public.shopper_checkins c WHERE c.shopper_id = s.id ORDER BY c.created_at DESC LIMIT 1),
    'reviews', COALESCE((SELECT jsonb_agg(jsonb_build_object('rating', r.rating, 'comment', r.comment, 'created_at', r.created_at) ORDER BY r.created_at DESC)
       FROM (SELECT r2.rating, r2.comment, r2.created_at FROM public.shopper_reviews r2 WHERE r2.shopper_id = s.id ORDER BY r2.created_at DESC LIMIT 50) r), '[]'::jsonb)
  ) FROM public.shoppers s WHERE s.id = _id AND s.status = 'verified'
$$;
CREATE OR REPLACE FUNCTION public.list_verified_shoppers_v3()
RETURNS TABLE(id uuid, display_name text, city text, countries text, bio text, niches text[], service_scope text, province text, district text, avatar_path text, member_since timestamptz, rating numeric, reviews bigint, completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT s.id,s.display_name,s.city,s.countries,s.bio,s.niches,s.service_scope,s.province,NULL::text,
 CASE WHEN s.public_profile THEN s.avatar_path END,s.created_at,
 (SELECT round(avg(r.rating)::numeric,1) FROM public.shopper_reviews r WHERE r.shopper_id=s.id),
 (SELECT count(*) FROM public.shopper_reviews r WHERE r.shopper_id=s.id),
 (SELECT count(*) FROM public.shopper_orders o WHERE o.shopper_id=s.id AND o.status='delivered')
 FROM public.shoppers s WHERE s.status='verified'
$$;
CREATE OR REPLACE FUNCTION public.trip_presence(_trip_ids uuid[])
RETURNS TABLE(trip_id uuid, country_name text, country_code text, city text, checked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT DISTINCT ON (c.trip_id) c.trip_id,c.country_name,c.country_code,c.city,c.created_at
 FROM public.shopper_checkins c
 JOIN public.shopper_trips t ON t.id=c.trip_id
 JOIN public.shoppers s ON s.id=t.shopper_id AND s.status='verified'
 WHERE c.trip_id IN (SELECT x FROM unnest(_trip_ids) AS x LIMIT 100)
 AND (t.status='open' OR s.user_id=auth.uid() OR public.has_role(auth.uid(),'admin')
 OR EXISTS (SELECT 1 FROM public.shopper_orders o WHERE o.trip_id=t.id AND o.customer_user_id=auth.uid()))
 ORDER BY c.trip_id,c.created_at DESC
$$;
REVOKE EXECUTE ON FUNCTION public.shopper_public_profile(uuid), public.list_verified_shoppers_v3(), public.trip_presence(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.shopper_public_profile(uuid), public.list_verified_shoppers_v3(), public.trip_presence(uuid[]) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.shopper_public_profile(uuid) IS 'Public location confirmation is country/city/time only; no GPS district, precision or history.';