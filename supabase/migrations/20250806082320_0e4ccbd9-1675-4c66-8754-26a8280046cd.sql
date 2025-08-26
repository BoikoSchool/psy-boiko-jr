-- Додаємо колонку email до таблиці profiles
ALTER TABLE profiles ADD COLUMN email TEXT;

-- Оновлюємо функцію для збереження email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, position, email)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'position', ''),
    NEW.email
  );
  
  -- Призначаємо роль психолога за замовчуванням
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'psychologist');
  
  RETURN NEW;
END;
$$;

-- Оновлюємо email для існуючого користувача
UPDATE profiles 
SET email = 'cossustimenko@gmail.com' 
WHERE user_id = 'dceecec9-fe47-4405-81c6-2ab35120f3b8';