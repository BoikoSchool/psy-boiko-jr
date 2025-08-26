-- Відновлюємо профіль користувача
INSERT INTO public.profiles (user_id, first_name, last_name, position, email, is_active)
VALUES (
  'fac70fd4-095b-4606-b0d9-22478bd2e9ed',
  'Костянтин',
  'Устименко', 
  '',
  'kmustymenko@gmail.com',
  true
);

-- Відновлюємо роль користувача (психолог)
INSERT INTO public.user_roles (user_id, role)
VALUES (
  'fac70fd4-095b-4606-b0d9-22478bd2e9ed',
  'psychologist'
);