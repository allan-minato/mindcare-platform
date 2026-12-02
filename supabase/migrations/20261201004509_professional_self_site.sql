-- Onboarding do profissional: ele mesmo inicia o próprio site (primeiro acesso)
-- e escolhe o template enquanto o site nunca foi publicado.
--
-- Regras que continuam iguais:
--   * Criar site direto na tabela continua só para admin (sites_insert_admin).
--   * Trocar profissional, slug, template ou arquivamento por UPDATE continua
--     só para admin (gatilho guard_site_admin_fields).
-- Estas duas funções abrem só o necessário, com as próprias verificações.

-- ---------------------------------------------------------------------------
-- create_my_site: cria o primeiro site do profissional logado.
-- Idempotente: se ele já tem um site ativo, devolve esse site.
-- ---------------------------------------------------------------------------
create or replace function private.create_my_site(p_template_key text default 'acolhedor')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_professional_id uuid;
  v_name text;
  v_base text;
  v_slug text;
  v_suffix integer := 1;
  v_site_id uuid;
  v_page_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Faça login para criar o seu site.'
      using errcode = 'insufficient_privilege';
  end if;

  select pu.professional_id
    into v_professional_id
    from public.professional_users pu
   where pu.auth_user_id = (select auth.uid())
     and pu.is_active
   limit 1;

  if v_professional_id is null then
    raise exception 'Somente profissionais com acesso ativo podem criar o próprio site.'
      using errcode = 'insufficient_privilege';
  end if;

  -- Uma chamada por vez para o mesmo profissional (evita dois sites).
  perform pg_advisory_xact_lock(hashtext('create_my_site:' || v_professional_id::text));

  select s.id
    into v_site_id
    from public.sites s
   where s.professional_id = v_professional_id
     and s.archived_at is null
   order by s.created_at
   limit 1;

  if v_site_id is not null then
    return v_site_id;
  end if;

  select coalesce(nullif(btrim(p.professional_name), ''), p.full_name)
    into v_name
    from public.professionals p
   where p.id = v_professional_id;

  -- Endereço a partir do nome: minúsculas, sem acento, só letras, números e hífens.
  v_base := lower(coalesce(v_name, ''));
  v_base := translate(
    v_base,
    'áàâãäåéèêëíìîïóòôõöúùûüçñ',
    'aaaaaaeeeeiiiiooooouuuucn'
  );
  v_base := regexp_replace(v_base, '[^a-z0-9]+', '-', 'g');
  v_base := btrim(v_base, '-');
  v_base := left(v_base, 50);
  v_base := btrim(v_base, '-');
  if v_base = '' or v_base in ('www', 'app', 'admin', 'api', 'preview') then
    v_base := 'site';
  end if;

  v_slug := v_base;
  while exists (select 1 from public.sites s where s.slug = v_slug) loop
    v_suffix := v_suffix + 1;
    v_slug := v_base || '-' || v_suffix;
    if v_suffix > 500 then
      raise exception 'Não foi possível gerar um endereço livre para o site.';
    end if;
  end loop;

  insert into public.sites (professional_id, name, slug, template_key, theme, seo)
  values (
    v_professional_id,
    coalesce(nullif(btrim(v_name), ''), 'Meu site'),
    v_slug,
    coalesce(nullif(btrim(p_template_key), ''), 'acolhedor'),
    '{}'::jsonb,
    '{}'::jsonb
  )
  returning id into v_site_id;

  insert into public.site_pages (site_id, path, title, seo, is_visible)
  values (v_site_id, '/', 'Início', '{}'::jsonb, true)
  returning id into v_page_id;

  -- Mesmas seções do "Criar site" do admin (sharedSectionBlueprint no app).
  insert into public.site_sections
    (page_id, module_key, section_key, position, content, settings, is_visible)
  values
    (v_page_id, 'hero',         'inicio',         0,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'recognition',  'reconhecimento', 1,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'about',        'sobre',          2,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'approach',     'abordagem',      3,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'services',     'servicos',       4,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'specialties',  'especialidades', 5,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'how_it_works', 'como-funciona',  6,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'location',     'localizacao',    7,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'audience',     'para-quem',      8,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'contact',      'contato',        9,  '{}'::jsonb, '{}'::jsonb, true),
    (v_page_id, 'education',    'formacao',       10, '{}'::jsonb, '{}'::jsonb, false),
    (v_page_id, 'faq',          'faq',            11, '{}'::jsonb, '{}'::jsonb, true);

  return v_site_id;
end;
$$;

comment on function private.create_my_site(text) is
  'Primeiro acesso: o profissional logado cria o próprio site (um só; devolve o existente se já houver).';

-- ---------------------------------------------------------------------------
-- set_my_site_template: o dono escolhe o template enquanto o site nunca foi
-- publicado. Depois da primeira publicação, só a equipe troca (como hoje).
-- ---------------------------------------------------------------------------
create or replace function private.set_my_site_template(p_site_id uuid, p_template_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.owns_site(p_site_id) then
    raise exception 'Você não tem acesso a este site.'
      using errcode = 'insufficient_privilege';
  end if;

  if exists (select 1 from public.site_publications pub where pub.site_id = p_site_id)
     or exists (
       select 1 from public.sites s
        where s.id = p_site_id
          and (s.live_publication_id is not null or s.archived_at is not null)
     )
  then
    raise exception 'O template só pode ser trocado pela equipe depois que o site foi publicado.'
      using errcode = 'insufficient_privilege';
  end if;

  -- O gatilho ensure_active_template valida se o template existe e está ativo.
  update public.sites
     set template_key = p_template_key
   where id = p_site_id;
end;
$$;

comment on function private.set_my_site_template(uuid, text) is
  'Primeiro acesso: o dono escolhe o template do site enquanto ele nunca foi publicado.';

-- ---------------------------------------------------------------------------
-- Portas públicas (mesmo padrão de publish_site / preview_site).
-- ---------------------------------------------------------------------------
create or replace function public.create_my_site(p_template_key text default 'acolhedor')
returns uuid
language sql
set search_path = ''
as $$
  select private.create_my_site(p_template_key);
$$;

create or replace function public.set_my_site_template(p_site_id uuid, p_template_key text)
returns void
language sql
set search_path = ''
as $$
  select private.set_my_site_template(p_site_id, p_template_key);
$$;

revoke execute on function
  private.create_my_site(text),
  private.set_my_site_template(uuid, text),
  public.create_my_site(text),
  public.set_my_site_template(uuid, text)
from public, anon, authenticated;

grant execute on function
  private.create_my_site(text),
  private.set_my_site_template(uuid, text),
  public.create_my_site(text),
  public.set_my_site_template(uuid, text)
to authenticated;
