-- Pedido de publicação: o profissional avisa que terminou (ou pede que a
-- equipe finalize), a equipe trabalha, e o site vai ao ar.
--
-- Estados:
--   pending            enviado pelo profissional
--   in_progress        a equipe está finalizando
--   awaiting_approval  a equipe mudou algo: o profissional precisa aprovar
--   approved           aprovado pelo profissional, a equipe publica
--   published          publicado (fecha o pedido)
--   cancelled          cancelado (fecha o pedido)
--
-- Leitura: dono do site ou equipe. Escrita: só pelas funções abaixo, que
-- conferem quem pode fazer cada passagem. Nenhuma regra de publicação muda:
-- publicar continua sendo da equipe, por publish_site.

create table public.publication_requests (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  requested_by uuid not null,
  mode text not null check (mode in ('as_is', 'team_finish')),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'awaiting_approval', 'approved', 'published', 'cancelled')),
  note text check (note is null or char_length(note) <= 1000),
  team_note text check (team_note is null or char_length(team_note) <= 1000),
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

comment on table public.publication_requests is
  'Pedidos de publicação feitos pelo profissional. Escrita só pelas funções request/cancel/approve/set_status/mark_published.';

-- Um pedido em aberto por site.
create unique index publication_requests_one_open
  on public.publication_requests (site_id)
  where status in ('pending', 'in_progress', 'awaiting_approval', 'approved');

create index publication_requests_status_created
  on public.publication_requests (status, created_at);

create trigger publication_requests_set_updated_at
  before update on public.publication_requests
  for each row execute function private.set_updated_at();

alter table public.publication_requests enable row level security;

create policy publication_requests_select on public.publication_requests
  for select to authenticated
  using (private.owns_site(site_id) or private.has_role('editor'));

grant select on public.publication_requests to authenticated;

