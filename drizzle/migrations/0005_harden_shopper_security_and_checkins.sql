-- Fix ambiguous column references (previously always-true comparisons)
DROP POLICY IF EXISTS "Customer places order" ON public.shopper_orders;
CREATE POLICY "Customer places order" ON public.shopper_orders FOR INSERT TO authenticated WITH CHECK (
  shopper_orders.customer_user_id = auth.uid() AND shopper_orders.status = 'requested'
  AND length(shopper_orders.item_description) BETWEEN 3 AND 1000
  AND length(shopper_orders.customer_phone) BETWEEN 6 AND 30
  AND shopper_orders.quantity BETWEEN 1 AND 1000
  AND shopper_orders.inspection_note IS NULL AND shopper_orders.shopper_note IS NULL
  AND EXISTS (SELECT 1 FROM public.shopper_trips t JOIN public.shoppers s ON s.id = t.shopper_id
    WHERE t.id = shopper_orders.trip_id AND t.shopper_id = shopper_orders.shopper_id
      AND t.status = 'open' AND t.order_deadline >= current_date AND s.status = 'verified'
      AND s.user_id <> auth.uid()));

DROP POLICY IF EXISTS "Customer reviews delivered order" ON public.shopper_reviews;
CREATE POLICY "Customer reviews delivered order" ON public.shopper_reviews FOR INSERT TO authenticated WITH CHECK (
  shopper_reviews.customer_user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.shopper_orders o
    WHERE o.id = shopper_reviews.order_id AND o.customer_user_id = auth.uid()
      AND o.shopper_id = shopper_reviews.shopper_id AND o.status = 'delivered'));

-- Only verified shoppers can publish/edit trips; pending ones only see their own
DROP POLICY IF EXISTS "Shopper manages own trips" ON public.shopper_trips;
CREATE POLICY "Verified shopper manages own trips" ON public.shopper_trips FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_trips.shopper_id AND s.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_trips.shopper_id AND s.user_id = auth.uid() AND s.status = 'verified')
    AND shopper_trips.return_date >= shopper_trips.depart_date AND shopper_trips.order_deadline <= shopper_trips.depart_date + 60);

-- Stronger order guard: each party may only touch its own fields
CREATE OR REPLACE FUNCTION public.guard_order_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_admin boolean := public.has_role(auth.uid(),'admin');
DECLARE is_shopper boolean := EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = OLD.shopper_id AND s.user_id = auth.uid());
DECLARE is_customer boolean := OLD.customer_user_id = auth.uid();
BEGIN
  NEW.customer_user_id := OLD.customer_user_id; NEW.shopper_id := OLD.shopper_id; NEW.trip_id := OLD.trip_id;
  NEW.created_at := OLD.created_at; NEW.updated_at := now();
  IF is_admin THEN RETURN NEW; END IF;
  -- Order content is fixed after placing it
  NEW.item_description := OLD.item_description; NEW.item_link := OLD.item_link; NEW.quantity := OLD.quantity;
  NEW.customer_name := OLD.customer_name; NEW.customer_phone := OLD.customer_phone; NEW.destination_city := OLD.destination_city;
  NEW.budget_mzn := OLD.budget_mzn; NEW.inspection_note := OLD.inspection_note;
  IF NOT is_shopper THEN NEW.shopper_note := OLD.shopper_note; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF is_shopper AND ((OLD.status='requested' AND NEW.status IN ('accepted','declined')) OR (OLD.status='accepted' AND NEW.status IN ('purchased','declined')) OR (OLD.status='purchased' AND NEW.status='handed_to_hub')) THEN RETURN NEW; END IF;
    IF is_customer AND OLD.status IN ('requested','accepted') AND NEW.status='cancelled' THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'Status change not allowed';
  END IF;
  RETURN NEW;
END $$;

-- Shopper profile: user cannot change identity doc after verification
CREATE OR REPLACE FUNCTION public.guard_shopper_status()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.user_id := OLD.user_id; NEW.created_at := OLD.created_at;
  IF public.has_role(auth.uid(),'admin') THEN RETURN NEW; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'Only admins can change verification status'; END IF;
  IF OLD.status = 'verified' AND (NEW.id_document IS DISTINCT FROM OLD.id_document OR NEW.display_name IS DISTINCT FROM OLD.display_name) THEN
    RAISE EXCEPTION 'Identity fields are locked after verification';
  END IF;
  RETURN NEW;
END $$;

-- GPS presence check-ins (written only by the server function)
CREATE TABLE public.shopper_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shopper_id uuid NOT NULL REFERENCES public.shoppers(id) ON DELETE CASCADE,
  trip_id uuid REFERENCES public.shopper_trips(id) ON DELETE SET NULL,
  country_code text NOT NULL,
  country_name text NOT NULL,
  city text,
  accuracy_m numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shopper_checkins_idx ON public.shopper_checkins(shopper_id, created_at DESC);
GRANT SELECT ON public.shopper_checkins TO authenticated;
GRANT ALL ON public.shopper_checkins TO service_role;
ALTER TABLE public.shopper_checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin view checkins" ON public.shopper_checkins FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_checkins.shopper_id AND s.user_id = auth.uid()));

-- Public: only the latest country + time per trip, never coordinates
CREATE OR REPLACE FUNCTION public.trip_presence(_trip_ids uuid[])
RETURNS TABLE(trip_id uuid, country_name text, country_code text, city text, checked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT DISTINCT ON (c.trip_id) c.trip_id, c.country_name, c.country_code, c.city, c.created_at
  FROM public.shopper_checkins c
  JOIN public.shopper_trips t ON t.id = c.trip_id
  JOIN public.shoppers s ON s.id = t.shopper_id AND s.status = 'verified'
  WHERE c.trip_id = ANY(_trip_ids)
  ORDER BY c.trip_id, c.created_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.trip_presence(uuid[]) TO anon, authenticated;

-- Safety reports from the public
CREATE TABLE public.shopper_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shopper_id uuid NOT NULL REFERENCES public.shoppers(id) ON DELETE CASCADE,
  reporter_user_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.shopper_reports TO authenticated;
GRANT ALL ON public.shopper_reports TO service_role;
ALTER TABLE public.shopper_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Report a shopper" ON public.shopper_reports FOR INSERT TO authenticated WITH CHECK (
  shopper_reports.reporter_user_id = auth.uid() AND shopper_reports.status = 'open'
  AND length(shopper_reports.reason) BETWEEN 3 AND 100 AND (shopper_reports.details IS NULL OR length(shopper_reports.details) <= 1000));
CREATE POLICY "Reporter or admin view reports" ON public.shopper_reports FOR SELECT TO authenticated USING (shopper_reports.reporter_user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin updates reports" ON public.shopper_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));