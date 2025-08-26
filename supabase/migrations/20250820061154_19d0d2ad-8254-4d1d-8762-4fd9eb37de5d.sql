-- Fix critical security issue: Restrict psychologists to only view their own assessments
-- This ensures patient privacy and medical confidentiality

-- Drop the overly permissive policy that allows all psychologists to see all assessments
DROP POLICY IF EXISTS "Психологи можуть переглядати всі " ON public.psychological_assessments;

-- Create a new restrictive policy for psychologists to only see their own assessments
CREATE POLICY "Психологи можуть переглядати лише свої анкети"
ON public.psychological_assessments
FOR SELECT
USING (
  (auth.uid() = created_by AND check_user_role(auth.uid(), 'psychologist'::app_role))
  OR check_user_role(auth.uid(), 'admin'::app_role)
);

-- Update the get_assessments_all function to respect the new privacy restrictions
CREATE OR REPLACE FUNCTION public.get_assessments_all()
RETURNS SETOF psychological_assessments
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT pa.*
  FROM public.psychological_assessments pa
  WHERE 
    -- Admins can see all assessments for oversight
    (check_user_role(auth.uid(), 'admin'::app_role))
    OR 
    -- Psychologists can only see assessments they created
    (check_user_role(auth.uid(), 'psychologist'::app_role) AND pa.created_by = auth.uid())
  ORDER BY pa.created_at DESC;
$function$;

-- Also fix the children table to maintain consistency
DROP POLICY IF EXISTS "Психологи та адміни можуть перегл" ON public.children;

CREATE POLICY "Психологи можуть переглядати лише своїх дітей"
ON public.children
FOR SELECT
USING (
  (auth.uid() = created_by AND check_user_role(auth.uid(), 'psychologist'::app_role))
  OR check_user_role(auth.uid(), 'admin'::app_role)
);

-- Fix profiles table to prevent unnecessary staff information exposure
DROP POLICY IF EXISTS "Психологи можуть переглядати проф" ON public.profiles;

-- Now only users can see their own profile, and admins can see all profiles
-- This removes the ability for psychologists to see other staff personal information