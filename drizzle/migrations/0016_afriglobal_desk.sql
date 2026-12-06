CREATE TABLE public.pickup_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE SET NULL,
  tracking_code text NOT NULL UNIQUE,
  description text NOT NULL,
  cargo_type text NOT NULL,
  quantity text,
  weight_kg numeric NOT NULL,
  dimensions text,
  origin text NOT NULL DEFAULT 'Maputo',
  destination text NOT NULL,
  pickup_address text NOT NULL,
  pickup_date date,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  receiver_name text NOT NULL,
  receiver_phone text NOT NULL,
  estimate_mzn numeric,
  final_price_mzn numeric,
  documents text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'requested',
  team_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pickup_requests TO authenticated;
GRANT UPDATE ON public.pickup_requests TO authenticated;
GRANT ALL ON public.pickup_requests TO service_role;
ALTER TABLE public.pickup_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own or admin read pickups" ON public.pickup_requests FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin update pickups" ON public.pickup_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.shipment_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.shipment_templates TO authenticated;
GRANT ALL ON public.shipment_templates TO service_role;
ALTER TABLE public.shipment_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own templates read" ON public.shipment_templates FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own templates insert" ON public.shipment_templates FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own templates delete" ON public.shipment_templates FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.create_pickup_request(_d jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _code text; _sid uuid; _pid uuid; _w numeric := (_d->>'weight_kg')::numeric;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
  IF _w IS NULL OR _w <= 0 OR _w > 20000 THEN RAISE EXCEPTION 'peso inválido'; END IF;
  IF length(coalesce(_d->>'destination','')) < 2 OR length(coalesce(_d->>'pickup_address','')) < 3
     OR length(regexp_replace(coalesce(_d->>'contact_phone',''),'\D','','g')) < 9
     OR length(regexp_replace(coalesce(_d->>'receiver_phone',''),'\D','','g')) < 9
     OR length(coalesce(_d->>'description','')) > 500 THEN RAISE EXCEPTION 'dados em falta'; END IF;
  LOOP
    _code := 'AG-' || upper(substr(md5(gen_random_uuid()::text),1,6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM shipments WHERE tracking_code = _code);
  END LOOP;
  INSERT INTO shipments(tracking_code, sender_name, sender_phone, receiver_name, receiver_phone, origin, destination, cargo_type, weight, status, customer_user_id)
  VALUES (_code, left(_d->>'contact_name',120), left(_d->>'contact_phone',30), left(_d->>'receiver_name',120), left(_d->>'receiver_phone',30),
          coalesce(nullif(_d->>'origin',''),'Maputo'), left(_d->>'destination',80), left(_d->>'cargo_type',40), _w, 'pending', auth.uid())
  RETURNING id INTO _sid;
  INSERT INTO shipment_events(shipment_id, status, location, description) VALUES (_sid, 'pending', coalesce(nullif(_d->>'origin',''),'Maputo'), 'Pedido de recolha criado no AfriGlobal Desk');
  INSERT INTO pickup_requests(user_id, shipment_id, tracking_code, description, cargo_type, quantity, weight_kg, dimensions, origin, destination, pickup_address, pickup_date, contact_name, contact_phone, receiver_name, receiver_phone, estimate_mzn, documents)
  VALUES (auth.uid(), _sid, _code, left(coalesce(_d->>'description',''),500), left(_d->>'cargo_type',40), left(_d->>'quantity',80), _w, left(_d->>'dimensions',120),
          coalesce(nullif(_d->>'origin',''),'Maputo'), left(_d->>'destination',80), left(_d->>'pickup_address',300), nullif(_d->>'pickup_date','')::date,
          left(_d->>'contact_name',120), left(_d->>'contact_phone',30), left(_d->>'receiver_name',120), left(_d->>'receiver_phone',30),
          nullif(_d->>'estimate_mzn','')::numeric, coalesce(ARRAY(SELECT left(jsonb_array_elements_text(_d->'documents'),200) LIMIT 10),'{}'))
  RETURNING id INTO _pid;
  RETURN jsonb_build_object('id', _pid, 'tracking_code', _code);
END $$;

CREATE OR REPLACE FUNCTION public.admin_pickup_alert(_id uuid, _kind text, _note text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p record; _t text;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _kind NOT IN ('delay','route_change','docs_missing','confirmed') THEN RAISE EXCEPTION 'invalid'; END IF;
  SELECT * INTO p FROM pickup_requests WHERE id = _id;
  IF p IS NULL THEN RETURN false; END IF;
  _t := CASE _kind WHEN 'delay' THEN 'Atraso no envio' WHEN 'route_change' THEN 'Alteração de rota' WHEN 'docs_missing' THEN 'Documentação em falta' ELSE 'Recolha confirmada' END;
  UPDATE pickup_requests SET status = CASE WHEN _kind='confirmed' THEN 'confirmed' ELSE _kind END, team_note = left(_note,500) WHERE id = _id;
  INSERT INTO notifications(user_id, shipment_id, title, body) VALUES (p.user_id, p.shipment_id, p.tracking_code || ' — ' || _t, coalesce(nullif(left(_note,500),''), _t));
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_pickup_request(jsonb) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.admin_pickup_alert(uuid,text,text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.create_pickup_request(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_pickup_alert(uuid,text,text) TO authenticated;