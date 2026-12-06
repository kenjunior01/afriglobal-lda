CREATE TABLE public.shoppers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  display_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  countries text NOT NULL,
  bio text,
  id_document text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.shoppers TO authenticated;
GRANT ALL ON public.shoppers TO service_role;
ALTER TABLE public.shoppers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin view shopper" ON public.shoppers FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Register as shopper" ON public.shoppers FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'pending' AND length(display_name) BETWEEN 2 AND 100 AND length(phone) BETWEEN 6 AND 30);
CREATE POLICY "Own or admin update shopper" ON public.shoppers FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.shopper_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shopper_id uuid NOT NULL REFERENCES public.shoppers(id) ON DELETE CASCADE,
  country text NOT NULL,
  city text,
  depart_date date NOT NULL,
  return_date date NOT NULL,
  order_deadline date NOT NULL,
  categories text,
  fee_note text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shopper_trips TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shopper_trips TO authenticated;
GRANT ALL ON public.shopper_trips TO service_role;
ALTER TABLE public.shopper_trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View trips of verified shoppers" ON public.shopper_trips FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_id AND (s.status = 'verified' OR s.user_id = auth.uid())) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Shopper manages own trips" ON public.shopper_trips FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_id AND s.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_id AND s.user_id = auth.uid()));

CREATE TABLE public.shopper_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES public.shopper_trips(id) ON DELETE CASCADE,
  shopper_id uuid NOT NULL REFERENCES public.shoppers(id) ON DELETE CASCADE,
  customer_user_id uuid NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  item_description text NOT NULL,
  item_link text,
  quantity int NOT NULL DEFAULT 1,
  budget_mzn numeric,
  destination_city text NOT NULL,
  status text NOT NULL DEFAULT 'requested',
  shopper_note text,
  inspection_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.shopper_orders TO authenticated;
GRANT ALL ON public.shopper_orders TO service_role;
ALTER TABLE public.shopper_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parties view orders" ON public.shopper_orders FOR SELECT TO authenticated USING (customer_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Customer places order" ON public.shopper_orders FOR INSERT TO authenticated WITH CHECK (customer_user_id = auth.uid() AND status = 'requested' AND length(item_description) BETWEEN 3 AND 1000 AND EXISTS (SELECT 1 FROM public.shopper_trips t JOIN public.shoppers s ON s.id = t.shopper_id WHERE t.id = trip_id AND t.shopper_id = shopper_id AND t.status = 'open' AND s.status = 'verified'));
CREATE POLICY "Parties update orders" ON public.shopper_orders FOR UPDATE TO authenticated USING (customer_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = shopper_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.shopper_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.shopper_orders(id) ON DELETE CASCADE,
  shopper_id uuid NOT NULL REFERENCES public.shoppers(id) ON DELETE CASCADE,
  customer_user_id uuid NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text CHECK (comment IS NULL OR length(comment) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shopper_reviews TO anon;
GRANT SELECT, INSERT ON public.shopper_reviews TO authenticated;
GRANT ALL ON public.shopper_reviews TO service_role;
ALTER TABLE public.shopper_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads reviews" ON public.shopper_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Customer reviews delivered order" ON public.shopper_reviews FOR INSERT TO authenticated WITH CHECK (customer_user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.shopper_orders o WHERE o.id = order_id AND o.customer_user_id = auth.uid() AND o.shopper_id = shopper_id AND o.status = 'delivered'));

-- Guard: who may change what
CREATE OR REPLACE FUNCTION public.guard_shopper_status()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NOT public.has_role(auth.uid(),'admin') THEN
    RAISE EXCEPTION 'Only admins can change verification status';
  END IF;
  NEW.user_id := OLD.user_id;
  RETURN NEW;
END $$;
CREATE TRIGGER shoppers_guard BEFORE UPDATE ON public.shoppers FOR EACH ROW EXECUTE FUNCTION public.guard_shopper_status();

CREATE OR REPLACE FUNCTION public.guard_order_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_admin boolean := public.has_role(auth.uid(),'admin');
DECLARE is_shopper boolean := EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = OLD.shopper_id AND s.user_id = auth.uid());
BEGIN
  NEW.customer_user_id := OLD.customer_user_id; NEW.shopper_id := OLD.shopper_id; NEW.trip_id := OLD.trip_id;
  NEW.updated_at := now();
  IF is_admin THEN RETURN NEW; END IF;
  IF NEW.inspection_note IS DISTINCT FROM OLD.inspection_note THEN RAISE EXCEPTION 'Only Afri Global can inspect'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF is_shopper AND ((OLD.status='requested' AND NEW.status IN ('accepted','declined')) OR (OLD.status='accepted' AND NEW.status IN ('purchased','declined')) OR (OLD.status='purchased' AND NEW.status='handed_to_hub')) THEN RETURN NEW; END IF;
    IF OLD.customer_user_id = auth.uid() AND OLD.status IN ('requested','accepted') AND NEW.status='cancelled' THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'Status change not allowed';
  END IF;
  IF NOT is_shopper THEN
    IF NEW.item_description IS DISTINCT FROM OLD.item_description OR NEW.shopper_note IS DISTINCT FROM OLD.shopper_note OR NEW.budget_mzn IS DISTINCT FROM OLD.budget_mzn THEN RAISE EXCEPTION 'Not allowed'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER shopper_orders_guard BEFORE UPDATE ON public.shopper_orders FOR EACH ROW EXECUTE FUNCTION public.guard_order_update();

CREATE OR REPLACE FUNCTION public.notify_shopper_order()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE su uuid;
BEGIN
  SELECT user_id INTO su FROM public.shoppers WHERE id = NEW.shopper_id;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications(user_id, title, body) VALUES (su, 'Novo pedido de compra', NEW.item_description);
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.notifications(user_id, title, body) VALUES (NEW.customer_user_id, 'Compra internacional', NEW.item_description || ' — ' || NEW.status);
    IF NEW.status = 'cancelled' THEN
      INSERT INTO public.notifications(user_id, title, body) VALUES (su, 'Pedido cancelado', NEW.item_description);
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER shopper_orders_notify AFTER INSERT OR UPDATE ON public.shopper_orders FOR EACH ROW EXECUTE FUNCTION public.notify_shopper_order();

-- Public, safe directory of verified shoppers with reputation
CREATE OR REPLACE FUNCTION public.list_verified_shoppers()
RETURNS TABLE(id uuid, display_name text, city text, countries text, bio text, member_since timestamptz, rating numeric, reviews bigint, completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.display_name, s.city, s.countries, s.bio, s.created_at,
    (SELECT round(avg(r.rating)::numeric,1) FROM public.shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM public.shopper_reviews r WHERE r.shopper_id = s.id),
    (SELECT count(*) FROM public.shopper_orders o WHERE o.shopper_id = s.id AND o.status = 'delivered')
  FROM public.shoppers s WHERE s.status = 'verified'
$$;
GRANT EXECUTE ON FUNCTION public.list_verified_shoppers() TO anon, authenticated;