-- Published videos are public. Drafts and metric errors are curator-only.
-- Creators and videos are inserted by the owner. This migration does not seed channels.

create table public.creators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  platform text not null check (platform = 'youtube'),
  channel_url text not null,
  external_channel_id text unique,
  created_at timestamptz not null default now()
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators (id),
  platform text not null check (platform = 'youtube'),
  external_id text not null check (char_length(external_id) = 11),
  title text not null,
  thumbnail_url text,
  duration_seconds integer,
  status text not null check (status in ('draft', 'published', 'unavailable')),
  unavailable_reason text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (platform, external_id)
);

create index videos_status on public.videos (status);

create table public.video_metrics (
  video_id uuid primary key references public.videos (id) on delete cascade,
  view_count bigint,
  like_count bigint,
  fetched_at timestamptz not null default now(),
  last_error text
);

create index video_metrics_fetched_at on public.video_metrics (fetched_at);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('ingredient', 'cuisine', 'dish')),
  name text not null check (name = lower(name)),
  unique (kind, name)
);

create table public.tag_aliases (
  id uuid primary key default gen_random_uuid(),
  tag_id uuid not null references public.tags (id) on delete cascade,
  alias text not null check (alias = lower(alias)),
  unique (tag_id, alias)
);

create table public.video_tags (
  video_id uuid not null references public.videos (id) on delete cascade,
  tag_id uuid not null references public.tags (id),
  is_display boolean not null default false,
  confirmed boolean not null default false,
  primary key (video_id, tag_id)
);

create index video_tags_tag_id on public.video_tags (tag_id);

create unique index video_tags_one_display
  on public.video_tags (video_id)
  where is_display;

create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create index favorites_video_id on public.favorites (video_id);

alter table public.creators enable row level security;
alter table public.videos enable row level security;
alter table public.video_metrics enable row level security;
alter table public.tags enable row level security;
alter table public.tag_aliases enable row level security;
alter table public.video_tags enable row level security;
alter table public.favorites enable row level security;

grant select on table public.creators to anon, authenticated;
grant insert, update, delete on table public.creators to authenticated;

grant select on table public.videos to anon, authenticated;
grant insert, update, delete on table public.videos to authenticated;

grant select (video_id, view_count, like_count, fetched_at)
  on table public.video_metrics to anon, authenticated;
grant insert, update, delete on table public.video_metrics to authenticated;
revoke select (last_error) on table public.video_metrics from anon, authenticated, public;

grant select on table public.tags to anon, authenticated;
grant insert, update, delete on table public.tags to authenticated;

grant select on table public.tag_aliases to anon, authenticated;
grant insert, update, delete on table public.tag_aliases to authenticated;

grant select on table public.video_tags to anon, authenticated;
grant insert, update, delete on table public.video_tags to authenticated;

grant select, insert, delete on table public.favorites to authenticated;

-- Public totals only. security_invoker is off so the count is not limited
-- to the caller's own favorites, and user ids stay off this view.
create view public.video_save_counts
with (security_invoker = false) as
select f.video_id, count(*)::bigint as save_count
from public.favorites as f
join public.videos as v on v.id = f.video_id
where v.status = 'published'
group by f.video_id;

revoke all on table public.video_save_counts from public, anon, authenticated;
grant select on table public.video_save_counts to anon, authenticated;

create or replace function private.video_tags_display_is_dish()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_display and not exists (
    select 1
    from public.tags
    where id = new.tag_id
      and kind = 'dish'
  ) then
    raise exception 'only a dish tag can be the display dish';
  end if;

  return new;
end;
$$;

revoke all on function private.video_tags_display_is_dish() from public;
grant execute on function private.video_tags_display_is_dish() to authenticated;

create trigger video_tags_display_is_dish
  before insert or update on public.video_tags
  for each row
  execute function private.video_tags_display_is_dish();

create policy creators_public_read
  on public.creators
  for select
  to anon
  using (
    exists (
      select 1
      from public.videos as v
      where v.creator_id = creators.id
        and v.status in ('published', 'unavailable')
    )
  );

create policy creators_member_read
  on public.creators
  for select
  to authenticated
  using (
    (select private.is_curator())
    or exists (
      select 1
      from public.videos as v
      where v.creator_id = creators.id
        and v.status in ('published', 'unavailable')
    )
  );

create policy creators_curator_write
  on public.creators
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy videos_public_read
  on public.videos
  for select
  to anon
  using (status in ('published', 'unavailable'));

create policy videos_member_read
  on public.videos
  for select
  to authenticated
  using (
    status in ('published', 'unavailable')
    or (select private.is_curator())
  );

create policy videos_curator_write
  on public.videos
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy video_metrics_public_read
  on public.video_metrics
  for select
  to anon
  using (
    exists (
      select 1
      from public.videos as v
      where v.id = video_metrics.video_id
        and v.status in ('published', 'unavailable')
    )
  );

create policy video_metrics_member_read
  on public.video_metrics
  for select
  to authenticated
  using (
    (select private.is_curator())
    or exists (
      select 1
      from public.videos as v
      where v.id = video_metrics.video_id
        and v.status in ('published', 'unavailable')
    )
  );

create policy video_metrics_curator_write
  on public.video_metrics
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy tags_public_read
  on public.tags
  for select
  to anon
  using (
    exists (
      select 1
      from public.video_tags as vt
      join public.videos as v on v.id = vt.video_id
      where vt.tag_id = tags.id
        and vt.confirmed
        and v.status in ('published', 'unavailable')
    )
  );

create policy tags_member_read
  on public.tags
  for select
  to authenticated
  using (
    (select private.is_curator())
    or exists (
      select 1
      from public.video_tags as vt
      join public.videos as v on v.id = vt.video_id
      where vt.tag_id = tags.id
        and vt.confirmed
        and v.status in ('published', 'unavailable')
    )
  );

create policy tags_curator_write
  on public.tags
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy tag_aliases_public_read
  on public.tag_aliases
  for select
  to anon
  using (
    exists (
      select 1
      from public.video_tags as vt
      join public.videos as v on v.id = vt.video_id
      where vt.tag_id = tag_aliases.tag_id
        and vt.confirmed
        and v.status in ('published', 'unavailable')
    )
  );

create policy tag_aliases_member_read
  on public.tag_aliases
  for select
  to authenticated
  using (
    (select private.is_curator())
    or exists (
      select 1
      from public.video_tags as vt
      join public.videos as v on v.id = vt.video_id
      where vt.tag_id = tag_aliases.tag_id
        and vt.confirmed
        and v.status in ('published', 'unavailable')
    )
  );

create policy tag_aliases_curator_write
  on public.tag_aliases
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy video_tags_public_read
  on public.video_tags
  for select
  to anon
  using (
    confirmed
    and exists (
      select 1
      from public.videos as v
      where v.id = video_tags.video_id
        and v.status in ('published', 'unavailable')
    )
  );

create policy video_tags_member_read
  on public.video_tags
  for select
  to authenticated
  using (
    (select private.is_curator())
    or (
      confirmed
      and exists (
        select 1
        from public.videos as v
        where v.id = video_tags.video_id
          and v.status in ('published', 'unavailable')
      )
    )
  );

create policy video_tags_curator_write
  on public.video_tags
  for all
  to authenticated
  using ((select private.is_curator()))
  with check ((select private.is_curator()));

create policy favorites_select_own
  on public.favorites
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy favorites_insert_own
  on public.favorites
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy favorites_delete_own
  on public.favorites
  for delete
  to authenticated
  using (user_id = (select auth.uid()));
