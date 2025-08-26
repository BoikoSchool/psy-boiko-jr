-- Створюємо enum для ролей
CREATE TYPE public.app_role AS ENUM ('admin', 'psychologist');

-- Створюємо таблицю профілів користувачів
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  position TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Створюємо таблицю ролей користувачів
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Створюємо таблицю для психологічних анкет
CREATE TABLE public.psychological_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_age INTEGER,
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  assessment_data JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Включаємо RLS для всіх таблиць
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.psychological_assessments ENABLE ROW LEVEL SECURITY;

-- Створюємо функцію для перевірки ролей (security definer для уникнення рекурсії)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Створюємо функцію для отримання поточної ролі користувача
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

-- RLS політики для таблиці profiles
CREATE POLICY "Користувачі можуть переглядати свій профіль" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Користувачі можуть оновлювати свій профіль" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Адміни можуть переглядати всі профілі" 
ON public.profiles 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Система може створювати профілі" 
ON public.profiles 
FOR INSERT 
WITH CHECK (true);

-- RLS політики для таблиці user_roles
CREATE POLICY "Адміни можуть керувати ролями" 
ON public.user_roles 
FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Користувачі можуть переглядати свої ролі" 
ON public.user_roles 
FOR SELECT 
USING (auth.uid() = user_id);

-- RLS політики для психологічних анкет
CREATE POLICY "Психологи можуть створювати анкети" 
ON public.psychological_assessments 
FOR INSERT 
WITH CHECK (
  public.has_role(auth.uid(), 'psychologist') OR 
  public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Психологи можуть переглядати свої анкети" 
ON public.psychological_assessments 
FOR SELECT 
USING (
  auth.uid() = created_by OR 
  public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Психологи можуть оновлювати свої анкети" 
ON public.psychological_assessments 
FOR UPDATE 
USING (
  auth.uid() = created_by OR 
  public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Адміни можуть видаляти анкети" 
ON public.psychological_assessments 
FOR DELETE 
USING (public.has_role(auth.uid(), 'admin'));

-- Створюємо функцію для автоматичного створення профілю
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, position)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'position', '')
  );
  
  -- Призначаємо роль психолога за замовчуванням
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'psychologist');
  
  RETURN NEW;
END;
$$;

-- Створюємо тригер для автоматичного створення профілю
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Створюємо функцію для оновлення updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Створюємо тригери для оновлення updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at
  BEFORE UPDATE ON public.psychological_assessments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();