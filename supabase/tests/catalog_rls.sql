-- Policy checks for the catalog. Run this in the Supabase SQL editor after 0002.
-- The script inserts throwaway rows, checks the rules, and rolls back.

begin;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, reauthentication_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '44444444-4444-4444-8444-444444444444',
  'authenticated', 'authenticated', 'phase4-curator@example.com', '', now(),
  '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
  '', '', '', '', '', ''
);

insert into public.creators (id, name, platform, channel_url, external_channel_id)
values (
  '88888888-8888-4888-8888-888888888888',
  'Policy kitchen',
  'youtube',
  'https://www.youtube.com/@policykitchen',
  'UCpolicytest'
);

insert into public.videos (
  id, creator_id, platform, external_id, title, status, published_at
) values
  (
    '66666666-6666-4666-8666-666666666666',
    '88888888-8888-4888-8888-888888888888',
    'youtube', 'abcdefghijk', 'Published fixture', 'published', now()
  ),
  (
    '77777777-7777-4777-8777-777777777777',
    '88888888-8888-4888-8888-888888888888',
    'youtube', 'bbcdefghijk', 'Draft fixture', 'draft', null
  );

insert into public.video_metrics (video_id, view_count, like_count, fetched_at, last_error)
values (
  '66666666-6666-4666-8666-666666666666',
  10, 2, now(), 'hidden from members'
);

update public.profiles
set role = 'curator'
where id = '44444444-4444-4444-8444-444444444444';

do $$
declare
  visible integer;
begin
  execute 'set local role anon';

  select count(*) into visible from public.videos;
  if visible <> 1 then
    raise exception 'anon saw % videos, expected the published one', visible;
  end if;

  select count(*) into visible
  from public.videos
  where id = '77777777-7777-4777-8777-777777777777';
  if visible <> 0 then
    raise exception 'anon can read a draft';
  end if;

  begin
    perform last_error from public.video_metrics;
    raise exception 'anon read last_error';
  exception
    when insufficient_privilege then
      null;
  end;
end $$;

do $$
declare
  visible integer;
begin
  perform set_config('request.jwt.claim.sub', '44444444-4444-4444-8444-444444444444', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config(
    'request.jwt.claims',
    '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}',
    true
  );
  execute 'set local role authenticated';

  if not private.is_curator() then
    raise exception 'curator check failed';
  end if;

  select count(*) into visible
  from public.videos
  where id = '77777777-7777-4777-8777-777777777777';
  if visible <> 1 then
    raise exception 'curator could not read the draft';
  end if;
end $$;

rollback;
