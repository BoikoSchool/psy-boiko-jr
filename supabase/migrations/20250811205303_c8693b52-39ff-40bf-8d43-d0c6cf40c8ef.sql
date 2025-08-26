-- Restrict direct table SELECT to admins only and expose RPCs for psychologists

-- 1) Update RLS policy on psychological_assessments (remove broad psychologist SELECT)
DO $$
BEGIN
  -- Drop existing broad SELECT policy if it exists
  BEGIN
    DROP POLICY IF EXISTS "Психологи можуть переглядати всі  " ON public.psychological_assessments;
  EXCEPTION WHEN undefined_object THEN
    -- ignore if policy name differs or doesn't exist
    NULL;
  END;

  -- Create admin-only SELECT policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'psychological_assessments' 
      AND policyname = 'Адміни можуть переглядати всі анкети'
  ) THEN
    CREATE POLICY "Адміни можуть переглядати всі анкети"
    ON public.psychological_assessments
    FOR SELECT
    USING (check_user_role(auth.uid(), 'admin'::app_role));
  END IF;
END$$;

-- 2) RPC to return all assessments for psychologists/admins
CREATE OR REPLACE FUNCTION public.get_assessments_all()
RETURNS SETOF public.psychological_assessments
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pa.*
  FROM public.psychological_assessments pa
  WHERE check_user_role(auth.uid(), 'psychologist'::app_role)
     OR check_user_role(auth.uid(), 'admin'::app_role)
  ORDER BY pa.created_at DESC;
$$;

-- 3) RPC to fetch assessment by id with role check
CREATE OR REPLACE FUNCTION public.get_assessment_by_id(_id uuid)
RETURNS public.psychological_assessments
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pa.*
  FROM public.psychological_assessments pa
  WHERE (check_user_role(auth.uid(), 'psychologist'::app_role)
      OR check_user_role(auth.uid(), 'admin'::app_role))
    AND pa.id = _id
  LIMIT 1;
$$;