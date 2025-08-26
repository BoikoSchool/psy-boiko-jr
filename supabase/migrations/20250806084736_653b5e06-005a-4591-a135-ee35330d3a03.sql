-- Видаляємо помилковий foreign key constraint якщо він існує
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_profiles_user_roles' 
        AND table_name = 'profiles'
    ) THEN
        ALTER TABLE public.profiles DROP CONSTRAINT fk_profiles_user_roles;
    END IF;
END $$;

-- Перевіряємо що тригер правильно налаштований
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Створюємо тригер знову
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();