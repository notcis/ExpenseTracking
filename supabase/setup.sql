CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  amount NUMERIC(12, 2) NOT NULL,
  merchant TEXT NOT NULL,
  category TEXT NOT NULL,
  trans_ref TEXT UNIQUE NOT NULL,
  slip_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access for personal MVP demo"
ON public.expenses
FOR ALL
TO anon
USING (true)
WITH CHECK (true);
