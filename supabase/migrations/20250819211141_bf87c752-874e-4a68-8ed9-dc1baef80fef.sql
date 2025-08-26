-- Create children table with 1:1 link to psychological_assessments
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  child_name text not null,
  assessment_id uuid not null unique references public.psychological_assessments(id) on delete cascade,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.children enable row level security;

-- Policies
create policy if not exists "Психологи та адміни можуть переглядати всіх дітей"
  on public.children for select
  using (check_user_role(auth.uid(), 'psychologist'::app_role) or check_user_role(auth.uid(), 'admin'::app_role));

create policy if not exists "Психологи та адміни можуть створювати дітей"
  on public.children for insert
  with check ((auth.uid() = created_by) and (check_user_role(auth.uid(), 'psychologist'::app_role) or check_user_role(auth.uid(), 'admin'::app_role)));

create policy if not exists "Психологи можуть оновлювати своїх дітей або адмін"
  on public.children for update
  using ((auth.uid() = created_by) or check_user_role(auth.uid(), 'admin'::app_role));

create policy if not exists "Адміни можуть видаляти дітей"
  on public.children for delete
  using (check_user_role(auth.uid(), 'admin'::app_role));

-- Timestamp trigger
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_children_updated_at
before update on public.children
for each row
execute function public.update_updated_at_column();

-- Helpful index
create index if not exists idx_children_created_by on public.children(created_by);
create index if not exists idx_children_child_name on public.children(child_name);
