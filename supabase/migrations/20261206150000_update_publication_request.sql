-- O profissional pode ajustar o próprio pedido (modo e recado) enquanto a
-- equipe ainda não começou (status 'pending'). Escrita continua só por função.

create or replace function private.update_publication_request(
  p_request_id uuid,
  p_mode text,
  p_note text
)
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
    raise exception 'Você não tem acesso a este pedido.' using errcode = 'insufficient_privilege';
  end if;
  if v_status <> 'pending' then
    raise exception 'A equipe já começou a finalizar este pedido.' using errcode = 'invalid_parameter_value';
  end if;
  if p_mode not in ('as_is', 'team_finish') then
    raise exception 'Modo inválido.' using errcode = 'invalid_parameter_value';
  end if;

  update public.publication_requests
     set mode = p_mode,
         note = nullif(left(btrim(coalesce(p_note, '')), 1000), '')
   where id = p_request_id;
end;
$$;

create or replace function public.update_publication_request(p_request_id uuid, p_mode text, p_note text)
returns void
language sql
set search_path = ''
as $$ select private.update_publication_request(p_request_id, p_mode, p_note); $$;

revoke execute on function
  private.update_publication_request(uuid, text, text),
  public.update_publication_request(uuid, text, text)
from public, anon, authenticated;

grant execute on function
  private.update_publication_request(uuid, text, text),
  public.update_publication_request(uuid, text, text)
to authenticated;
