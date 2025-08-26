-- Виправлення для шкільної системи: всі психологи можуть переглядати всі анкети дітей
-- але редагувати може лише автор анкети або адміністратор

-- Оновлюємо політику перегляду для psychological_assessments
DROP POLICY IF EXISTS "Психологи можуть переглядати лише свої анкети" ON public.psychological_assessments;

CREATE POLICY "Психологи можуть переглядати всі анкети дітей"
ON public.psychological_assessments
FOR SELECT
USING (
  check_user_role(auth.uid(), 'psychologist'::app_role)
  OR check_user_role(auth.uid(), 'admin'::app_role)
);

-- Оновлюємо функцію get_assessments_all для повернення всіх анкет психологам
CREATE OR REPLACE FUNCTION public.get_assessments_all()
RETURNS SETOF psychological_assessments
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT pa.*
  FROM public.psychological_assessments pa
  WHERE 
    -- Психологи та адміни можуть бачити всі анкети
    (check_user_role(auth.uid(), 'psychologist'::app_role) 
     OR check_user_role(auth.uid(), 'admin'::app_role))
  ORDER BY pa.created_at DESC;
$function$;

-- Також оновлюємо політику для таблиці children
DROP POLICY IF EXISTS "Психологи можуть переглядати лише своїх дітей" ON public.children;

CREATE POLICY "Психологи можуть переглядати всіх дітей"
ON public.children
FOR SELECT
USING (
  check_user_role(auth.uid(), 'psychologist'::app_role)
  OR check_user_role(auth.uid(), 'admin'::app_role)
);