-- Profiles for auth users. Role changes from the app are ignored.
-- The owner sets the first curator in the SQL editor, which bypasses this guard.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'member' check (role in ('member', 'curator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

grant select, insert, update, delete on table public.profiles to authenticated;

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_curator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'curator'
  );
$$;

revoke all on function private.is_curator() from public;
grant execute on function private.is_curator() to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, '', 'member');
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;
grant execute on function private.handle_new_user() to supabase_auth_admin;

create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

create or replace function private.keep_member_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and auth.role() = 'authenticated' then
    new.role := old.role;
  end if;

  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.keep_member_role() from public;
grant execute on function private.keep_member_role() to authenticated;

create trigger profiles_keep_member_role
  before update on public.profiles
  for each row
  execute function private.keep_member_role();

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()) and role = 'member');

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and role = (
      select p.role from public.profiles as p where p.id = (select auth.uid())
    )
  );

create policy profiles_delete_own
  on public.profiles
  for delete
  to authenticated
  using (id = (select auth.uid()));
