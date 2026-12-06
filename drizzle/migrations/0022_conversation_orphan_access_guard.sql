CREATE FUNCTION public.is_unregistered_conversation_file(_path text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT auth.uid() IS NOT NULL AND split_part(_path,'/',2)=auth.uid()::text AND NOT EXISTS(SELECT 1 FROM public.conversation_attachments a WHERE a.path=_path) $$;
REVOKE ALL ON FUNCTION public.is_unregistered_conversation_file(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_unregistered_conversation_file(text) TO authenticated;
ALTER POLICY conversation_orphan_read ON storage.objects USING(bucket_id='conversation-files' AND public.is_unregistered_conversation_file(name));
ALTER POLICY conversation_orphan_cleanup ON storage.objects USING(bucket_id='conversation-files' AND public.is_unregistered_conversation_file(name));