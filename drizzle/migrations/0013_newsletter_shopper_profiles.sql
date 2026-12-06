CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text,
  interest text NOT NULL DEFAULT 'geral',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone subscribes" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 255 AND (name IS NULL OR length(name) <= 100) AND interest IN ('geral','shopper','empresas'));
CREATE POLICY "Admins read subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete subscribers" ON public.newsletter_subscribers FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

ALTER TABLE public.shoppers
  ADD COLUMN service_scope text NOT NULL DEFAULT 'international',
  ADD COLUMN province text,
  ADD COLUMN district text,
  ADD COLUMN avatar_path text,
  ADD COLUMN gallery_paths text[] NOT NULL DEFAULT '{}',
  ADD COLUMN public_profile boolean NOT NULL DEFAULT true;
ALTER TABLE public.shoppers ADD CONSTRAINT shoppers_scope_chk CHECK (service_scope IN ('local','international','both'));
ALTER TABLE public.shoppers ADD CONSTRAINT shoppers_gallery_chk CHECK (cardinality(gallery_paths) <= 6);
ALTER TABLE public.shopper_checkins ADD COLUMN province text, ADD COLUMN district text;

CREATE POLICY "Shopper uploads own public media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'shopper-public' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Shopper deletes own public media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'shopper-public' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE OR REPLACE FUNCTION public.list_verified_shoppers_v3()
RETURNS TABLE(id uuid, display_name text, city text, countries text, bio text, niches text[], service_scope text, province text, district text, avatar_path text, member_since timestamptz, rating numeric, reviews bigint, completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.display_name, s.city, s.countries, s.bio, s.niches, s.service_scope, s.province, s.district,
    CASE WHEN s.public_profile THEN s.avatar_path END, s.created_at,
    (SELECT round(avg(r.rating)::numeric,1) FROM shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM shopper_orders o WHERE o.shopper_id = s.id AND o.status = 'delivered')
  FROM shoppers s WHERE s.status = 'verified'
$$;
GRANT EXECUTE ON FUNCTION public.list_verified_shoppers_v3() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.shopper_public_profile(_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'id', s.id, 'display_name', s.display_name, 'city', s.city, 'countries', s.countries,
    'bio', s.bio, 'niches', s.niches, 'service_scope', s.service_scope,
    'province', s.province, 'district', s.district, 'member_since', s.created_at,
    'avatar_path', CASE WHEN s.public_profile THEN s.avatar_path END,
    'gallery_paths', CASE WHEN s.public_profile THEN s.gallery_paths ELSE '{}'::text[] END,
    'rating', (SELECT round(avg(r.rating)::numeric,1) FROM shopper_reviews r WHERE r.shopper_id = s.id),
    'completed', (SELECT count(*) FROM shopper_orders o WHERE o.shopper_id = s.id AND o.status = 'delivered'),
    'last_location', (SELECT jsonb_build_object('country_name', c.country_name, 'province', c.province, 'district', c.district, 'city', c.city, 'checked_at', c.created_at)
       FROM shopper_checkins c WHERE c.shopper_id = s.id ORDER BY c.created_at DESC LIMIT 1),
    'reviews', COALESCE((SELECT jsonb_agg(jsonb_build_object('rating', r.rating, 'comment', r.comment, 'created_at', r.created_at) ORDER BY r.created_at DESC)
       FROM (SELECT * FROM shopper_reviews r2 WHERE r2.shopper_id = s.id ORDER BY r2.created_at DESC LIMIT 50) r), '[]'::jsonb)
  ) FROM shoppers s WHERE s.id = _id AND s.status = 'verified'
$$;
GRANT EXECUTE ON FUNCTION public.shopper_public_profile(uuid) TO anon, authenticated;