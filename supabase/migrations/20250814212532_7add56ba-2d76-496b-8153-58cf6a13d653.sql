-- Оновлюємо функцію handle_new_user для кращої обробки Google auth користувачів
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
      COALESCE(
        NEW.raw_user_meta_data ->> 'first_name', 
        NEW.raw_user_meta_data ->> 'name',
        split_part(NEW.email, '@', 1)
      ),
      COALESCE(
        NEW.raw_user_meta_data ->> 'last_name', 
        ''
      ),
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
EXCEPTION
  WHEN OTHERS THEN
    -- Логуємо помилку але не блокуємо створення користувача
    RAISE WARNING 'Помилка в handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$function$

-- Оновлюємо існуючих користувачів з порожніми іменами
UPDATE public.profiles 
SET first_name = CASE
  WHEN first_name = '' OR first_name IS NULL THEN split_part(email, '@', 1)
  ELSE first_name
END
WHERE first_name = '' OR first_name IS NULL;