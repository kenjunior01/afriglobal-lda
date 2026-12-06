ALTER TABLE public.business_leads ADD COLUMN owner_id uuid;
ALTER TABLE public.business_leads ADD COLUMN conversation_id uuid REFERENCES public.conversations(id);
REVOKE INSERT ON public.business_leads FROM anon;
ALTER POLICY "Anyone can submit a lead" ON public.business_leads TO authenticated WITH CHECK (owner_id=auth.uid() AND length(company_name) BETWEEN 1 AND 200 AND length(contact_name) BETWEEN 1 AND 200 AND length(email) BETWEEN 3 AND 255 AND length(phone) BETWEEN 6 AND 30 AND (message IS NULL OR length(message)<=2000) AND status='novo');
CREATE POLICY lead_owner_read ON public.business_leads FOR SELECT TO authenticated USING(owner_id=auth.uid());
ALTER TABLE public.conversations DROP CONSTRAINT conversations_kind_check;
ALTER TABLE public.conversations ADD CONSTRAINT conversations_kind_check CHECK(kind IN ('shopper','market','shipment','pickup','support','ai','direct','proposal','business'));
ALTER TABLE public.conversation_attachments DROP CONSTRAINT conversation_attachments_mime_type_check;
ALTER TABLE public.conversation_attachments ADD CONSTRAINT conversation_attachments_mime_type_check CHECK(mime_type IN ('application/pdf','image/jpeg','image/png','image/webp','audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav'));
CREATE TABLE public.chat_contact_codes(user_id uuid PRIMARY KEY, code uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.chat_contact_codes TO authenticated;
GRANT ALL ON public.chat_contact_codes TO service_role;
ALTER TABLE public.chat_contact_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_contact_code ON public.chat_contact_codes FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.chat_party_rooms(conversation_id uuid PRIMARY KEY REFERENCES public.conversations(id), first_user uuid NOT NULL, second_user uuid NOT NULL, request_id uuid REFERENCES public.market_requests(id), created_at timestamptz NOT NULL DEFAULT now(), CHECK(first_user<>second_user));
GRANT SELECT ON public.chat_party_rooms TO authenticated;
GRANT ALL ON public.chat_party_rooms TO service_role;
ALTER TABLE public.chat_party_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY party_room_read ON public.chat_party_rooms FOR SELECT TO authenticated USING(first_user=auth.uid() OR second_user=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE UNIQUE INDEX direct_party_pair ON public.chat_party_rooms(LEAST(first_user,second_user),GREATEST(first_user,second_user)) WHERE request_id IS NULL;
CREATE UNIQUE INDEX proposal_party_pair ON public.chat_party_rooms(request_id,second_user) WHERE request_id IS NOT NULL;
CREATE OR REPLACE FUNCTION public.can_read_conversation(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=_id AND (
 (c.kind<>'ai' AND public.has_role(auth.uid(),'admin')) OR
 (c.kind IN ('support','ai') AND c.owner_id=auth.uid()) OR
 (c.kind='business' AND EXISTS(SELECT 1 FROM public.business_leads l WHERE l.conversation_id=c.id AND l.owner_id=auth.uid())) OR
 (c.kind IN ('direct','proposal') AND EXISTS(SELECT 1 FROM public.chat_party_rooms r WHERE r.conversation_id=c.id AND (r.first_user=auth.uid() OR r.second_user=auth.uid()))) OR
 (c.kind='pickup' AND EXISTS(SELECT 1 FROM public.pickup_requests p WHERE p.id=c.reference_id AND p.user_id=auth.uid())) OR
 (c.kind='shipment' AND EXISTS(SELECT 1 FROM public.shipments s LEFT JOIN public.drivers d ON d.id=s.driver_id WHERE s.id=c.reference_id AND (s.customer_user_id=auth.uid() OR (d.user_id=auth.uid() AND d.active)))) OR
 (c.kind='shopper' AND EXISTS(SELECT 1 FROM public.shopper_orders o JOIN public.shoppers s ON s.id=o.shopper_id WHERE o.id=c.reference_id AND (o.customer_user_id=auth.uid() OR s.user_id=auth.uid()))) OR
 (c.kind='market' AND EXISTS(SELECT 1 FROM public.market_orders o JOIN public.sellers s ON s.id=o.seller_id WHERE o.id=c.reference_id AND (o.buyer_user_id=auth.uid() OR s.user_id=auth.uid())))
 ))
$$;
CREATE FUNCTION public.get_chat_contact_code() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE _code uuid; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 INSERT INTO public.chat_contact_codes(user_id) VALUES(auth.uid()) ON CONFLICT(user_id) DO NOTHING;
 SELECT code INTO _code FROM public.chat_contact_codes WHERE user_id=auth.uid(); RETURN _code;
END $$;
REVOKE ALL ON FUNCTION public.get_chat_contact_code() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_chat_contact_code() TO authenticated;
CREATE FUNCTION public.open_contact_conversation(_code uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE _other uuid; _id uuid; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 SELECT user_id INTO _other FROM public.chat_contact_codes WHERE code=_code;
 IF _other IS NULL OR _other=auth.uid() THEN RAISE EXCEPTION 'contact unavailable'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(LEAST(auth.uid(),_other)::text||GREATEST(auth.uid(),_other)::text));
 SELECT conversation_id INTO _id FROM public.chat_party_rooms WHERE request_id IS NULL AND LEAST(first_user,second_user)=LEAST(auth.uid(),_other) AND GREATEST(first_user,second_user)=GREATEST(auth.uid(),_other);
 IF _id IS NULL THEN
 INSERT INTO public.conversations(kind,owner_id,title) VALUES('direct',auth.uid(),'Conversa por contacto') RETURNING id INTO _id;
 INSERT INTO public.chat_party_rooms(conversation_id,first_user,second_user) VALUES(_id,auth.uid(),_other);
 INSERT INTO public.conversation_members(conversation_id,user_id) VALUES(_id,auth.uid()),(_id,_other);
 END IF; RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.open_contact_conversation(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_contact_conversation(uuid) TO authenticated;
CREATE FUNCTION public.open_market_proposal(_request uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE _buyer uuid; _title text; _id uuid; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 SELECT user_id,title INTO _buyer,_title FROM public.market_requests WHERE id=_request AND status='open';
 IF _buyer IS NULL OR _buyer=auth.uid() OR NOT EXISTS(SELECT 1 FROM public.sellers s WHERE s.user_id=auth.uid() AND s.status='verified') THEN RAISE EXCEPTION 'verified seller required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(_request::text||auth.uid()::text));
 SELECT conversation_id INTO _id FROM public.chat_party_rooms WHERE request_id=_request AND second_user=auth.uid();
 IF _id IS NULL THEN
 INSERT INTO public.conversations(kind,owner_id,title) VALUES('proposal',_buyer,left('Proposta: '||_title,120)) RETURNING id INTO _id;
 INSERT INTO public.chat_party_rooms(conversation_id,first_user,second_user,request_id) VALUES(_id,_buyer,auth.uid(),_request);
 INSERT INTO public.conversation_members(conversation_id,user_id) VALUES(_id,_buyer),(_id,auth.uid());
 END IF; RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.open_market_proposal(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_market_proposal(uuid) TO authenticated;
CREATE FUNCTION public.submit_business_proposal(_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE _id uuid; _lead uuid; _body text; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 IF length(trim(coalesce(_data->>'company_name',''))) NOT BETWEEN 1 AND 200 OR length(trim(coalesce(_data->>'contact_name',''))) NOT BETWEEN 1 AND 200 OR length(coalesce(_data->>'email','')) NOT BETWEEN 3 AND 255 OR length(coalesce(_data->>'phone','')) NOT BETWEEN 6 AND 30 OR length(coalesce(_data->>'message',''))>2000 OR length(coalesce(_data->>'routes',''))>300 OR length(coalesce(_data->>'nuit',''))>30 OR length(coalesce(_data->>'sector',''))>100 OR length(coalesce(_data->>'monthly_volume',''))>100 THEN RAISE EXCEPTION 'invalid proposal'; END IF;
 INSERT INTO public.conversations(kind,owner_id,title) VALUES('business',auth.uid(),left('Proposta: '||(_data->>'company_name'),120)) RETURNING id INTO _id;
 INSERT INTO public.business_leads(owner_id,conversation_id,company_name,contact_name,email,phone,nuit,sector,monthly_volume,routes,dangerous_goods,customs_clearance,company_registration,message) VALUES(auth.uid(),_id,trim(_data->>'company_name'),trim(_data->>'contact_name'),_data->>'email',_data->>'phone',NULLIF(_data->>'nuit',''),NULLIF(_data->>'sector',''),NULLIF(_data->>'monthly_volume',''),NULLIF(_data->>'routes',''),coalesce((_data->>'dangerous_goods')::boolean,false),coalesce((_data->>'customs_clearance')::boolean,false),coalesce((_data->>'company_registration')::boolean,false),NULLIF(_data->>'message','')) RETURNING id INTO _lead;
 INSERT INTO public.conversation_members(conversation_id,user_id) VALUES(_id,auth.uid());
 _body:='Pedido de proposta / Proposal request'||E'\nEmpresa / Company: '||(_data->>'company_name')||E'\nContacto / Contact: '||(_data->>'contact_name')||E'\nEmail: '||(_data->>'email')||E'\nTelefone / Phone: '||(_data->>'phone')||E'\nNUIT: '||coalesce(_data->>'nuit','')||E'\nSector: '||coalesce(_data->>'sector','')||E'\nVolume: '||coalesce(_data->>'monthly_volume','')||E'\nRotas / Routes: '||coalesce(_data->>'routes','')||E'\nDangerous goods: '||coalesce(_data->>'dangerous_goods','false')||E'\nCustoms clearance: '||coalesce(_data->>'customs_clearance','false')||E'\nBusiness registration: '||coalesce(_data->>'company_registration','false')||E'\n'||coalesce(_data->>'message','');
 INSERT INTO public.conversation_messages(conversation_id,sender_id,body) VALUES(_id,auth.uid(),_body);
 RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.submit_business_proposal(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_business_proposal(jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.notify_conversation_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id;
 INSERT INTO public.notifications(user_id,title,body)
 SELECT DISTINCT r.uid,'Nova mensagem na AfriGlobal','Abra Mensagens para consultar a conversa.' FROM (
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