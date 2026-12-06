ALTER TABLE public.shoppers ADD COLUMN IF NOT EXISTS niches text[] NOT NULL DEFAULT '{}';
CREATE OR REPLACE FUNCTION public.list_verified_shoppers_v2()
RETURNS TABLE(id uuid, display_name text, city text, countries text, bio text, niches text[], member_since timestamptz, rating numeric, reviews bigint, completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.display_name, s.city, s.countries, s.bio, s.niches, s.created_at,
    (SELECT round(avg(r.rating)::numeric,1) FROM public.shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM public.shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM public.shopper_orders o WHERE o.shopper_id = s.id AND o.status = 'delivered')
  FROM public.shoppers s WHERE s.status = 'verified'
$$;
GRANT EXECUTE ON FUNCTION public.list_verified_shoppers_v2() TO anon, authenticated;