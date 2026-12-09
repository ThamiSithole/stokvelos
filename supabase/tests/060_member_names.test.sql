begin;
select plan(4);

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

-- T-SEC-1c verified co-members can read member full names only.
select set_eq(
  $$select full_name from public.list_member_names('aaaaaaaa-0000-0000-0000-000000000001')$$,
  array['Nomsa Dlamini', 'Sipho Nkosi', 'Thandi Molefe', 'Kabelo Dube'],
  'T-SEC-1c verified co-members can read member full names'
);

select set_eq(
  $$select member_id from public.list_member_names('aaaaaaaa-0000-0000-0000-000000000001')$$,
  $$select id from public.stokvel_members where stokvel_id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  'list_member_names returns member ids'
);

select is(
  pg_get_function_result('public.list_member_names(uuid)'::regprocedure),
  'TABLE(member_id uuid, full_name text)',
  'list_member_names exposes only member id + full name'
);

set local request.jwt.claims = '{"sub":"e0000000-0000-4000-8000-000000000001","role":"authenticated"}';

select throws_like(
  $$select * from public.list_member_names('aaaaaaaa-0000-0000-0000-000000000001')$$,
  'Only members can read member names.',
  'T-SEC-1d outsiders cannot read member names'
);

select * from finish();
rollback;
