-- Створюємо профілі для існуючих користувачів, які не мають запису в profiles
INSERT INTO public.profiles (user_id, first_name, last_name, position, email, is_active)
SELECT 
  u.id,
  COALESCE(u.raw_user_meta_data ->> 'first_name', ''),
  COALESCE(u.raw_user_meta_data ->> 'last_name', ''),
  COALESCE(u.raw_user_meta_data ->> 'position', ''),
  u.email,
  true
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.user_id
WHERE p.user_id IS NULL;