drop function if exists public.admin_link_driver(uuid, text);
create or replace function public.admin_link_driver(_driver_id uuid, _email text)
returns text language plpgsql security definer set search_path = public as $$
declare _uid uuid; _other uuid;
begin
  if auth.uid() is null or not has_role(auth.uid(), 'admin') then return 'forbidden'; end if;
  if _email is null or length(trim(_email)) < 5 or length(_email) > 255 then return 'invalid_email'; end if;
  if not exists (select 1 from drivers where id = _driver_id) then return 'driver_not_found'; end if;
  select id into _uid from auth.users where lower(email) = lower(trim(_email)) and email_confirmed_at is not null;
  if _uid is null then return 'account_not_found'; end if;
  select id into _other from drivers where user_id = _uid and id <> _driver_id;
  if _other is not null then return 'already_linked'; end if;
  update drivers set user_id = _uid where id = _driver_id;
  return 'ok';
end $$;
revoke execute on function public.admin_link_driver(uuid, text) from public, anon;
grant execute on function public.admin_link_driver(uuid, text) to authenticated;

create or replace function public.admin_unlink_driver(_driver_id uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not has_role(auth.uid(), 'admin') then return 'forbidden'; end if;
  update drivers set user_id = null where id = _driver_id;
  return 'ok';
end $$;
revoke execute on function public.admin_unlink_driver(uuid) from public, anon;
grant execute on function public.admin_unlink_driver(uuid) to authenticated;