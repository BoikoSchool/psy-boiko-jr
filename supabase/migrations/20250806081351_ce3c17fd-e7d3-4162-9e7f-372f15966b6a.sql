-- Змінюємо роль користувача на admin
UPDATE public.user_roles 
SET role = 'admin' 
WHERE user_id = 'dceecec9-fe47-4405-81c6-2ab35120f3b8';