-- Novo modelo de site: Assinatura (a marca do profissional em destaque).
-- Só registra o modelo; nenhum site existente muda.
insert into public.site_templates (key, name, description, version, is_active)
values (
  'assinatura',
  'Assinatura',
  'A marca no centro: logo em destaque no menu, na abertura, nos divisores e no rodapé, com as cores da identidade do profissional.',
  1,
  true
)
on conflict (key) do nothing;
