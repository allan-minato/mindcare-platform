-- Variedade entre os sites da plataforma, sem expor nada de um profissional a outro.
--
-- 1) site_style_usage: as escolhas de estilo dos OUTROS sites ativos
--    (modelo, paleta, fonte, formato, fundo e formato de cada seção), sem id,
--    nome, slug ou texto. Serve para sugerir combinações pouco usadas.
-- 2) site_text_overlap: quais campos de texto do site estão parecidos demais
--    com o mesmo campo de algum outro site. Devolve só a seção e o campo;
--    nunca o texto, o score ou de quem é o outro site.
--
-- Só o dono do site (ou a equipe) pode chamar. Nenhum dado muda.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- 1) Uso de estilos
-- ---------------------------------------------------------------------------
create or replace function private.site_style_usage(p_site_id uuid)
returns table (template_key text, theme jsonb, layouts jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_professional uuid;
begin
  if not (private.owns_site(p_site_id) or private.has_role('editor')) then
    raise exception 'Você não tem acesso a este site.'
      using errcode = 'insufficient_privilege';
  end if;

  select s.professional_id into v_professional
    from public.sites s
   where s.id = p_site_id;

  return query
  select
    s.template_key,
    jsonb_build_object(
      'palette', s.theme -> 'palette',
      'font_pair', s.theme -> 'font_pair',
      'shape', s.theme -> 'shape',
      'background', s.theme -> 'background'
    ),
    coalesce(
      (
        select jsonb_object_agg(sc.module_key, sc.settings ->> 'layout')
          from public.site_pages p
          join public.site_sections sc on sc.page_id = p.id
         where p.site_id = s.id
           and p.path = '/'
           and sc.settings ->> 'layout' is not null
      ),
      '{}'::jsonb
    )
  from public.sites s
  where s.archived_at is null
    and s.id <> p_site_id
    and s.professional_id <> v_professional;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2) Texto parecido com o de outro site
-- ---------------------------------------------------------------------------
-- Campos comparados: os que costumam sair iguais quando vários sites nascem
-- dos mesmos PDFs. Títulos curtos e genéricos ("Sobre mim") ficam de fora
-- pelo tamanho mínimo. Limite de semelhança (trigramas): 0.55.
create or replace function private.site_text_overlap(p_site_id uuid)
returns table (section_key text, field text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_professional uuid;
begin
  if not (private.owns_site(p_site_id) or private.has_role('editor')) then
    raise exception 'Você não tem acesso a este site.'
      using errcode = 'insufficient_privilege';
  end if;

  select s.professional_id into v_professional
    from public.sites s
   where s.id = p_site_id;

  return query
  with fields as (
    select p.site_id, sc.section_key, sc.module_key, f.field, lower(btrim(f.txt)) as txt
      from public.site_pages p
      join public.site_sections sc on sc.page_id = p.id
      cross join lateral (
        values
          ('headline', sc.content ->> 'headline'),
          ('support', sc.content ->> 'support'),
          ('body', sc.content ->> 'body'),
          ('title', sc.content ->> 'title')
      ) as f(field, txt)
     where p.path = '/'
       and sc.module_key in ('hero', 'about', 'audience')
       and length(btrim(coalesce(f.txt, ''))) >= 30
  ),
  mine as (
    select * from fields where fields.site_id = p_site_id
  ),
  theirs as (
    select fields.*
      from fields
      join public.sites s on s.id = fields.site_id
     where s.archived_at is null
       and s.id <> p_site_id
       and s.professional_id <> v_professional
  )
  select distinct m.section_key, m.field
    from mine m
    join theirs t
      on t.module_key = m.module_key
     and t.field = m.field
   where extensions.similarity(m.txt, t.txt) >= 0.55;
end;
$$;

-- ---------------------------------------------------------------------------
-- Portas públicas (mesmo padrão de set_my_site_template)
-- ---------------------------------------------------------------------------
create or replace function public.site_style_usage(p_site_id uuid)
returns table (template_key text, theme jsonb, layouts jsonb)
language sql
stable
set search_path = ''
as $$
  select * from private.site_style_usage(p_site_id);
$$;

create or replace function public.site_text_overlap(p_site_id uuid)
returns table (section_key text, field text)
language sql
stable
set search_path = ''
as $$
  select * from private.site_text_overlap(p_site_id);
$$;

revoke execute on function
  private.site_style_usage(uuid),
  private.site_text_overlap(uuid),
  public.site_style_usage(uuid),
  public.site_text_overlap(uuid)
from public, anon, authenticated;

grant execute on function
  private.site_style_usage(uuid),
  private.site_text_overlap(uuid),
  public.site_style_usage(uuid),
  public.site_text_overlap(uuid)
to authenticated;
