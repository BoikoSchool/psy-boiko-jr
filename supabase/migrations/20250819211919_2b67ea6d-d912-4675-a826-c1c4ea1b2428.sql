-- Backfill missing children rows for ALL assessments, 1:1 per assessment
insert into public.children (child_name, assessment_id, created_by, created_at)
select pa.patient_name, pa.id, pa.created_by, pa.created_at
from public.psychological_assessments pa
where pa.patient_name is not null and trim(pa.patient_name) <> ''
  and not exists (
    select 1 from public.children c where c.assessment_id = pa.id
  );