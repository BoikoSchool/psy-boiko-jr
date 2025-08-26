-- Allow psychologists to view all profiles (to display creator names)
DROP POLICY IF EXISTS "Психологи можуть переглядати всі профілі" ON public.profiles;

CREATE POLICY "Психологи можуть переглядати всі профілі"
ON public.profiles
FOR SELECT
USING (
  check_user_role(auth.uid(), 'psychologist'::app_role)
);