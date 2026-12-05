-- LexCitr: PDFs, highlights and comments. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run more than once.

-- 1. Allow highlight records (and the footnote labels, if that earlier step was skipped).
alter table public.records drop constraint if exists records_kind_check;
alter table public.records add constraint records_kind_check
  check (kind in ('style','type','citation','library','pinpoint','document','highlight'));

-- 2. A private storage bucket for your PDFs (50 MB per file, PDFs only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sources', 'sources', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

-- 3. Each account can only read and change the files in its own folder.
drop policy if exists "lexcitr sources read" on storage.objects;
drop policy if exists "lexcitr sources add" on storage.objects;
drop policy if exists "lexcitr sources change" on storage.objects;
drop policy if exists "lexcitr sources delete" on storage.objects;
create policy "lexcitr sources read" on storage.objects for select to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lexcitr sources add" on storage.objects for insert to authenticated
  with check (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lexcitr sources change" on storage.objects for update to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lexcitr sources delete" on storage.objects for delete to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
