-- Onboarding obrigatório do portal do profissional.
-- completed_at: fluxo terminou (pedido de publicação enviado).
-- progress: passos "soft" marcados pelos CTAs Continuar.

alter table public.professionals
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists onboarding_progress jsonb not null default '{}'::jsonb;

comment on column public.professionals.onboarding_completed_at is
  'Quando o profissional concluiu o onboarding obrigatório (pedido de publicação). Null = preso ao fluxo.';

comment on column public.professionals.onboarding_progress is
  'Flags de passos soft do onboarding: model, texts, visual, seo, etc.';

-- Quem já publicou ou já pediu publicação não precisa refazer o fluxo.
update public.professionals p
set onboarding_completed_at = coalesce(p.onboarding_completed_at, now()),
    onboarding_progress = coalesce(p.onboarding_progress, '{}'::jsonb) || jsonb_build_object(
      'model', true,
      'texts', true,
      'visual', true,
      'seo', true,
      'publish', true
    )
where p.onboarding_completed_at is null
  and (
    exists (
      select 1
        from public.sites s
       where s.professional_id = p.id
         and s.live_publication_id is not null
    )
    or exists (
      select 1
        from public.sites s
        join public.publication_requests r on r.site_id = s.id
       where s.professional_id = p.id
    )
  );
