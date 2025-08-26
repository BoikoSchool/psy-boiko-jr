-- Create public bucket for drawings
insert into storage.buckets (id, name, public)
values ('drawings', 'drawings', true)
on conflict (id) do nothing;

-- Public read access for drawings
create policy "Public read drawings"
on storage.objects
for select
using (bucket_id = 'drawings');

-- Users can upload their own drawings into a folder named with their user id
create policy "Users can upload drawings"
on storage.objects
for insert
with check (
  bucket_id = 'drawings' and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own drawings
create policy "Users can update own drawings"
on storage.objects
for update
using (
  bucket_id = 'drawings' and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own drawings
create policy "Users can delete own drawings"
on storage.objects
for delete
using (
  bucket_id = 'drawings' and auth.uid()::text = (storage.foldername(name))[1]
);