insert into public.user_roles (user_id, role) values ('da24eed2-3aaa-4bc2-9a75-f6e767b2411e','admin') on conflict do nothing;

alter table public.drivers add column if not exists user_id uuid unique;

create policy "Driver views own record" on public.drivers for select to authenticated using (user_id = auth.uid());
create policy "Driver views assigned shipments" on public.shipments for select to authenticated
  using (exists (select 1 from public.drivers d where d.id = shipments.driver_id and d.user_id = auth.uid() and d.active));
create policy "Driver views assigned events" on public.shipment_events for select to authenticated
  using (exists (select 1 from public.shipments s join public.drivers d on d.id = s.driver_id where s.id = shipment_events.shipment_id and d.user_id = auth.uid()));

create or replace function public.driver_update_status(_shipment_id uuid, _status shipment_status, _location text, _note text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if _status not in ('collected','in_transit','arrived_hub','out_for_delivery','delivered','returned') then raise exception 'invalid status'; end if;
  if length(coalesce(_location,'')) > 200 or length(coalesce(_note,'')) > 500 then raise exception 'too long'; end if;
  if not exists (select 1 from shipments s join drivers d on d.id = s.driver_id
                 where s.id = _shipment_id and d.user_id = auth.uid() and d.active) then raise exception 'not allowed'; end if;
  update shipments set status = _status where id = _shipment_id;
  insert into shipment_events (shipment_id, status, location, description)
    values (_shipment_id, _status, nullif(_location,''), coalesce(nullif(_note,''), 'Atualizado pelo motorista'));
  return true;
end $$;
revoke execute on function public.driver_update_status(uuid, shipment_status, text, text) from public, anon;
grant execute on function public.driver_update_status(uuid, shipment_status, text, text) to authenticated;

create or replace function public.admin_link_driver(_driver_id uuid, _email text)
returns boolean language plpgsql security definer set search_path = public as $$
declare _uid uuid;
begin
  if not has_role(auth.uid(), 'admin') then raise exception 'not allowed'; end if;
  select id into _uid from auth.users where lower(email) = lower(trim(_email));
  if _uid is null then return false; end if;
  update drivers set user_id = _uid where id = _driver_id;
  return true;
end $$;
revoke execute on function public.admin_link_driver(uuid, text) from public, anon;
grant execute on function public.admin_link_driver(uuid, text) to authenticated;