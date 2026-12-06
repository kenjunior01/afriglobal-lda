CREATE TABLE public.sellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  kind text NOT NULL DEFAULT 'individual' CHECK (kind IN ('individual','producer','cooperative','business')),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 80),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 20),
  province text NOT NULL,
  district text,
  bio text CHECK (bio IS NULL OR char_length(bio) <= 600),
  nuit text CHECK (nuit IS NULL OR nuit ~ '^[0-9]{9}$'),
  id_document text,
  id_photo_path text,
  selfie_path text,
  license_path text,
  members_count integer CHECK (members_count IS NULL OR members_count BETWEEN 1 AND 100000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','suspended')),
  gps_province text,
  gps_district text,
  gps_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.sellers TO authenticated;
GRANT ALL ON public.sellers TO service_role;
ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seller own or admin read" ON public.sellers FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "seller own insert" ON public.sellers FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'pending' AND gps_verified_at IS NULL);
CREATE POLICY "seller own or admin update" ON public.sellers FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin')) WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.guard_seller_update() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(),'admin') THEN
    NEW.status := OLD.status;
    NEW.gps_province := OLD.gps_province; NEW.gps_district := OLD.gps_district; NEW.gps_verified_at := OLD.gps_verified_at;
    NEW.user_id := OLD.user_id;
    IF OLD.status = 'verified' AND (NEW.nuit IS DISTINCT FROM OLD.nuit OR NEW.id_photo_path IS DISTINCT FROM OLD.id_photo_path OR NEW.selfie_path IS DISTINCT FROM OLD.selfie_path OR NEW.kind IS DISTINCT FROM OLD.kind) THEN
      NEW.status := 'pending';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_seller_update BEFORE UPDATE ON public.sellers FOR EACH ROW EXECUTE FUNCTION public.guard_seller_update();

CREATE TABLE public.market_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 100),
  description text CHECK (description IS NULL OR char_length(description) <= 1000),
  category text NOT NULL,
  unit text NOT NULL DEFAULT 'kg',
  price_mzn numeric NOT NULL CHECK (price_mzn > 0),
  stock numeric CHECK (stock IS NULL OR stock >= 0),
  min_order numeric NOT NULL DEFAULT 1 CHECK (min_order > 0),
  weight_kg_per_unit numeric CHECK (weight_kg_per_unit IS NULL OR weight_kg_per_unit > 0),
  province text NOT NULL,
  district text,
  photo_paths text[] NOT NULL DEFAULT '{}' CHECK (cardinality(photo_paths) <= 5),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.market_products TO authenticated;
GRANT SELECT ON public.market_products TO anon;
GRANT ALL ON public.market_products TO service_role;
ALTER TABLE public.market_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.market_products FOR SELECT TO anon, authenticated USING (
  (market_products.active AND EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.status = 'verified'))
  OR EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.user_id = auth.uid())
  OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "products own insert" ON public.market_products FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.user_id = auth.uid() AND s.status = 'verified'));
CREATE POLICY "products own update" ON public.market_products FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin')) WITH CHECK (EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "products own delete" ON public.market_products FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_products.seller_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.market_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.market_products(id) ON DELETE RESTRICT,
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
  buyer_user_id uuid NOT NULL,
  buyer_name text NOT NULL CHECK (char_length(buyer_name) BETWEEN 2 AND 80),
  buyer_phone text NOT NULL CHECK (char_length(buyer_phone) BETWEEN 7 AND 20),
  quantity numeric NOT NULL CHECK (quantity > 0),
  unit_price_mzn numeric NOT NULL,
  destination_province text NOT NULL,
  destination_city text NOT NULL CHECK (char_length(destination_city) BETWEEN 2 AND 80),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','accepted','rejected','handed_to_afriglobal','in_transit','delivered','cancelled')),
  seller_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.market_orders TO authenticated;
