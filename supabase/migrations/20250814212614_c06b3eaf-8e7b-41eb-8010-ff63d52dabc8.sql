-- Оновлюємо існуючих користувачів з порожніми іменами
UPDATE public.profiles 
SET first_name = split_part(email, '@', 1)
WHERE (first_name = '' OR first_name IS NULL) AND email IS NOT NULL