-- ---------------------------------------------------------------------------
-- Profissional: pedir, cancelar e aprovar
-- ---------------------------------------------------------------------------
create or replace function private.request_site_publication(
  p_site_id uuid,
  p_mode text,
  p_note text,
  p_checklist jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not private.owns_site(p_site_id) then
    raise exception 'Você não tem acesso a este site.'
      using errcode = 'insufficient_privilege';
  end if;
  if p_mode not in ('as_is', 'team_finish') then
    raise exception 'Modo de publicação inválido.' using errcode = 'invalid_parameter_value';
  end if;
  if exists (select 1 from public.sites s where s.id = p_site_id and s.archived_at is not null) then
    raise exception 'Este site está arquivado.' using errcode = 'invalid_parameter_value';
  end if;
  if exists (
    select 1 from public.publication_requests r
     where r.site_id = p_site_id
       and r.status in ('pending', 'in_progress', 'awaiting_approval', 'approved')
  ) then
    raise exception 'Já existe um pedido de publicação em andamento.'
      using errcode = 'unique_violation';
  end if;

  insert into public.publication_requests (site_id, requested_by, mode, note, checklist)
  values (
    p_site_id,
    (select auth.uid()),
    p_mode,
    nullif(btrim(coalesce(p_note, '')), ''),
    coalesce(p_checklist, '{}'::jsonb)
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function private.cancel_publication_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_site uuid;
  v_status text;
begin
  select r.site_id, r.status into v_site, v_status
    from public.publication_requests r
   where r.id = p_request_id;
  if v_site is null then
    raise exception 'Pedido não encontrado.' using errcode = 'no_data_found';
  end if;
  -- O profissional cancela enquanto a equipe não começou; a equipe, sempre.
  if not (
    private.has_role('editor')
    or (private.owns_site(v_site) and v_status in ('pending', 'awaiting_approval'))
  ) then
    raise exception 'Você não pode cancelar este pedido agora.'
      using errcode = 'insufficient_privilege';
  end if;
  if v_status not in ('pending', 'in_progress', 'awaiting_approval', 'approved') then
    raise exception 'Este pedido já foi encerrado.' using errcode = 'invalid_parameter_value';
  end if;

  update public.publication_requests
     set status = 'cancelled', resolved_at = now()
   where id = p_request_id;
end;
$$;

create or replace function private.approve_publication_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_site uuid;
  v_status text;
begin
  select r.site_id, r.status into v_site, v_status
    from public.publication_requests r
   where r.id = p_request_id;
  if v_site is null or not private.owns_site(v_site) then
    raise exception 'Você não tem acesso a este pedido.'
      using errcode = 'insufficient_privilege';
  end if;
  if v_status <> 'awaiting_approval' then
    raise exception 'Este pedido não está aguardando a sua aprovação.'
      using errcode = 'invalid_parameter_value';
  end if;

  update public.publication_requests
     set status = 'approved'
   where id = p_request_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Equipe: andamento e conclusão
-- ---------------------------------------------------------------------------
create or replace function private.set_publication_request_status(
  p_request_id uuid,
  p_status text,
  p_team_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if not private.has_role('editor') then
    raise exception 'Só a equipe MindCare altera o andamento do pedido.'
      using errcode = 'insufficient_privilege';
  end if;
  if p_status not in ('in_progress', 'awaiting_approval') then
    raise exception 'Andamento inválido.' using errcode = 'invalid_parameter_value';
  end if;
  select r.status into v_status from public.publication_requests r where r.id = p_request_id;
  if v_status is null then
    raise exception 'Pedido não encontrado.' using errcode = 'no_data_found';
  end if;
  if v_status not in ('pending', 'in_progress', 'awaiting_approval', 'approved') then
    raise exception 'Este pedido já foi encerrado.' using errcode = 'invalid_parameter_value';
  end if;
  if p_status = 'awaiting_approval' and nullif(btrim(coalesce(p_team_note, '')), '') is null then
    raise exception 'Conte ao profissional o que a equipe ajustou.'
      using errcode = 'invalid_parameter_value';
  end if;

  update public.publication_requests
     set status = p_status,
         team_note = case
           when p_status = 'awaiting_approval' then btrim(p_team_note)
           else team_note
         end
   where id = p_request_id;
end;
$$;

-- Chamado depois de publish_site: fecha o pedido em aberto do site.
create or replace function private.mark_publication_request_published(p_site_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.has_role('editor') then
    raise exception 'Só a equipe MindCare publica.'
      using errcode = 'insufficient_privilege';
  end if;
  update public.publication_requests
     set status = 'published', resolved_at = now()
   where site_id = p_site_id
     and status in ('pending', 'in_progress', 'awaiting_approval', 'approved');
end;
$$;

-- ---------------------------------------------------------------------------
-- Portas públicas (mesmo padrão de set_my_site_template)
-- ---------------------------------------------------------------------------
create or replace function public.request_site_publication(
  p_site_id uuid, p_mode text, p_note text, p_checklist jsonb
)
returns uuid language sql set search_path = ''
as $$ select private.request_site_publication(p_site_id, p_mode, p_note, p_checklist); $$;

create or replace function public.cancel_publication_request(p_request_id uuid)
returns void language sql set search_path = ''
as $$ select private.cancel_publication_request(p_request_id); $$;

create or replace function public.approve_publication_request(p_request_id uuid)
returns void language sql set search_path = ''
as $$ select private.approve_publication_request(p_request_id); $$;

create or replace function public.set_publication_request_status(
  p_request_id uuid, p_status text, p_team_note text
)
returns void language sql set search_path = ''
as $$ select private.set_publication_request_status(p_request_id, p_status, p_team_note); $$;

create or replace function public.mark_publication_request_published(p_site_id uuid)
returns void language sql set search_path = ''
as $$ select private.mark_publication_request_published(p_site_id); $$;

revoke execute on function
  private.request_site_publication(uuid, text, text, jsonb),
  private.cancel_publication_request(uuid),
  private.approve_publication_request(uuid),
  private.set_publication_request_status(uuid, text, text),
  private.mark_publication_request_published(uuid),
  public.request_site_publication(uuid, text, text, jsonb),
  public.cancel_publication_request(uuid),
  public.approve_publication_request(uuid),
  public.set_publication_request_status(uuid, text, text),
  public.mark_publication_request_published(uuid)
from public, anon, authenticated;

grant execute on function
  private.request_site_publication(uuid, text, text, jsonb),
  private.cancel_publication_request(uuid),
  private.approve_publication_request(uuid),
  private.set_publication_request_status(uuid, text, text),
  private.mark_publication_request_published(uuid),
  public.request_site_publication(uuid, text, text, jsonb),
  public.cancel_publication_request(uuid),
  public.approve_publication_request(uuid),
  public.set_publication_request_status(uuid, text, text),
  public.mark_publication_request_published(uuid)
to authenticated;
