-- Виправляємо тригер для уникнення дублікатів
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = 'public'
AS $$
BEGIN
  -- Перевіряємо чи користувач вже існує в profiles
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = NEW.id) THEN
    INSERT INTO public.profiles (user_id, first_name, last_name, position, email)
    VALUES (
      NEW.id, 
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', ''),
      COALESCE(NEW.raw_user_meta_data ->> 'position', ''),
      NEW.email
    );
  END IF;
  
  -- Перевіряємо чи роль вже існує
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.id) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'psychologist');
  END IF;
  
  RETURN NEW;
END;
$$;