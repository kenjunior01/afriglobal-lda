CREATE OR REPLACE FUNCTION public.send_conversation_message(_conversation_id uuid, _body text, _message_id uuid, _attachment jsonb DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE _existing public.conversation_messages; BEGIN
 IF auth.uid() IS NULL OR NOT public.can_read_conversation(_conversation_id) THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF length(trim(coalesce(_body,'')))=0 OR length(_body)>6000 THEN RAISE EXCEPTION 'invalid message'; END IF;
 SELECT * INTO _existing FROM public.conversation_messages WHERE id=_message_id;
 IF FOUND THEN
  IF _existing.sender_id<>auth.uid() OR _existing.conversation_id<>_conversation_id OR _existing.body<>_body THEN RAISE EXCEPTION 'invalid retry'; END IF;
  RETURN _message_id;
 END IF;
 INSERT INTO public.conversation_messages(id,conversation_id,sender_id,body) VALUES(_message_id,_conversation_id,auth.uid(),_body);
 IF _attachment IS NOT NULL THEN
 INSERT INTO public.conversation_attachments(message_id,conversation_id,uploader_id,path,file_name,mime_type,byte_size,category)
 VALUES(_message_id,_conversation_id,auth.uid(),_attachment->>'path',left(_attachment->>'file_name',200),_attachment->>'mime_type',(_attachment->>'byte_size')::integer,_attachment->>'category');
 END IF;
 RETURN _message_id;
END $$;
REVOKE ALL ON FUNCTION public.send_conversation_message(uuid,text,uuid,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.send_conversation_message(uuid,text,uuid,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.validate_conversation_attachment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM storage.objects o WHERE o.bucket_id='conversation-files' AND o.name=NEW.path AND (storage.foldername(o.name))[1]=NEW.conversation_id::text AND (storage.foldername(o.name))[2]=NEW.uploader_id::text AND (o.metadata->>'size')::bigint=NEW.byte_size AND o.metadata->>'mimetype'=NEW.mime_type) THEN RAISE EXCEPTION 'invalid uploaded attachment'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_conversation_attachment() FROM PUBLIC;
CREATE TRIGGER validate_conversation_attachment BEFORE INSERT ON public.conversation_attachments FOR EACH ROW EXECUTE FUNCTION public.validate_conversation_attachment();
CREATE POLICY conversation_orphan_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='conversation-files' AND (storage.foldername(name))[2]=auth.uid()::text AND NOT EXISTS(SELECT 1 FROM public.conversation_attachments a WHERE a.path=storage.objects.name));
CREATE POLICY conversation_orphan_cleanup ON storage.objects FOR DELETE TO authenticated USING(bucket_id='conversation-files' AND (storage.foldername(name))[2]=auth.uid()::text AND NOT EXISTS(SELECT 1 FROM public.conversation_attachments a WHERE a.path=storage.objects.name));
CREATE OR REPLACE FUNCTION public.notify_conversation_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id;
 INSERT INTO public.notifications(user_id,title,body)
 SELECT DISTINCT r.uid,'Nova mensagem na AfriGlobal','Abra Mensagens para consultar a conversa.' FROM (
 SELECT c.owner_id uid FROM public.conversations c WHERE c.id=NEW.conversation_id AND c.kind='support'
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