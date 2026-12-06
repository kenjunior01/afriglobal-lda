CREATE TABLE public.business_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  nuit TEXT,
  sector TEXT,
  monthly_volume TEXT,
  routes TEXT,
  dangerous_goods BOOLEAN NOT NULL DEFAULT false,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'novo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT INSERT ON public.business_leads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_leads TO authenticated;
GRANT ALL ON public.business_leads TO service_role;

ALTER TABLE public.business_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a lead" ON public.business_leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(company_name) BETWEEN 1 AND 200
    AND length(contact_name) BETWEEN 1 AND 200
    AND length(email) BETWEEN 3 AND 255
    AND length(phone) BETWEEN 6 AND 30
    AND (message IS NULL OR length(message) <= 2000)
    AND status = 'novo'
  );

CREATE POLICY "Admins view leads" ON public.business_leads
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update leads" ON public.business_leads
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete leads" ON public.business_leads
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));