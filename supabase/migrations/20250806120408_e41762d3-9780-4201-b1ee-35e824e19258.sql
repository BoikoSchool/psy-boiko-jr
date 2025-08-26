-- Додаємо foreign key зв'язок між psychological_assessments і profiles
ALTER TABLE public.psychological_assessments 
ADD CONSTRAINT fk_psychological_assessments_created_by 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id);