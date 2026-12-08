-- Documentos da mentoria também em Word: DOCX (atual) e DOC (97–2003).
-- O texto continua sendo extraído no servidor; o arquivo original fica no bucket.

update storage.buckets
   set allowed_mime_types = array[
     'application/pdf',
     'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
     'application/msword'
   ]
 where id = 'site-ai-documents';

do $$
declare
  v_name text;
begin
  select conname into v_name
    from pg_constraint
   where conrelid = 'public.site_ai_documents'::regclass
     and contype = 'c'
     and pg_get_constraintdef(oid) like '%mime_type%';
  if v_name is not null then
    execute format('alter table public.site_ai_documents drop constraint %I', v_name);
  end if;
end;
$$;

alter table public.site_ai_documents
  add constraint site_ai_documents_mime_type_check
  check (mime_type in (
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ));
