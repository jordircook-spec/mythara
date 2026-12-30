-- Starmend: a copy of a hero, kept online under a code that only the player has.
-- Paste after hiscores.sql and clans.sql. It can be run again at any time: nothing is lost.
--
-- What is kept is already locked by the game with the player's code, so nobody can read it here, not even the owner of this database.
-- The code itself never comes here. The game sends a long fingerprint worked out from it, and only a fingerprint of that is stored.

create table if not exists public.hs_backups (
  id bytea primary key,
  ver int not null default 1,          -- goes up by one with every copy, so two devices cannot write over each other
  data text not null,
  made timestamptz not null default now(),
  at timestamptz not null default now()
);
create index if not exists hs_backups_made on public.hs_backups (made);
alter table public.hs_backups enable row level security;
revoke all on public.hs_backups from public, anon, authenticated;

create or replace function public.hs_vault(find text) returns bytea language sql immutable set search_path = '' as $$
  select case when find ~ '^[0-9a-f]{64}$' then pg_catalog.sha256(pg_catalog.convert_to('vault:' || find, 'UTF8')) end
$$;

-- puts a copy away. `seen` is the copy this device last knew about: 0 for a new code
create or replace function public.keep_backup(find text, seen int, sent text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  k bytea := public.hs_vault(find);
  b public.hs_backups%rowtype;
begin
  if k is null or seen is null or sent is null or sent !~ '^[1-9][A-Za-z0-9+/=]+$' then return '{"ok":false,"why":"unreadable"}'; end if;
  if pg_catalog.length(sent) > 160000 then return '{"ok":false,"why":"too big"}'; end if;
  select * into b from public.hs_backups x where x.id = k for update;
  if not found then
    if seen <> 0 then return '{"ok":false,"why":"gone"}'; end if;
    -- a flood of new ones, or a database that is getting full, must not take the Hi Scores down with it
    if (select pg_catalog.count(*) from public.hs_backups x where x.made > pg_catalog.now() - interval '1 hour') >= 300
      or pg_catalog.pg_total_relation_size('public.hs_backups') > 300 * 1024 * 1024 then return '{"ok":false,"why":"full"}'; end if;
    insert into public.hs_backups (id, data) values (k, sent) on conflict (id) do nothing;
    if not found then return '{"ok":false,"why":"newer"}'; end if;
    return pg_catalog.jsonb_build_object('ok', true, 'ver', 1);
  end if;
  if b.ver <> seen then return pg_catalog.jsonb_build_object('ok', false, 'why', 'newer', 'ver', b.ver); end if;
  if b.at > pg_catalog.now() - interval '10 seconds' then return '{"ok":false,"why":"wait"}'; end if;
  update public.hs_backups x set data = sent, ver = x.ver + 1, at = pg_catalog.now() where x.id = k;
  return pg_catalog.jsonb_build_object('ok', true, 'ver', b.ver + 1);
end $$;

-- brings a copy back. Somebody who already has this one is only told that it has not changed
create or replace function public.read_backup(find text, seen int default 0) returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('ver', b.ver, 'at', pg_catalog.floor(pg_catalog.date_part('epoch', b.at) * 1000)) || case when b.ver is distinct from seen then pg_catalog.jsonb_build_object('data', b.data) else '{}' end
  from public.hs_backups b where b.id = public.hs_vault(find)
$$;

-- takes a copy away for good
create or replace function public.drop_backup(find text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.hs_backups b where b.id = public.hs_vault(find);
  return '{"ok":true}';
end $$;

revoke all on function public.hs_vault(text), public.keep_backup(text, int, text), public.read_backup(text, int), public.drop_backup(text) from public, anon, authenticated;
grant execute on function public.keep_backup(text, int, text), public.read_backup(text, int), public.drop_backup(text) to anon, authenticated;
