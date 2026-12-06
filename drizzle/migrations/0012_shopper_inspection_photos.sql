ALTER TABLE public.shopper_orders ADD COLUMN IF NOT EXISTS inspection_weight_kg numeric;
ALTER TABLE public.shopper_orders ADD COLUMN IF NOT EXISTS inspection_photos text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.shopper_orders ADD COLUMN IF NOT EXISTS inspected_at timestamptz;

CREATE OR REPLACE FUNCTION public.guard_order_inspection()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN
    NEW.inspection_weight_kg := OLD.inspection_weight_kg;
    NEW.inspection_photos := OLD.inspection_photos;
    NEW.inspected_at := OLD.inspected_at;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_order_inspection ON public.shopper_orders;
CREATE TRIGGER guard_order_inspection BEFORE UPDATE ON public.shopper_orders FOR EACH ROW EXECUTE FUNCTION public.guard_order_inspection();

CREATE POLICY "Admins upload inspection photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'inspection-photos' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete inspection photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'inspection-photos' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Order parties view inspection photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'inspection-photos' AND (
    public.has_role(auth.uid(),'admin') OR EXISTS (
      SELECT 1 FROM public.shopper_orders o LEFT JOIN public.shoppers s ON s.id = o.shopper_id
      WHERE o.id::text = (storage.foldername(storage.objects.name))[1]
        AND (o.customer_user_id = auth.uid() OR s.user_id = auth.uid()))));