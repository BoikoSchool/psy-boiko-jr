-- Видаляємо дублюючий тригер
DROP TRIGGER IF EXISTS log_assessment_changes_trigger ON public.psychological_assessments;

-- Також видаляємо дублюючі записи з change_log
DELETE FROM public.change_log 
WHERE id IN (
  SELECT id FROM (
    SELECT id, 
           ROW_NUMBER() OVER (
             PARTITION BY record_id, record_type, change_type, created_at 
             ORDER BY id
           ) as rn
    FROM public.change_log
  ) t 
  WHERE rn > 1
);