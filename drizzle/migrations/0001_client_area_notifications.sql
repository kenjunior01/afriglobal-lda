ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS customer_user_id uuid;
CREATE INDEX IF NOT EXISTS shipments_customer_idx ON public.shipments(customer_user_id);

DROP POLICY IF EXISTS "Anyone can view shipments by tracking code" ON public.shipments;
DROP POLICY IF EXISTS "Anyone can view shipment events" ON public.shipment_events;

CREATE POLICY "Admins view shipments" ON public.shipments FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Customers view own shipments" ON public.shipments FOR SELECT TO authenticated USING (customer_user_id = auth.uid());
CREATE POLICY "Admins view events" ON public.shipment_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Customers view own events" ON public.shipment_events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id AND s.customer_user_id = auth.uid()));

-- Public tracking without exposing phone numbers
CREATE OR REPLACE FUNCTION public.track_shipment(_code text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'shipment', jsonb_build_object('id', s.id, 'tracking_code', s.tracking_code, 'origin', s.origin, 'destination', s.destination,
      'cargo_type', s.cargo_type, 'weight', s.weight, 'status', s.status, 'estimated_delivery', s.estimated_delivery,
      'created_at', s.created_at, 'updated_at', s.updated_at,
      'sender_name', left(s.sender_name,1) || '***', 'receiver_name', left(s.receiver_name,1) || '***'),
    'events', COALESCE((SELECT jsonb_agg(jsonb_build_object('id',e.id,'status',e.status,'location',e.location,'description',e.description,'created_at',e.created_at) ORDER BY e.created_at DESC) FROM public.shipment_events e WHERE e.shipment_id = s.id), '[]'::jsonb))
  FROM public.shipments s WHERE s.tracking_code = upper(trim(_code)) LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.track_shipment(text) TO anon, authenticated;

-- Customer links a shipment to their account with code + phone
CREATE OR REPLACE FUNCTION public.claim_shipment(_code text, _phone text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; digits text := regexp_replace(_phone, '\D', '', 'g');
BEGIN
  IF auth.uid() IS NULL OR length(digits) < 6 THEN RETURN false; END IF;
  UPDATE public.shipments SET customer_user_id = auth.uid()
   WHERE tracking_code = upper(trim(_code)) AND customer_user_id IS NULL
     AND (right(regexp_replace(sender_phone,'\D','','g'),9) = right(digits,9)
       OR right(regexp_replace(receiver_phone,'\D','','g'),9) = right(digits,9));
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
GRANT EXECUTE ON FUNCTION public.claim_shipment(text,text) TO authenticated;

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  shipment_id uuid,
  title text NOT NULL,
  body text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON public.notifications(user_id, created_at DESC);
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users delete own notifications" ON public.notifications FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.notify_shipment_event()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s record;
BEGIN
  SELECT id, tracking_code, customer_user_id INTO s FROM public.shipments WHERE id = NEW.shipment_id;
  IF s.customer_user_id IS NOT NULL THEN
    INSERT INTO public.notifications(user_id, shipment_id, title, body)
    VALUES (s.customer_user_id, s.id, s.tracking_code, NEW.description || COALESCE(' — ' || NEW.location, ''));
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER shipment_event_notify AFTER INSERT ON public.shipment_events FOR EACH ROW EXECUTE FUNCTION public.notify_shipment_event();

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;