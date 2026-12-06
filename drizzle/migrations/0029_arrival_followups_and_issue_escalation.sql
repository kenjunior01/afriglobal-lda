CREATE OR REPLACE FUNCTION public.process_arrival_notifications() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _reminded integer; _requested integer; _followed integer; a record;
BEGIN
 WITH due AS (SELECT a.id FROM public.conversation_arrivals a WHERE a.cancelled_at IS NULL AND a.buyer_reminded_at IS NULL AND a.expected_at<=now()+interval '30 minutes' AND a.expected_at>now()-interval '24 hours' AND NOT EXISTS(SELECT 1 FROM public.arrival_feedback f WHERE f.arrival_id=a.id) ORDER BY a.expected_at FOR UPDATE SKIP LOCKED), claimed AS (UPDATE public.conversation_arrivals a SET buyer_reminded_at=now() FROM due WHERE a.id=due.id RETURNING a.*)
 INSERT INTO public.notifications(user_id,title,body) SELECT buyer_id,'Chegada prevista em breve / Arrival reminder',coalesce(c.order_number,'')||' · '||to_char(expected_at AT TIME ZONE 'Africa/Maputo','DD/MM/YYYY HH24:MI')||' (Maputo). Previsão, não confirmação de entrega / Estimate, not proof of delivery. /mensagens/'||conversation_id FROM claimed JOIN public.conversations c ON c.id=claimed.conversation_id;
 GET DIAGNOSTICS _reminded=ROW_COUNT;
 WITH due AS (SELECT a.id FROM public.conversation_arrivals a WHERE a.cancelled_at IS NULL AND a.feedback_requested_at IS NULL AND a.expected_at<=now() AND a.expected_at>now()-interval '30 days' AND NOT EXISTS(SELECT 1 FROM public.arrival_feedback f WHERE f.arrival_id=a.id) ORDER BY a.expected_at FOR UPDATE SKIP LOCKED), claimed AS (UPDATE public.conversation_arrivals a SET feedback_requested_at=now() FROM due WHERE a.id=due.id RETURNING a.*)
 INSERT INTO public.notifications(user_id,title,body) SELECT buyer_id,'A encomenda chegou? / Did your order arrive?',coalesce(c.order_number,'')||' · Confirme receção, estado, quantidade e artigo recebido. Relate danos, faltas ou atrasos. / Confirm receipt, condition, quantity and correct item. Report damage, missing items or delays. /mensagens/'||conversation_id FROM claimed JOIN public.conversations c ON c.id=claimed.conversation_id;
 GET DIAGNOSTICS _requested=ROW_COUNT;
 _followed:=0;
 FOR a IN UPDATE public.conversation_arrivals a SET followup_at=now() WHERE a.cancelled_at IS NULL AND a.followup_at IS NULL AND a.expected_at<=now()-interval '24 hours' AND a.expected_at>now()-interval '30 days' AND NOT EXISTS(SELECT 1 FROM public.arrival_feedback f WHERE f.arrival_id=a.id) RETURNING a.* LOOP
 INSERT INTO public.notifications(user_id,title,body) SELECT DISTINCT uid,'Confirmação pendente / Confirmation pending','A previsão passou há 24 horas sem feedback. Isto não comprova atraso ou entrega. / Estimate passed 24 hours ago without feedback; this does not prove delay or delivery. /mensagens/'||a.conversation_id FROM (SELECT a.buyer_id uid UNION SELECT a.provider_id UNION SELECT user_id FROM public.user_roles WHERE role='admin') recipients;
 _followed:=_followed+1;
 END LOOP;
 RETURN jsonb_build_object('reminders',_reminded,'feedbackRequests',_requested,'followups',_followed);
END $$;
CREATE FUNCTION public.escalate_arrival_feedback() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c uuid;
BEGIN
 IF NEW.condition<>'good' THEN
 SELECT conversation_id INTO c FROM public.conversation_arrivals WHERE id=NEW.arrival_id;
 INSERT INTO public.conversation_reports(conversation_id,reporter_id,reason) VALUES(c,NEW.buyer_id,'Feedback requer revisão / Feedback requires review: '||NEW.condition||CASE WHEN NEW.comment<>'' THEN E'\n'||NEW.comment ELSE '' END);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER feedback_review AFTER INSERT ON public.arrival_feedback FOR EACH ROW EXECUTE FUNCTION public.escalate_arrival_feedback();
CREATE FUNCTION public.admin_search_orders(_search text DEFAULT '') RETURNS TABLE(order_number text,kind text,order_id uuid,conversation_id uuid,title text,status text,created_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT o.n,o.k,o.i,c.id,o.t,o.s,o.d FROM (
 SELECT s.order_number n,'shopper'::text k,s.id i,s.item_description t,s.status s,s.created_at d FROM public.shopper_orders s
 UNION ALL SELECT m.order_number,'market',m.id,m.buyer_name,m.status,m.created_at FROM public.market_orders m
 UNION ALL SELECT p.order_number,'pickup',p.id,p.description,p.status,p.created_at FROM public.pickup_requests p
 UNION ALL SELECT s.order_number,'shipment',s.id,s.tracking_code,s.status::text,s.created_at FROM public.shipments s
 UNION ALL SELECT b.order_number,'business',b.id,b.company_name,b.status,b.created_at FROM public.business_leads b
 UNION ALL SELECT r.order_number,'request',r.id,r.title,r.status,r.created_at FROM public.market_requests r
 ) o LEFT JOIN public.conversations c ON (c.kind=o.k AND c.reference_id=o.i) OR (o.k='business' AND c.id=(SELECT b.conversation_id FROM public.business_leads b WHERE b.id=o.i))
 WHERE auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin') AND length(coalesce(_search,''))<=120 AND (o.n ILIKE '%'||coalesce(_search,'')||'%' OR o.t ILIKE '%'||coalesce(_search,'')||'%') ORDER BY o.d DESC LIMIT 100
$$;
REVOKE ALL ON FUNCTION public.admin_search_orders(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_search_orders(text) TO authenticated;
COMMENT ON FUNCTION public.process_arrival_followups() IS 'DEPRECATED: follow-ups handled by process_arrival_notifications.';