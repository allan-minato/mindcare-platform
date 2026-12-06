-- O profissional só conclui o próprio onboarding depois de enviar um pedido
-- de publicação. Antes, ele podia marcar onboarding_completed_at sozinho e
-- liberar o portal sem passar pelo passo a passo. Admin continua livre
-- (ex.: botão "Liberar portal").

create or replace function private.guard_professional_owner_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.has_role('admin') then
    return new;
  end if;

  if private.owns_professional(old.id) then
    if new.status is distinct from old.status
       or new.internal_notes is distinct from old.internal_notes
    then
      raise exception 'Profissional não pode alterar status ou notas internas'
        using errcode = 'insufficient_privilege';
    end if;

    if new.onboarding_completed_at is distinct from old.onboarding_completed_at then
      -- Uma vez concluído, não volta atrás nem muda a data.
      if old.onboarding_completed_at is not null
         or new.onboarding_completed_at is null
      then
        raise exception 'Profissional não pode alterar a conclusão do onboarding'
          using errcode = 'insufficient_privilege';
      end if;

      if not exists (
        select 1
          from public.publication_requests r
          join public.sites s on s.id = r.site_id
         where s.professional_id = old.id
      ) then
        raise exception 'Envie o site para publicação antes de concluir o onboarding'
          using errcode = 'insufficient_privilege';
      end if;
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function private.guard_professional_owner_fields() from public, anon, authenticated;
