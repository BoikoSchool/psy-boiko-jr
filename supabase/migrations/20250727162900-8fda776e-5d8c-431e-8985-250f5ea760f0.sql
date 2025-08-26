-- Створюємо нові функції з правильним search_path та новими назвами
CREATE OR REPLACE FUNCTION public.check_user_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Створюємо функцію для отримання поточної ролі користувача з правильним search_path
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

-- Оновлюємо RLS політики для використання нових функцій
DROP POLICY IF EXISTS "Адміни можуть переглядати всі профілі" ON public.profiles;
CREATE POLICY "Адміни можуть переглядати всі профілі" 
ON public.profiles 
FOR SELECT 
USING (public.check_user_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Адміни можуть керувати ролями" ON public.user_roles;
CREATE POLICY "Адміни можуть керувати ролями" 
ON public.user_roles 
FOR ALL 
USING (public.check_user_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Психологи можуть створювати анкети" ON public.psychological_assessments;
CREATE POLICY "Психологи можуть створювати анкети" 
ON public.psychological_assessments 
FOR INSERT 
WITH CHECK (
  public.check_user_role(auth.uid(), 'psychologist') OR 
  public.check_user_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Психологи можуть переглядати свої анкети" ON public.psychological_assessments;
CREATE POLICY "Психологи можуть переглядати свої анкети" 
ON public.psychological_assessments 
FOR SELECT 
USING (
  auth.uid() = created_by OR 
  public.check_user_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Психологи можуть оновлювати свої анкети" ON public.psychological_assessments;
CREATE POLICY "Психологи можуть оновлювати свої анкети" 
ON public.psychological_assessments 
FOR UPDATE 
USING (
  auth.uid() = created_by OR 
  public.check_user_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Адміни можуть видаляти анкети" ON public.psychological_assessments;
CREATE POLICY "Адміни можуть видаляти анкети" 
ON public.psychological_assessments 
FOR DELETE 
USING (public.check_user_role(auth.uid(), 'admin'));