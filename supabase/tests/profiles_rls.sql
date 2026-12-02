-- Policy checks for profiles. Run this in the Supabase SQL editor.
-- The script inserts two throwaway users, checks the rules, and rolls back.
-- It does not leave accounts behind.

begin;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  email_change_token_current,
  reauthentication_token
) values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111111',
    'authenticated',
    'authenticated',
    'phase3-a@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-4222-8222-222222222222',
    'authenticated',
    'authenticated',
    'phase3-b@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    '',
    ''
  );

do $$
declare
  visible integer;
  seen_role text;
begin
  if (select count(*) from public.profiles) < 2 then
    raise exception 'sign-up trigger did not create both profiles';
  end if;

  perform set_config(
    'request.jwt.claim.sub',
    '22222222-2222-4222-8222-222222222222',
    true
  );
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config(
    'request.jwt.claims',
    '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
    true
  );

  execute 'set local role authenticated';

  select count(*) into visible from public.profiles;
  if visible <> 1 then
    raise exception 'user B saw % profiles, expected 1', visible;
  end if;

  select count(*) into visible
  from public.profiles
  where id = '11111111-1111-4111-8111-111111111111';
  if visible <> 0 then
    raise exception 'user B can read user A';
  end if;

  update public.profiles
  set role = 'curator'
  where id = '22222222-2222-4222-8222-222222222222';

  select role into seen_role
  from public.profiles
  where id = '22222222-2222-4222-8222-222222222222';
  if seen_role is distinct from 'member' then
    raise exception 'user B changed role to %', seen_role;
  end if;

  if private.is_curator() then
    raise exception 'a member was treated as a curator';
  end if;

  begin
    insert into public.profiles (id, display_name, role)
    values ('11111111-1111-4111-8111-111111111111', '', 'member');
    raise exception 'user B inserted a profile for user A';
  exception
    when insufficient_privilege then
      null;
  end;
end $$;

update public.profiles
set role = 'curator'
where id = '22222222-2222-4222-8222-222222222222';

do $$
declare
  visible integer;
begin
  if (
    select role
    from public.profiles
    where id = '22222222-2222-4222-8222-222222222222'
  ) is distinct from 'curator' then
    raise exception 'the owner SQL update did not set curator';
  end if;

  perform set_config(
    'request.jwt.claim.sub',
    '22222222-2222-4222-8222-222222222222',
    true
  );
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config(
    'request.jwt.claims',
    '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
    true
  );

  execute 'set local role authenticated';

  if not private.is_curator() then
    raise exception 'curator check failed for user B';
  end if;

  select count(*) into visible
  from public.profiles
  where id = '11111111-1111-4111-8111-111111111111';
  if visible <> 0 then
    raise exception 'curator B can read user A profile';
  end if;
end $$;

rollback;
