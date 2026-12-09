-- Expose only member id + full_name to verified co-members. Profile RLS otherwise
-- hides profiles(full_name) for members other than the caller; don't broaden it.

create or replace function public.list_member_names(p_stokvel_id uuid)
returns table(member_id uuid, full_name text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_member(p_stokvel_id) then
    raise exception 'Only members can read member names.';
  end if;

  return query
  select m.id as member_id, p.full_name
  from public.stokvel_members m
  join public.profiles p on p.id = m.user_id
  where m.stokvel_id = p_stokvel_id
  order by m.joined_at, m.id;
end;
$$;

revoke all on function public.list_member_names(uuid) from public, anon;
grant execute on function public.list_member_names(uuid) to authenticated;
