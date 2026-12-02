-- Novo modelo de site: Revista (editorial, foto em destaque e artigos na página inicial).
-- Só registra o modelo; nenhum site existente muda.
insert into public.site_templates (key, name, description, version, is_active)
values (
  'revista',
  'Revista',
  'Como uma matéria de revista: abertura em capa com foto em destaque, títulos marcantes, seções com composições diferentes e os artigos do blog na página inicial.',
  1,
  true
)
on conflict (key) do nothing;
