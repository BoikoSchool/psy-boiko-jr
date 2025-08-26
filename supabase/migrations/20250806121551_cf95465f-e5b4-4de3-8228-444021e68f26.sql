-- Додаємо політику для психологів переглядати профілі інших користувачів (для відображення створювачів анкет)
CREATE POLICY "Психологи можуть переглядати профілі інших користувачів" 
ON public.profiles 
FOR SELECT 
USING (check_user_role(auth.uid(), 'psychologist'::app_role));