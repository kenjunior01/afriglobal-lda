CREATE FUNCTION public.can_define_arrival(_conversation_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT auth.uid() IS NOT NULL AND EXISTS(SELECT 1 FROM public.conversation_order_parties(_conversation_id) p WHERE p.provider_id=auth.uid()) $$;
REVOKE ALL ON FUNCTION public.can_define_arrival(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_define_arrival(uuid) TO authenticated;
CREATE FUNCTION public.refresh_linked_order_room() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN UPDATE public.conversations SET order_number=order_number WHERE id=NEW.conversation_id; RETURN NEW; END $$;
CREATE TRIGGER lead_room_reference AFTER INSERT OR UPDATE OF conversation_id ON public.business_leads FOR EACH ROW EXECUTE FUNCTION public.refresh_linked_order_room();
CREATE TRIGGER proposal_room_reference AFTER INSERT ON public.chat_party_rooms FOR EACH ROW EXECUTE FUNCTION public.refresh_linked_order_room();
CREATE FUNCTION public.admin_open_order(_kind text,_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r uuid; s public.shipments;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'admin required'; END IF;
 IF _kind='shipment' THEN
 SELECT * INTO s FROM public.shipments WHERE id=_id;
 IF s.id IS NULL THEN RAISE EXCEPTION 'order unavailable'; END IF;
 IF s.customer_user_id IS NULL THEN INSERT INTO public.conversations(kind,reference_id,owner_id,title) VALUES('shipment',s.id,auth.uid(),s.order_number) ON CONFLICT(kind,reference_id) DO UPDATE SET kind=EXCLUDED.kind RETURNING id INTO r; RETURN r; END IF;
 END IF;
 IF _kind NOT IN ('shopper','market','pickup','shipment') THEN RAISE EXCEPTION 'open the original proposal'; END IF;
 RETURN public.open_conversation(_kind,_id,'Ordem de encomenda');
END $$;
REVOKE ALL ON FUNCTION public.admin_open_order(text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_open_order(text,uuid) TO authenticated;