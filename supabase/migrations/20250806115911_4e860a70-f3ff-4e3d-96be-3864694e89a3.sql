-- Оновлюємо RLS політику для психологів, щоб вони могли переглядати всі анкети
DROP POLICY IF EXISTS "Психологи можуть переглядати свої" ON public.psychological_assessments;

CREATE POLICY "Психологи можуть переглядати всі анкети" 
ON public.psychological_assessments 
FOR SELECT 
USING (
  check_user_role(auth.uid(), 'psychologist'::app_role) OR 
  check_user_role(auth.uid(), 'admin'::app_role)
);