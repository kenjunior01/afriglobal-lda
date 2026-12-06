CREATE TABLE public.conversation_arrivals(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 conversation_id uuid NOT NULL REFERENCES public.conversations(id),
 buyer_id uuid NOT NULL,
 provider_id uuid NOT NULL,
 created_by uuid NOT NULL,
 expected_at timestamptz NOT NULL,
 note text NOT NULL DEFAULT '',
 buyer_reminded_at timestamptz,
 feedback_requested_at timestamptz,
 cancelled_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(length(note)<=500),
 CHECK(buyer_id<>provider_id)
);
GRANT SELECT ON public.conversation_arrivals TO authenticated;
GRANT ALL ON public.conversation_arrivals TO service_role;
ALTER TABLE public.conversation_arrivals ENABLE ROW LEVEL SECURITY;
CREATE POLICY arrival_parties_read ON public.conversation_arrivals FOR SELECT TO authenticated USING(buyer_id=auth.uid() OR provider_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE INDEX arrivals_due_idx ON public.conversation_arrivals(expected_at) INCLUDE(buyer_id,provider_id) WHERE cancelled_at IS NULL;
CREATE TABLE public.arrival_feedback(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 arrival_id uuid NOT NULL UNIQUE REFERENCES public.conversation_arrivals(id),
 buyer_id uuid NOT NULL,
 provider_id uuid NOT NULL,
 delivered boolean NOT NULL,
 condition text NOT NULL,
 rating integer,
 comment text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(condition IN ('good','damaged','not_received','other')),
 CHECK(rating IS NULL OR rating BETWEEN 1 AND 5),
 CHECK(length(comment)<=2000),
 CHECK(buyer_id<>provider_id)
);
GRANT SELECT ON public.arrival_feedback TO authenticated;
GRANT ALL ON public.arrival_feedback TO service_role;
ALTER TABLE public.arrival_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY arrival_feedback_parties_read ON public.arrival_feedback FOR SELECT TO authenticated USING(buyer_id=auth.uid() OR provider_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.conversation_order_parties(_id uuid) RETURNS TABLE(buyer_id uuid,provider_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT o.customer_user_id,s.user_id FROM public.conversations c JOIN public.shopper_orders o ON o.id=c.reference_id JOIN public.shoppers s ON s.id=o.shopper_id WHERE c.id=_id AND c.kind='shopper'
 UNION ALL
 SELECT o.buyer_user_id,s.user_id FROM public.conversations c JOIN public.market_orders o ON o.id=c.reference_id JOIN public.sellers s ON s.id=o.seller_id WHERE c.id=_id AND c.kind='market'
$$;
REVOKE ALL ON FUNCTION public.conversation_order_parties(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.conversation_order_parties(uuid) TO service_role;
CREATE FUNCTION public.schedule_conversation_arrival(_conversation_id uuid,_expected_at timestamptz,_note text DEFAULT '') RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _parties record; _id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 SELECT * INTO _parties FROM public.conversation_order_parties(_conversation_id);
 IF _parties.provider_id IS NULL OR auth.uid()<>_parties.provider_id THEN RAISE EXCEPTION 'current shopper or seller required'; END IF;
 IF _expected_at<now()+interval '4 minutes' OR _expected_at>now()+interval '180 days' THEN RAISE EXCEPTION 'arrival must be between 5 minutes and 180 days ahead'; END IF;
 IF length(coalesce(_note,''))>500 THEN RAISE EXCEPTION 'note too long'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(_conversation_id::text));
 UPDATE public.conversation_arrivals SET cancelled_at=now() WHERE conversation_id=_conversation_id AND cancelled_at IS NULL;
 INSERT INTO public.conversation_arrivals(conversation_id,buyer_id,provider_id,created_by,expected_at,note) VALUES(_conversation_id,_parties.buyer_id,_parties.provider_id,auth.uid(),_expected_at,trim(coalesce(_note,''))) RETURNING id INTO _id;
 INSERT INTO public.conversation_messages(conversation_id,sender_id,body) VALUES(_conversation_id,auth.uid(),'Previsão de chegada confirmada / Estimated arrival confirmed: '||to_char(_expected_at AT TIME ZONE 'Africa/Maputo','YYYY-MM-DD HH24:MI')||' (Maputo, UTC+2)'||CASE WHEN length(trim(coalesce(_note,'')))>0 THEN E'\n'||trim(_note) ELSE '' END);
 RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.schedule_conversation_arrival(uuid,timestamptz,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.schedule_conversation_arrival(uuid,timestamptz,text) TO authenticated;
CREATE FUNCTION public.cancel_conversation_arrival(_arrival_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _arrival public.conversation_arrivals;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 UPDATE public.conversation_arrivals SET cancelled_at=now() WHERE id=_arrival_id AND provider_id=auth.uid() AND cancelled_at IS NULL RETURNING * INTO _arrival;
 IF _arrival.id IS NULL THEN RAISE EXCEPTION 'active arrival unavailable'; END IF;
 INSERT INTO public.conversation_messages(conversation_id,sender_id,body) VALUES(_arrival.conversation_id,auth.uid(),'Previsão de chegada cancelada / Estimated arrival cancelled: '||to_char(_arrival.expected_at AT TIME ZONE 'Africa/Maputo','YYYY-MM-DD HH24:MI')||' (Maputo, UTC+2)');
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.cancel_conversation_arrival(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cancel_conversation_arrival(uuid) TO authenticated;
CREATE FUNCTION public.submit_arrival_feedback(_arrival_id uuid,_delivered boolean,_condition text,_rating integer,_comment text DEFAULT '') RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _arrival public.conversation_arrivals; _id uuid; _label text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 SELECT * INTO _arrival FROM public.conversation_arrivals WHERE id=_arrival_id AND cancelled_at IS NULL;
 IF _arrival.id IS NULL OR _arrival.buyer_id<>auth.uid() THEN RAISE EXCEPTION 'buyer feedback access required'; END IF;
 IF _condition NOT IN ('good','damaged','not_received','other') OR (_delivered AND _condition='not_received') OR (NOT _delivered AND _condition<>'not_received') THEN RAISE EXCEPTION 'invalid delivery condition'; END IF;
 IF _rating IS NOT NULL AND _rating NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION 'invalid rating'; END IF;
 IF length(coalesce(_comment,''))>2000 THEN RAISE EXCEPTION 'comment too long'; END IF;
 INSERT INTO public.arrival_feedback(arrival_id,buyer_id,provider_id,delivered,condition,rating,comment) VALUES(_arrival_id,auth.uid(),_arrival.provider_id,_delivered,_condition,_rating,trim(coalesce(_comment,''))) RETURNING id INTO _id;
 _label:=CASE _condition WHEN 'good' THEN 'bom estado / good condition' WHEN 'damaged' THEN 'com danos / damaged' WHEN 'not_received' THEN 'não recebida / not received' ELSE 'outro / other' END;
 INSERT INTO public.conversation_messages(conversation_id,sender_id,body) VALUES(_arrival.conversation_id,auth.uid(),'Feedback da entrega / Delivery feedback:'||E'\nRecebida / Received: '||CASE WHEN _delivered THEN 'Sim / Yes' ELSE 'Não / No' END||E'\nEstado / Condition: '||_label||CASE WHEN _rating IS NOT NULL THEN E'\nAvaliação / Rating: '||_rating||'/5' ELSE '' END||CASE WHEN length(trim(coalesce(_comment,'')))>0 THEN E'\nComentário / Comment: '||trim(_comment) ELSE '' END);
 RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.submit_arrival_feedback(uuid,boolean,text,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_arrival_feedback(uuid,boolean,text,integer,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.notify_conversation_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id;
 INSERT INTO public.notifications(user_id,title,body)
 SELECT DISTINCT r.uid,CASE WHEN NEW.body LIKE 'Feedback da entrega / Delivery feedback:%' THEN 'Feedback da entrega recebido' ELSE 'Nova mensagem na AfriGlobal' END,CASE WHEN NEW.body LIKE 'Feedback da entrega / Delivery feedback:%' THEN 'O comprador respondeu sobre a receção e o estado. Abra Mensagens para ler o feedback.' ELSE 'Abra Mensagens para consultar a conversa.' END FROM (
 SELECT c.owner_id uid FROM public.conversations c WHERE c.id=NEW.conversation_id AND c.kind IN ('support','business')
 UNION SELECT r.first_user FROM public.chat_party_rooms r WHERE r.conversation_id=NEW.conversation_id
 UNION SELECT r.second_user FROM public.chat_party_rooms r WHERE r.conversation_id=NEW.conversation_id
 UNION SELECT p.user_id FROM public.conversations c JOIN public.pickup_requests p ON p.id=c.reference_id WHERE c.id=NEW.conversation_id AND c.kind='pickup'
 UNION SELECT s.customer_user_id FROM public.conversations c JOIN public.shipments s ON s.id=c.reference_id WHERE c.id=NEW.conversation_id AND c.kind='shipment'
 UNION SELECT d.user_id FROM public.conversations c JOIN public.shipments s ON s.id=c.reference_id JOIN public.drivers d ON d.id=s.driver_id AND d.active WHERE c.id=NEW.conversation_id AND c.kind='shipment'
 UNION SELECT o.customer_user_id FROM public.conversations c JOIN public.shopper_orders o ON o.id=c.reference_id WHERE c.id=NEW.conversation_id AND c.kind='shopper'
 UNION SELECT s.user_id FROM public.conversations c JOIN public.shopper_orders o ON o.id=c.reference_id JOIN public.shoppers s ON s.id=o.shopper_id WHERE c.id=NEW.conversation_id AND c.kind='shopper'
 UNION SELECT o.buyer_user_id FROM public.conversations c JOIN public.market_orders o ON o.id=c.reference_id WHERE c.id=NEW.conversation_id AND c.kind='market'
 UNION SELECT s.user_id FROM public.conversations c JOIN public.market_orders o ON o.id=c.reference_id JOIN public.sellers s ON s.id=o.seller_id WHERE c.id=NEW.conversation_id AND c.kind='market'
 UNION SELECT ur.user_id FROM public.user_roles ur WHERE ur.role='admin' AND EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=NEW.conversation_id AND c.kind<>'ai')
 ) r WHERE r.uid IS NOT NULL AND r.uid<>NEW.sender_id;
 RETURN NEW;
END $$;
CREATE FUNCTION public.process_arrival_notifications() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _reminded integer; _requested integer;
BEGIN
 WITH due AS (SELECT a.id FROM public.conversation_arrivals a WHERE a.cancelled_at IS NULL AND a.buyer_reminded_at IS NULL AND a.expected_at<=now()+interval '30 minutes' AND a.expected_at>now()-interval '24 hours' AND NOT EXISTS(SELECT 1 FROM public.arrival_feedback f WHERE f.arrival_id=a.id) ORDER BY a.expected_at FOR UPDATE SKIP LOCKED), claimed AS (UPDATE public.conversation_arrivals a SET buyer_reminded_at=now() FROM due WHERE a.id=due.id RETURNING a.*)
 INSERT INTO public.notifications(user_id,title,body) SELECT buyer_id,'Chegada prevista em breve','A previsão confirmada na conversa é '||to_char(expected_at AT TIME ZONE 'Africa/Maputo','DD/MM/YYYY HH24:MI')||' (Maputo). Não é confirmação de entrega. Abra Mensagens: /mensagens/'||conversation_id FROM claimed;
 GET DIAGNOSTICS _reminded=ROW_COUNT;
 WITH due AS (SELECT a.id FROM public.conversation_arrivals a WHERE a.cancelled_at IS NULL AND a.feedback_requested_at IS NULL AND a.expected_at<=now() AND a.expected_at>now()-interval '30 days' AND NOT EXISTS(SELECT 1 FROM public.arrival_feedback f WHERE f.arrival_id=a.id) ORDER BY a.expected_at FOR UPDATE SKIP LOCKED), claimed AS (UPDATE public.conversation_arrivals a SET feedback_requested_at=now() FROM due WHERE a.id=due.id RETURNING a.*)
 INSERT INTO public.notifications(user_id,title,body) SELECT buyer_id,'A encomenda chegou?','Confirme se recebeu e como estava a encomenda. O shopper/vendedor receberá o seu feedback. Abra Mensagens: /mensagens/'||conversation_id FROM claimed;
 GET DIAGNOSTICS _requested=ROW_COUNT;
 RETURN jsonb_build_object('reminders',_reminded,'feedbackRequests',_requested);
END $$;
REVOKE ALL ON FUNCTION public.process_arrival_notifications() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.process_arrival_notifications() TO service_role;
COMMENT ON TABLE public.conversation_arrivals IS 'Party-confirmed estimates only; never live GPS, proof of delivery, or an automatic order-status transition.';
COMMENT ON TABLE public.arrival_feedback IS 'Buyer-reported receipt and condition shared with the current provider; not independent verification or payment proof.';