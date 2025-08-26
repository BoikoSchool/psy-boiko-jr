-- Створимо таблицю для логування дій з документами дітей
CREATE TABLE IF NOT EXISTS public.child_documents_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  child_name TEXT NOT NULL,
  document_title TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('create', 'update', 'delete', 'view')),
  file_path TEXT,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Увімкнути RLS
ALTER TABLE public.child_documents_log ENABLE ROW LEVEL SECURITY;

-- Політики RLS
CREATE POLICY "Адміни можуть переглядати всі логи документів" 
ON public.child_documents_log FOR SELECT 
USING (check_user_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Психологи можуть переглядати логи документів" 
ON public.child_documents_log FOR SELECT 
USING (check_user_role(auth.uid(), 'psychologist'::app_role) OR check_user_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Користувачі можуть створювати логи" 
ON public.child_documents_log FOR INSERT 
WITH CHECK (auth.uid() = user_id);