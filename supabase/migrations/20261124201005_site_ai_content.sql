-- Documentos estratégicos e geração de conteúdo por IA (camada auxiliar).
-- O rascunho oficial continua em site_sections / professionals / sites.seo.

create type public.ai_document_type as enum (
  'brand_dossier',
  'professional_identity',
  'ideal_patient'
);

create type public.ai_document_status as enum (
  'uploaded',
  'extracted',
  'extraction_failed',
  'superseded'
);

create type public.ai_generation_action as enum (
  'generate',
  'regenerate',
  'improve'
);

create type public.ai_generation_status as enum (
  'queued',
  'processing',
  'completed',
  'completed_with_gaps',
  'failed'
);

create table public.site_ai_documents (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  document_type public.ai_document_type not null,
  status public.ai_document_status not null default 'uploaded',
  storage_path text not null check (char_length(storage_path) between 1 and 500),
  original_filename text check (char_length(btrim(original_filename)) between 1 and 260),
  mime_type text not null default 'application/pdf'
    check (mime_type = 'application/pdf'),
  byte_size integer not null check (byte_size > 0 and byte_size <= 10485760),
  checksum_sha256 text check (
    checksum_sha256 is null
    or checksum_sha256 ~ '^[a-f0-9]{64}$'
  ),
  extracted_text text,
  extracted_char_count integer check (
    extracted_char_count is null
    or extracted_char_count >= 0
  ),
  extraction_truncated boolean not null default false,
  extraction_error text check (
    extraction_error is null
    or char_length(extraction_error) <= 2000
  ),
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.site_ai_documents is
  'PDFs estratégicos por site (marca, identidade, paciente ideal). Bucket privado.';

create unique index site_ai_documents_one_active_per_type
  on public.site_ai_documents (site_id, document_type)
  where status <> 'superseded';

create index site_ai_documents_site_id_idx
  on public.site_ai_documents (site_id);

create trigger site_ai_documents_set_updated_at
before update on public.site_ai_documents
for each row execute function private.set_updated_at();

create table public.content_generation_runs (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  action public.ai_generation_action not null,
  status public.ai_generation_status not null default 'queued',
  scope jsonb not null default '{"level":"site"}'::jsonb
    check (jsonb_typeof(scope) = 'object'),
  idempotency_key text not null check (char_length(btrim(idempotency_key)) between 8 and 120),
  document_ids uuid[] not null default '{}',
  input_snapshot jsonb not null default '{}'::jsonb
    check (jsonb_typeof(input_snapshot) = 'object'),
  canonical_package jsonb
    check (canonical_package is null or jsonb_typeof(canonical_package) = 'object'),
  field_decisions jsonb not null default '{}'::jsonb
    check (jsonb_typeof(field_decisions) = 'object'),
  missing_fields text[] not null default '{}',
  model text check (model is null or char_length(model) <= 120),
  error jsonb
    check (error is null or jsonb_typeof(error) = 'object'),
  created_by uuid references auth.users (id) on delete set null,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_generation_runs_site_id_idempotency_key unique (site_id, idempotency_key)
);

comment on table public.content_generation_runs is
  'Histórico imutável de sugestões da IA. Apply explícito grava no rascunho do site.';

create index content_generation_runs_site_id_created_at_idx
  on public.content_generation_runs (site_id, created_at desc);

create unique index content_generation_runs_one_processing_per_site
  on public.content_generation_runs (site_id)
  where status in ('queued', 'processing');

create trigger content_generation_runs_set_updated_at
before update on public.content_generation_runs
for each row execute function private.set_updated_at();

-- Bucket privado (sem leitura pública).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-ai-documents',
  'site-ai-documents',
  false,
  10485760,
  array['application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- RLS: tabelas
alter table public.site_ai_documents enable row level security;
alter table public.content_generation_runs enable row level security;

revoke all on table public.site_ai_documents from anon, authenticated;
revoke all on table public.content_generation_runs from anon, authenticated;

grant select, insert, update, delete on table public.site_ai_documents to authenticated;
grant select, insert, update, delete on table public.content_generation_runs to authenticated;

-- site_ai_documents policies
create policy site_ai_documents_select_staff
on public.site_ai_documents for select to authenticated
using ((select private.has_role('editor')));

create policy site_ai_documents_insert_staff
on public.site_ai_documents for insert to authenticated
with check ((select private.has_role('editor')));

create policy site_ai_documents_update_staff
on public.site_ai_documents for update to authenticated
using ((select private.has_role('editor')))
with check ((select private.has_role('editor')));

create policy site_ai_documents_delete_staff
on public.site_ai_documents for delete to authenticated
using ((select private.has_role('editor')));

create policy site_ai_documents_select_owner
on public.site_ai_documents for select to authenticated
using ((select private.owns_site(site_id)));

create policy site_ai_documents_insert_owner
on public.site_ai_documents for insert to authenticated
with check ((select private.owns_site(site_id)));

create policy site_ai_documents_update_owner
on public.site_ai_documents for update to authenticated
using ((select private.owns_site(site_id)))
with check ((select private.owns_site(site_id)));

create policy site_ai_documents_delete_owner
on public.site_ai_documents for delete to authenticated
using ((select private.owns_site(site_id)));

-- content_generation_runs policies
create policy content_generation_runs_select_staff
on public.content_generation_runs for select to authenticated
using ((select private.has_role('editor')));

create policy content_generation_runs_insert_staff
on public.content_generation_runs for insert to authenticated
with check ((select private.has_role('editor')));

create policy content_generation_runs_update_staff
on public.content_generation_runs for update to authenticated
using ((select private.has_role('editor')))
with check ((select private.has_role('editor')));

create policy content_generation_runs_delete_staff
on public.content_generation_runs for delete to authenticated
using ((select private.has_role('super_admin')));

create policy content_generation_runs_select_owner
on public.content_generation_runs for select to authenticated
using ((select private.owns_site(site_id)));

create policy content_generation_runs_insert_owner
on public.content_generation_runs for insert to authenticated
with check ((select private.owns_site(site_id)));

create policy content_generation_runs_update_owner
on public.content_generation_runs for update to authenticated
using ((select private.owns_site(site_id)))
with check ((select private.owns_site(site_id)));

-- Storage policies: path sites/{site_id}/...
create policy site_ai_documents_storage_select_staff
on storage.objects for select to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (select private.has_role('editor'))
);

create policy site_ai_documents_storage_insert_staff
on storage.objects for insert to authenticated
with check (
  bucket_id = 'site-ai-documents'
  and (select private.has_role('editor'))
);

create policy site_ai_documents_storage_update_staff
on storage.objects for update to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (select private.has_role('editor'))
)
with check (
  bucket_id = 'site-ai-documents'
  and (select private.has_role('editor'))
);

create policy site_ai_documents_storage_delete_staff
on storage.objects for delete to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (select private.has_role('editor'))
);

create policy site_ai_documents_storage_select_owner
on storage.objects for select to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (storage.foldername(name))[1] = 'sites'
  and private.owns_site(((storage.foldername(name))[2])::uuid)
);

create policy site_ai_documents_storage_insert_owner
on storage.objects for insert to authenticated
with check (
  bucket_id = 'site-ai-documents'
  and (storage.foldername(name))[1] = 'sites'
  and private.owns_site(((storage.foldername(name))[2])::uuid)
);

create policy site_ai_documents_storage_update_owner
on storage.objects for update to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (storage.foldername(name))[1] = 'sites'
  and private.owns_site(((storage.foldername(name))[2])::uuid)
)
with check (
  bucket_id = 'site-ai-documents'
  and (storage.foldername(name))[1] = 'sites'
  and private.owns_site(((storage.foldername(name))[2])::uuid)
);

create policy site_ai_documents_storage_delete_owner
on storage.objects for delete to authenticated
using (
  bucket_id = 'site-ai-documents'
  and (storage.foldername(name))[1] = 'sites'
  and private.owns_site(((storage.foldername(name))[2])::uuid)
);
