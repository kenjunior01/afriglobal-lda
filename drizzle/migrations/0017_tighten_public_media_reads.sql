DROP POLICY IF EXISTS "market photos read" ON storage.objects;
CREATE POLICY "market photos read" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'market-photos' AND (
  owner_id = (select auth.uid()::text)
  OR public.has_role(auth.uid(), 'admin'::public.app_role)
  OR EXISTS (SELECT 1 FROM public.market_products p JOIN public.sellers s ON s.id = p.seller_id
             WHERE p.active AND s.status = 'verified' AND storage.objects.name = ANY(p.photo_paths))
));
DROP POLICY IF EXISTS "Read media of public shoppers" ON storage.objects;
CREATE POLICY "Read media of public shoppers" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'shopper-public' AND (
  owner_id = (select auth.uid()::text)
  OR public.has_role(auth.uid(), 'admin'::public.app_role)
  OR EXISTS (SELECT 1 FROM public.shoppers s
             WHERE s.status = 'verified' AND s.public_profile
               AND (storage.objects.name = s.avatar_path OR storage.objects.name = ANY(s.gallery_paths)))
));