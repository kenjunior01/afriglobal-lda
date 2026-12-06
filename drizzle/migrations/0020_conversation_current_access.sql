CREATE OR REPLACE FUNCTION public.can_read_conversation(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND EXISTS(
 SELECT 1 FROM public.conversations c WHERE c.id=_id AND (
 (c.kind<>'ai' AND public.has_role(auth.uid(),'admin')) OR
 (c.kind IN ('support','ai') AND c.owner_id=auth.uid()) OR
 (c.kind='pickup' AND EXISTS(SELECT 1 FROM public.pickup_requests p WHERE p.id=c.reference_id AND p.user_id=auth.uid())) OR
 (c.kind='shipment' AND EXISTS(SELECT 1 FROM public.shipments s LEFT JOIN public.drivers d ON d.id=s.driver_id WHERE s.id=c.reference_id AND (s.customer_user_id=auth.uid() OR (d.user_id=auth.uid() AND d.active)))) OR
 (c.kind='shopper' AND EXISTS(SELECT 1 FROM public.shopper_orders o JOIN public.shoppers s ON s.id=o.shopper_id WHERE o.id=c.reference_id AND (o.customer_user_id=auth.uid() OR s.user_id=auth.uid()))) OR
 (c.kind='market' AND EXISTS(SELECT 1 FROM public.market_orders o JOIN public.sellers s ON s.id=o.seller_id WHERE o.id=c.reference_id AND (o.buyer_user_id=auth.uid() OR s.user_id=auth.uid())))
 ))
$$;
REVOKE ALL ON FUNCTION public.can_read_conversation(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_read_conversation(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.notify_conversation_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id;
 INSERT INTO public.notifications(user_id,title,body)
 SELECT DISTINCT r.user_id,'Nova mensagem na AfriGlobal','Abra Mensagens para consultar a conversa.' FROM (
 SELECT m.user_id FROM public.conversation_members m WHERE m.conversation_id=NEW.conversation_id
 UNION SELECT ur.user_id FROM public.user_roles ur WHERE ur.role='admin' AND EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=NEW.conversation_id AND c.kind='support')
 ) r WHERE r.user_id<>NEW.sender_id;
 RETURN NEW;
END $$;