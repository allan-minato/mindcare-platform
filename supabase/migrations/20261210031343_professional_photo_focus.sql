-- Foto de perfil: ponto de foco (o que não pode ser cortado), como já existe
-- nas fotos das seções. Os modelos recortam a foto mantendo esse ponto à vista.
-- {"x": 0-100, "y": 0-100} em % da largura e da altura; nulo = centro automático.

alter table public.professionals
  add column if not exists photo_focus jsonb
  check (
    photo_focus is null
    or (
      jsonb_typeof(photo_focus) = 'object'
      and jsonb_typeof(photo_focus -> 'x') = 'number'
      and jsonb_typeof(photo_focus -> 'y') = 'number'
      and (photo_focus ->> 'x')::numeric between 0 and 100
      and (photo_focus ->> 'y')::numeric between 0 and 100
    )
  );

-- O documento do site (prévia e publicação) passa a levar o foco.
-- Só acrescenta um campo; o resto da função é igual à versão atual.
create or replace function private.build_site_document(p_site_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'schema_version', 1,
    'site', jsonb_build_object(
      'slug', s.slug,
      'template', jsonb_build_object('key', t.key, 'version', t.version),
      'theme', s.theme,
      'seo', s.seo
    ),
    'professional', jsonb_build_object(
      'full_name', p.full_name,
      'professional_name', coalesce(p.professional_name, p.full_name),
      'council', p.council,
      'registration_number', p.registration_number,
      'specialty_registration', p.specialty_registration,
      'specialty', p.specialty,
      'bio', p.bio,
      'education', p.education,
      'phone', p.phone,
      'whatsapp', p.whatsapp,
      'email', p.email,
      'photo_url', p.photo_url,
      'photo_focus', p.photo_focus,
      'social_links', p.social_links,
      'office_address', p.office_address,
      'attendance_modes', to_jsonb(p.attendance_modes)
    ),
    'pages', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'path', pg.path,
          'title', pg.title,
          'seo', pg.seo,
          'sections', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'key', sc.section_key,
                'module', sc.module_key,
                'content', sc.content,
                'settings', sc.settings
              )
              order by sc.position, sc.created_at, sc.id
            )
            from public.site_sections sc
            where sc.page_id = pg.id
              and sc.is_visible
          ), '[]'::jsonb)
        )
        order by pg.path
      )
      from public.site_pages pg
      where pg.site_id = s.id
        and pg.is_visible
    ), '[]'::jsonb),
    'blog', jsonb_build_object(
      'enabled', exists (
        select 1
        from public.site_posts bp
        where bp.site_id = s.id
          and bp.status = 'published'
      ),
      'title', coalesce(
        nullif(btrim(s.seo #>> '{blog,title}'), ''),
        'Blog'
      ),
      'intro', coalesce(
        nullif(btrim(s.seo #>> '{blog,intro}'), ''),
        ''
      ),
      'posts', coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'slug', bp.slug,
            'title', bp.title,
            'excerpt', bp.excerpt,
            'body_markdown', bp.body_markdown,
            'cover_image_url', bp.cover_image_url,
            'published_at', bp.published_at,
            'updated_at', bp.updated_at,
            'seo', bp.seo
          )
          order by bp.position, bp.published_at desc nulls last, bp.created_at desc, bp.id
        )
        from public.site_posts bp
        where bp.site_id = s.id
          and bp.status = 'published'
      ), '[]'::jsonb)
    )
  )
  from public.sites s
  join public.professionals p on p.id = s.professional_id
  join public.site_templates t on t.key = s.template_key
  where s.id = p_site_id;
$$;
