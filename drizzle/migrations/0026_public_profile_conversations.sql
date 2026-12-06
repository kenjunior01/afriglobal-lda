CREATE FUNCTION public.open_profile_conversation(_profile_id uuid, _kind text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _other uuid; _code uuid; _name text; _room uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'login required'; END IF;
 IF _kind='shopper' THEN
  SELECT s.user_id,s.display_name INTO _other,_name FROM public.shoppers s WHERE s.id=_profile_id AND s.status='verified';
 ELSIF _kind='seller' THEN
  SELECT s.user_id,s.display_name INTO _other,_name FROM public.sellers s WHERE s.id=_profile_id AND s.status='verified';
 ELSE RAISE EXCEPTION 'profile unavailable'; END IF;
 IF _other IS NULL THEN RAISE EXCEPTION 'profile unavailable'; END IF;
 IF _other=auth.uid() THEN RAISE EXCEPTION 'own profile'; END IF;
 INSERT INTO public.chat_contact_codes(user_id) VALUES(_other) ON CONFLICT(user_id) DO NOTHING;
 SELECT c.code INTO _code FROM public.chat_contact_codes c WHERE c.user_id=_other;
 _room:=public.open_contact_conversation(_code);
 RETURN _room;
END $$;
REVOKE ALL ON FUNCTION public.open_profile_conversation(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.open_profile_conversation(uuid,text) TO authenticated;
COMMENT ON FUNCTION public.open_profile_conversation(uuid,text) IS 'Authenticated entry from a verified public service profile; reuses private direct rooms without exposing contact codes or account identifiers.';