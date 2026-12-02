-- Aviso de texto parecido com faixa de semelhança: "alta" (0.75 ou mais)
-- ou "media" (0.55 a 0.75). O número exato continua só no banco: com ele,
-- daria para ir ajustando o próprio texto até reconstruir o de outro site.
-- Mesmos campos, mesmo limite e mesma regra de acesso de antes.
-- Muda o formato do retorno, por isso a função é recriada.

drop function if exists public.site_text_overlap(uuid);
drop function if exists private.site_text_overlap(uuid);

create function private.site_text_overlap(p_site_id uuid)
returns table (section_key text, field text, level text)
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
  ),
  scored as (
    select m.section_key, m.field, max(extensions.similarity(m.txt, t.txt)) as score
      from mine m
      join theirs t
        on t.module_key = m.module_key
       and t.field = m.field
     group by m.section_key, m.field
  )
  select scored.section_key,
         scored.field,
         case when scored.score >= 0.75 then 'alta' else 'media' end
    from scored
   where scored.score >= 0.55;
end;
$$;

create function public.site_text_overlap(p_site_id uuid)
returns table (section_key text, field text, level text)
language sql
stable
set search_path = ''
as $$
  select * from private.site_text_overlap(p_site_id);
$$;

revoke execute on function
  private.site_text_overlap(uuid),
  public.site_text_overlap(uuid)
from public, anon, authenticated;

grant execute on function
  private.site_text_overlap(uuid),
  public.site_text_overlap(uuid)
to authenticated;
