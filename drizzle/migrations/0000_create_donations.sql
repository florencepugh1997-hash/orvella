CREATE TABLE public.donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL,
  email text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0 AND amount <= 1000000),
  cause_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX donations_email_idx ON public.donations (lower(email));
GRANT INSERT ON public.donations TO anon, authenticated;
GRANT ALL ON public.donations TO service_role;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can donate" ON public.donations FOR INSERT TO anon, authenticated
  WITH CHECK (length(donor_name) BETWEEN 1 AND 80 AND length(email) BETWEEN 3 AND 200 AND length(cause_id) <= 50);

CREATE OR REPLACE FUNCTION public.get_top_donors()
RETURNS TABLE(donor_name text, total numeric, donations bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (array_agg(d.donor_name ORDER BY d.created_at DESC))[1], sum(d.amount), count(*)
  FROM public.donations d GROUP BY lower(d.email) ORDER BY sum(d.amount) DESC LIMIT 10;
$$;
REVOKE EXECUTE ON FUNCTION public.get_top_donors() FROM public;
GRANT EXECUTE ON FUNCTION public.get_top_donors() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_donation_stats()
RETURNS TABLE(total numeric, donors bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(sum(amount),0), count(DISTINCT lower(email)) FROM public.donations;
$$;
REVOKE EXECUTE ON FUNCTION public.get_donation_stats() FROM public;
GRANT EXECUTE ON FUNCTION public.get_donation_stats() TO anon, authenticated, service_role;

INSERT INTO public.donations (donor_name, email, amount, cause_id) VALUES
('Amara Okafor','amara@example.com',1200,'slum-children'),
('David Chen','david@example.com',950,'cancer-care'),
('Grace Mensah','grace@example.com',780,'education'),
('Liam Walsh','liam@example.com',640,'clean-water'),
('Fatima Bello','fatima@example.com',520,'mothers-babies'),
('Sofia Rossi','sofia@example.com',410,'hunger-relief'),
('Kwame Asante','kwame@example.com',350,'elderly-care'),
('Emily Carter','emily@example.com',275,'slum-children'),
('Tunde Adeyemi','tunde@example.com',200,'cancer-care'),
('Hannah Lee','hannah@example.com',150,'education'),
('Noah Smith','noah@example.com',60,'clean-water');