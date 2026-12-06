CREATE POLICY "Read media of public shoppers" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'shopper-public' AND (
    (storage.foldername(name))[1] = auth.uid()::text OR EXISTS (
      SELECT 1 FROM public.shoppers s WHERE s.user_id::text = (storage.foldername(objects.name))[1] AND s.status = 'verified' AND s.public_profile)));