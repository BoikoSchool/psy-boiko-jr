-- Let's check if triggers exist and work properly
-- First, let's manually insert a test change log entry to verify the table works
INSERT INTO public.change_log (record_id, record_type, user_id, change_type, new_data)
VALUES (
  gen_random_uuid(),
  'psychological_assessment'::public.record_type,
  auth.uid(),
  'INSERT'::public.change_type,
  '{"test": "Тестовий запис для перевірки журналу змін"}'::jsonb
);

-- Check if our triggers are properly created
SELECT 
  trigger_name, 
  event_manipulation, 
  event_object_table,
  action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
AND event_object_table IN ('psychological_assessments', 'profiles', 'user_roles');