-- Allow psychologists to view all profiles (to display creator names)
CREATE POLICY IF NOT EXISTS "Психологи можуть переглядати всі профілі"
ON public.profiles
FOR SELECT
USING (
  check_user_role(auth.uid(), 'psychologist'::app_role)
);
