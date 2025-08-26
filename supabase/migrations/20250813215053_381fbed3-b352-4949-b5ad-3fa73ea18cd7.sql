-- Let's simulate an update to an existing assessment to demonstrate the logging
-- This will trigger our change log
UPDATE public.psychological_assessments 
SET notes = 'Тестове оновлення для демонстрації журналу змін - ' || COALESCE(notes, '') 
WHERE id = (
  SELECT id 
  FROM public.psychological_assessments 
  ORDER BY updated_at DESC 
  LIMIT 1
);