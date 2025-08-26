-- Ensure the bucket exists (idempotent)
insert into storage.buckets (id, name, public)
values ('child-documents', 'child-documents', false)
on conflict (id) do nothing;

-- Policies for child documents visibility and editing
-- Drop existing to avoid duplicates
drop policy if exists "Child docs - select by role" on storage.objects;
drop policy if exists "Child docs - insert by role" on storage.objects;
drop policy if exists "Child docs - update owner or admin" on storage.objects;
drop policy if exists "Child docs - delete owner or admin" on storage.objects;

-- Allow psychologists and admins to list & read files in the bucket
create policy "Child docs - select by role"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'child-documents'
    and (
      public.check_user_role(auth.uid(), 'psychologist')
      or public.check_user_role(auth.uid(), 'admin')
    )
  );

-- Allow psychologists and admins to upload files to the bucket
create policy "Child docs - insert by role"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'child-documents'
    and (
      public.check_user_role(auth.uid(), 'psychologist')
      or public.check_user_role(auth.uid(), 'admin')
    )
  );

-- Allow owners to update their own files, admins can update any
create policy "Child docs - update owner or admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'child-documents'
    and (
      owner = auth.uid()
      or public.check_user_role(auth.uid(), 'admin')
    )
  )
  with check (
    bucket_id = 'child-documents'
    and (
      owner = auth.uid()
      or public.check_user_role(auth.uid(), 'admin')
    )
  );

-- Optional: allow owners or admins to delete
create policy "Child docs - delete owner or admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'child-documents'
    and (
      owner = auth.uid()
      or public.check_user_role(auth.uid(), 'admin')
    )
  );