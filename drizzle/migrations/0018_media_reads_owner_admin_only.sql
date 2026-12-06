DROP POLICY IF EXISTS "market photos read" ON storage.objects;
CREATE POLICY "market photos read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'market-photos' AND (owner_id = (select auth.uid()::text) OR public.has_role((select auth.uid()), 'admin'::public.app_role)));
DROP POLICY IF EXISTS "Read media of public shoppers" ON storage.objects;
CREATE POLICY "Read media of public shoppers" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'shopper-public' AND (owner_id = (select auth.uid()::text) OR public.has_role((select auth.uid()), 'admin'::public.app_role)));