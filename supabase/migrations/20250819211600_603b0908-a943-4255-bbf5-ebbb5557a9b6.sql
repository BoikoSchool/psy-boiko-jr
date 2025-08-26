-- Backfill children table from existing psychological_assessments
insert into public.children (child_name, assessment_id, created_by, created_at)
select pa.patient_name, pa.id, pa.created_by, now()
from (
  select distinct on (patient_name)
    id, patient_name, created_by, created_at
  from public.psychological_assessments
  where patient_name is not null and trim(patient_name) <> ''
  order by patient_name, created_at desc
) pa
where not exists (
  select 1 from public.children c where c.assessment_id = pa.id
);

-- Optional: report how many rows now
-- select count(*) from public.children;