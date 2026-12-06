ALTER TABLE public.shopper_trips ADD COLUMN IF NOT EXISTS kg_capacity numeric, ADD COLUMN IF NOT EXISTS fee_per_kg_mzn numeric;
ALTER TABLE public.shopper_orders ADD COLUMN IF NOT EXISTS kg_requested numeric, ADD COLUMN IF NOT EXISTS insurance boolean NOT NULL DEFAULT false;
ALTER TABLE public.shopper_trips ADD CONSTRAINT trip_kg_range CHECK (kg_capacity IS NULL OR (kg_capacity > 0 AND kg_capacity <= 500)) NOT VALID;
ALTER TABLE public.shopper_trips ADD CONSTRAINT trip_fee_range CHECK (fee_per_kg_mzn IS NULL OR (fee_per_kg_mzn >= 0 AND fee_per_kg_mzn <= 100000)) NOT VALID;
ALTER TABLE public.shopper_orders ADD CONSTRAINT order_kg_range CHECK (kg_requested IS NULL OR (kg_requested > 0 AND kg_requested <= 500)) NOT VALID;

CREATE OR REPLACE FUNCTION public.trip_kg_reserved(_trip_ids uuid[])
RETURNS TABLE(trip_id uuid, reserved numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT o.trip_id, COALESCE(sum(o.kg_requested),0) FROM public.shopper_orders o
  WHERE o.trip_id = ANY(_trip_ids) AND o.status NOT IN ('declined','cancelled') GROUP BY o.trip_id
$$;
GRANT EXECUTE ON FUNCTION public.trip_kg_reserved(uuid[]) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.guard_order_update()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE is_admin boolean := public.has_role(auth.uid(),'admin');
DECLARE is_shopper boolean := EXISTS (SELECT 1 FROM public.shoppers s WHERE s.id = OLD.shopper_id AND s.user_id = auth.uid());
DECLARE is_customer boolean := OLD.customer_user_id = auth.uid();
BEGIN
  NEW.customer_user_id := OLD.customer_user_id; NEW.shopper_id := OLD.shopper_id; NEW.trip_id := OLD.trip_id;
  NEW.created_at := OLD.created_at; NEW.updated_at := now();
  IF is_admin THEN RETURN NEW; END IF;
  NEW.item_description := OLD.item_description; NEW.item_link := OLD.item_link; NEW.quantity := OLD.quantity;
  NEW.customer_name := OLD.customer_name; NEW.customer_phone := OLD.customer_phone; NEW.destination_city := OLD.destination_city;
  NEW.budget_mzn := OLD.budget_mzn; NEW.inspection_note := OLD.inspection_note;
  NEW.kg_requested := OLD.kg_requested; NEW.insurance := OLD.insurance;
  IF NOT is_shopper THEN NEW.shopper_note := OLD.shopper_note; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF is_shopper AND ((OLD.status='requested' AND NEW.status IN ('accepted','declined')) OR (OLD.status='accepted' AND NEW.status IN ('purchased','declined')) OR (OLD.status='purchased' AND NEW.status='handed_to_hub')) THEN RETURN NEW; END IF;
    IF is_customer AND OLD.status IN ('requested','accepted') AND NEW.status='cancelled' THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'Status change not allowed';
  END IF;
  RETURN NEW;
END $function$;