GRANT ALL ON public.market_orders TO service_role;
ALTER TABLE public.market_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "morders parties read" ON public.market_orders FOR SELECT TO authenticated USING (
  buyer_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_orders.seller_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "morders buyer insert" ON public.market_orders FOR INSERT TO authenticated WITH CHECK (buyer_user_id = auth.uid() AND status = 'requested');
CREATE POLICY "morders parties update" ON public.market_orders FOR UPDATE TO authenticated USING (
  buyer_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = market_orders.seller_id AND s.user_id = auth.uid()) OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.guard_market_order() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p record; is_seller boolean; is_admin boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT mp.*, s.status AS sstatus, s.user_id AS suid INTO p FROM market_products mp JOIN sellers s ON s.id = mp.seller_id WHERE mp.id = NEW.product_id;
    IF p IS NULL OR NOT p.active OR p.sstatus <> 'verified' THEN RAISE EXCEPTION 'Produto indisponível'; END IF;
    IF p.suid = NEW.buyer_user_id THEN RAISE EXCEPTION 'Não pode comprar o seu próprio produto'; END IF;
    IF NEW.quantity < p.min_order THEN RAISE EXCEPTION 'Quantidade abaixo do mínimo'; END IF;
    IF p.stock IS NOT NULL AND NEW.quantity > p.stock THEN RAISE EXCEPTION 'Stock insuficiente'; END IF;
    NEW.seller_id := p.seller_id; NEW.unit_price_mzn := p.price_mzn; NEW.status := 'requested';
    RETURN NEW;
  END IF;
  is_admin := public.has_role(auth.uid(),'admin');
  IF is_admin OR auth.uid() IS NULL THEN NEW.updated_at := now(); RETURN NEW; END IF;
  is_seller := EXISTS (SELECT 1 FROM sellers s WHERE s.id = OLD.seller_id AND s.user_id = auth.uid());
  IF NEW.product_id <> OLD.product_id OR NEW.seller_id <> OLD.seller_id OR NEW.buyer_user_id <> OLD.buyer_user_id OR NEW.quantity <> OLD.quantity OR NEW.unit_price_mzn <> OLD.unit_price_mzn THEN
    RAISE EXCEPTION 'Alteração não permitida';
  END IF;
  IF NEW.status <> OLD.status THEN
    IF is_seller AND ((OLD.status = 'requested' AND NEW.status IN ('accepted','rejected')) OR (OLD.status = 'accepted' AND NEW.status = 'handed_to_afriglobal')) THEN NULL;
    ELSIF OLD.buyer_user_id = auth.uid() AND OLD.status = 'requested' AND NEW.status = 'cancelled' THEN NULL;
    ELSE RAISE EXCEPTION 'Mudança de estado não permitida'; END IF;
  END IF;
  IF NOT is_seller THEN NEW.seller_note := OLD.seller_note; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER guard_market_order BEFORE INSERT OR UPDATE ON public.market_orders FOR EACH ROW EXECUTE FUNCTION public.guard_market_order();

CREATE TABLE public.market_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 100),
  details text CHECK (details IS NULL OR char_length(details) <= 600),
  from_province text,
  to_province text NOT NULL,
  quantity text,
  budget_mzn numeric CHECK (budget_mzn IS NULL OR budget_mzn > 0),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.market_requests TO authenticated;
GRANT SELECT ON public.market_requests TO anon;
GRANT ALL ON public.market_requests TO service_role;
ALTER TABLE public.market_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "requests public read" ON public.market_requests FOR SELECT TO anon, authenticated USING (market_requests.status = 'open' OR market_requests.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "requests own insert" ON public.market_requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'open');
CREATE POLICY "requests own update" ON public.market_requests FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin')) WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "requests own delete" ON public.market_requests FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.market_sellers_public(_ids uuid[]) RETURNS TABLE(id uuid, user_id uuid, kind text, display_name text, province text, district text, bio text, members_count integer, gps_province text, gps_district text, gps_verified_at timestamptz, member_since timestamptz, has_nuit boolean, has_license boolean, delivered bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.user_id, s.kind, s.display_name, s.province, s.district, s.bio, s.members_count, s.gps_province, s.gps_district, s.gps_verified_at, s.created_at, s.nuit IS NOT NULL, s.license_path IS NOT NULL,
    (SELECT count(*) FROM market_orders o WHERE o.seller_id = s.id AND o.status = 'delivered')
  FROM sellers s WHERE s.status = 'verified' AND s.id = ANY(_ids)
$$;
GRANT EXECUTE ON FUNCTION public.market_sellers_public(uuid[]) TO anon, authenticated;

CREATE POLICY "market photos own upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'market-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "market photos own delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'market-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "market photos read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'market-photos' AND (
  (storage.foldername(name))[1] = auth.uid()::text
  OR EXISTS (SELECT 1 FROM public.sellers s WHERE s.user_id::text = (storage.foldername(objects.name))[1] AND s.status = 'verified')
  OR public.has_role(auth.uid(),'admin')));