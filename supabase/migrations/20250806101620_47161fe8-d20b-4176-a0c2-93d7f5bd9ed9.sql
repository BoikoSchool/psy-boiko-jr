-- Додаємо поле is_active до таблиці profiles для м'якого видалення
ALTER TABLE public.profiles 
ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;

-- Створюємо індекс для швидкого пошуку активних користувачів
CREATE INDEX idx_profiles_is_active ON public.profiles (is_active);

-- Оновлюємо функцію handle_new_user для встановлення is_active = true для нових користувачів
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Перевіряємо чи користувач вже існує в profiles
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = NEW.id) THEN
    INSERT INTO public.profiles (user_id, first_name, last_name, position, email, is_active)
    VALUES (
      NEW.id, 
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', ''),
      COALESCE(NEW.raw_user_meta_data ->> 'position', ''),
      NEW.email,
      true
    );
  END IF;
  
  -- Перевіряємо чи роль вже існує
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.id) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'psychologist');
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Створюємо функцію для м'якого видалення користувача
CREATE OR REPLACE FUNCTION public.soft_delete_user(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Оновлюємо профіль користувача, позначаючи його як неактивного
  UPDATE public.profiles 
  SET is_active = false, updated_at = now()
  WHERE user_id = _user_id;
  
  -- Перевіряємо чи оновлення відбулось
  IF FOUND THEN
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$function$;