-- Starmend: raids with real friends. Goes in after hiscores.sql and clans.sql, which it builds on.
--
-- It is safe to run again: a raid that is going on is not lost.
--
-- The fight is worked out on each phone, from the same four heroes, the same seed and the same moves. All that is kept here is who is in the room,
-- what each of them chose, and when the round is over. Nothing here gives anybody anything, so there is nothing here worth cheating.
-- There is no chat, and nobody can send words to anybody.

create table if not exists public.rd_heroes (
  hero bigint primary key references public.hs_heroes (id) on delete cascade,
  info jsonb,                             -- path, level, strength and looks, as other people's phones need them
  at timestamptz,
  tries int not null default 0,           -- wrong codes this hour
  tried timestamptz
);
create table if not exists public.rd_rooms (
  id bigint generated always as identity primary key,
  code text not null unique,              -- what a friend types to come along
  raid text not null,
  stars smallint not null,
  rules int not null,                     -- the version of the numbers: all four have to have the same
  host bigint references public.hs_heroes (id) on delete cascade,
  clan bigint references public.cl_clans (id) on delete set null,  -- whose members may walk in
  open boolean not null default false,    -- anybody may
  made timestamptz not null default now(),
  seed bigint,
  began timestamptz,
  round int not null default 0,           -- how many are over
  opened timestamptz                      -- when the one that is going on began
);
create table if not exists public.rd_seats (
  room bigint not null references public.rd_rooms (id) on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  hero bigint references public.hs_heroes (id) on delete set null,
  npc text,                               -- somebody from the village
  name text not null,
  info jsonb,
  seen timestamptz,
  act text,                               -- what they have chosen for this round
  missed smallint not null default 0,     -- rounds in a row without choosing: after two, nobody waits for them
  primary key (room, seat)
);
create unique index if not exists rd_one on public.rd_seats (hero) where hero is not null;
create table if not exists public.rd_rounds (
  room bigint not null references public.rd_rooms (id) on delete cascade,
  n int not null,
  acts jsonb not null,
  primary key (room, n)
);
alter table public.rd_heroes enable row level security;
alter table public.rd_rooms enable row level security;
alter table public.rd_seats enable row level security;
alter table public.rd_rounds enable row level security;
revoke all on public.rd_heroes, public.rd_rooms, public.rd_seats, public.rd_rounds from anon, authenticated;

create or replace function public.rd_seconds() returns int language sql immutable set search_path = '' as $$ select 35 $$;
create or replace function public.rd_ms(t timestamptz) returns bigint language sql immutable set search_path = '' as $$ select pg_catalog.floor(pg_catalog.date_part('epoch', t) * 1000)::bigint $$;
-- a hero as others need to know them, or nothing if it is not one
create or replace function public.rd_info(sent jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare k text; q jsonb; out_ jsonb := '{}';
begin
  if sent is null or jsonb_typeof(sent) <> 'object' or coalesce(sent ->> 'path', '') not in ('knight', 'ranger', 'mage', 'bearer', 'magpie', 'keeper') then return null; end if;
  if coalesce(jsonb_typeof(sent -> 'level'), '') <> 'number' or coalesce(sent ->> 'art', '') !~ '^people/[a-z0-9_]{1,30}$' then return null; end if;
  foreach k in array array['might', 'tough'] loop
    if coalesce(jsonb_typeof(sent -> k), '') <> 'array' or jsonb_array_length(sent -> k) not between 1 and 12 then return null; end if;
    if exists (select 1 from jsonb_array_elements(sent -> k) x where jsonb_typeof(x) <> 'number') then return null; end if;
    select jsonb_agg(greatest(70, least(175, round((x #>> '{}')::numeric)))::int order by n) into q from jsonb_array_elements(sent -> k) with ordinality y(x, n);
    out_ := out_ || jsonb_build_object(k, q);
  end loop;
  return out_ || jsonb_build_object('path', sent ->> 'path', 'art', sent ->> 'art', 'level', greatest(1, least(50, round((sent ->> 'level')::numeric)))::int);
end $$;
create or replace function public.rd_code() returns text language plpgsql volatile set search_path = '' as $$
declare c text;
begin
  loop
    select string_agg(substr('BCDFGHJKLMNPQRSTVWXZ', 1 + floor(random() * 20)::int, 1), '') into c from generate_series(1, 4);
    exit when not exists (select 1 from public.rd_rooms r where r.code = c);
  end loop;
  return c;
end $$;
-- rooms that nobody is in any more
create or replace function public.rd_sweep() returns void language sql set search_path = '' as $$
  delete from public.rd_rooms r where (r.began is null and not exists (select 1 from public.rd_seats s where s.room = r.id and s.hero is not null and s.seen > public.cl_now() - interval '3 minutes'))
    or r.began < public.cl_now() - interval '2 hours' or (r.began is not null and not exists (select 1 from public.rd_seats s where s.room = r.id and s.hero is not null))
$$;
-- out of whatever room they are in. Once it has begun their hero stays, and plays by itself
create or replace function public.rd_out(who bigint) returns void language plpgsql set search_path = '' as $$
declare s public.rd_seats%rowtype; r public.rd_rooms%rowtype; heir bigint;
begin
  select * into s from public.rd_seats x where x.hero = who;
  if not found then return; end if;
  select * into r from public.rd_rooms x where x.id = s.room for update;
  if r.began is null then delete from public.rd_seats x where x.room = s.room and x.hero = who;
  else update public.rd_seats x set hero = null, act = null where x.room = s.room and x.hero = who; end if;
  select x.hero into heir from public.rd_seats x where x.room = s.room and x.hero is not null order by x.seat limit 1;
  if heir is null then delete from public.rd_rooms x where x.id = s.room;
  elsif r.host = who then update public.rd_rooms x set host = heir where x.id = s.room; end if;
end $$;
-- ends the round if everybody has chosen, or if they have had long enough
create or replace function public.rd_tick(the_room bigint) returns void language plpgsql set search_path = '' as $$
declare r public.rd_rooms%rowtype; t timestamptz := public.cl_now(); waiting int; ready int;
begin
  select * into r from public.rd_rooms x where x.id = the_room for update;
  if not found or r.began is null or r.round >= 200 then return; end if;
  select count(*) filter (where s.act is null and s.missed < 2), count(*) filter (where s.act is not null) into waiting, ready from public.rd_seats s where s.room = r.id and s.hero is not null;
  if (waiting = 0 and ready > 0) or t >= r.opened + make_interval(secs => public.rd_seconds()) then
    insert into public.rd_rounds (room, n, acts) select r.id, r.round + 1, jsonb_agg(to_jsonb(s.act) order by s.seat) from public.rd_seats s where s.room = r.id;
    update public.rd_seats s set missed = case when s.act is null then least(s.missed + 1, 9) else 0 end, act = null where s.room = r.id and s.hero is not null;
    update public.rd_rooms x set round = r.round + 1, opened = t where x.id = r.id;
  end if;
end $$;
create or replace function public.rd_state(me bigint, have int) returns jsonb language plpgsql stable set search_path = '' as $$
declare r public.rd_rooms%rowtype; t timestamptz := public.cl_now(); mine int;
begin
  select s.seat, s.room into mine, r.id from public.rd_seats s where s.hero = me;
  if not found then return jsonb_build_object('ok', true, 'now', public.rd_ms(t), 'room', null); end if;
  select * into r from public.rd_rooms x where x.id = r.id;
  return jsonb_build_object('ok', true, 'now', public.rd_ms(t), 'room', jsonb_build_object(
    'id', r.id, 'code', r.code, 'raid', r.raid, 'stars', r.stars, 'mine', mine, 'host', r.host = me, 'caller', (select h.name from public.hs_heroes h where h.id = r.host), 'open', r.open, 'clan', r.clan is not null, 'seed', r.seed, 'round', r.round,
    'left', case when r.began is not null then greatest(0, public.rd_ms(r.opened) + public.rd_seconds() * 1000 - public.rd_ms(t)) end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('seat', s.seat, 'name', s.name, 'npc', s.npc, 'info', s.info, 'act', s.act, 'here', s.hero is not null and s.seen > t - interval '20 seconds')) order by s.seat) from public.rd_seats s where s.room = r.id),
    'rounds', coalesce((select jsonb_agg(q.acts order by q.n) from public.rd_rounds q where q.room = r.id and q.n > greatest(0, coalesce(have, 0))), '[]')));
end $$;
create or replace function public.rd_sit(the_room bigint, me bigint, info jsonb) returns boolean language plpgsql set search_path = '' as $$
declare n int;
begin
  select g into n from generate_series(0, 3) g where not exists (select 1 from public.rd_seats s where s.room = the_room and s.seat = g) order by g limit 1;
  if n is null then return false; end if;
  insert into public.rd_seats (room, seat, hero, name, info, seen) select the_room, n, me, h.name, rd_sit.info, public.cl_now() from public.hs_heroes h where h.id = me;
  return true;
end $$;

-- ---------------------------------------------------------------- what the game calls
-- leaves word of how strong this hero is, and asks after friends and the clan, whose heroes can come along while they are asleep
create or replace function public.raiders(key text, info jsonb, names jsonb default '[]') returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); i jsonb := public.rd_info(raiders.info);
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  if i is not null then insert into public.rd_heroes (hero, info, at) values (me, i, public.cl_now()) on conflict (hero) do update set info = excluded.info, at = excluded.at; end if;
  return jsonb_build_object('ok', true, 'heroes', coalesce((select jsonb_agg(jsonb_build_object('name', q.name, 'info', q.info, 'clan', q.same) order by q.same desc, q.at desc) from (
    select h.name, d.info, d.at, coalesce(m.clan = (select x.clan from public.cl_members x where x.hero = me), false) as same
    from public.rd_heroes d join public.hs_heroes h on h.id = d.hero left join public.cl_members m on m.hero = d.hero
    where d.info is not null and h.id <> me and not h.hidden and (m.clan = (select x.clan from public.cl_members x where x.hero = me)
      or h.plain in (select public.hs_plain(x) from jsonb_array_elements_text(case when jsonb_typeof(names) = 'array' then names else '[]' end) x limit 60))
    order by same desc, d.at desc limit 60) q), '[]'));
end $$;
-- starts a room. `who` is "code" for friends with the code, "clan" for them and the clan, "all" for anybody
create or replace function public.open_raid(key text, raid text, stars int, rules int, info jsonb, who text default 'code') returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); i jsonb := public.rd_info(open_raid.info); r bigint;
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  if i is null or coalesce(raid, '') !~ '^[a-z]{3,20}$' or coalesce(stars, 0) not between 1 and 5 or coalesce(rules, 0) not between 1 and 9999 then return '{"ok":false,"why":"unreadable"}'; end if;
  perform 1 from public.hs_heroes h where h.id = me for update;
  perform public.rd_out(me);
  perform public.rd_sweep();
  if (select count(*) from public.rd_rooms) >= 2000 then return '{"ok":false,"why":"Every fire is taken. Try again in a little while"}'; end if;
  insert into public.rd_rooms (code, raid, stars, rules, host, clan, open, made) values (public.rd_code(), open_raid.raid, open_raid.stars, open_raid.rules, me,
    case when who in ('clan', 'all') then (select m.clan from public.cl_members m where m.hero = me) end, coalesce(who = 'all', false), public.cl_now()) returning id into r;
  perform public.rd_sit(r, me, i);
  return public.rd_state(me, 0);
end $$;
-- rooms that this hero could walk straight into
create or replace function public.find_raids(key text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'raid', q.raid, 'stars', q.stars, 'host', q.host, 'n', q.n, 'clan', q.same, 'rules', q.rules) order by q.same desc, q.made desc), '[]') from (
    select r.id, r.raid, r.stars, r.rules, r.made, h.name as host, coalesce(r.clan = m.clan, false) as same, (select count(*) from public.rd_seats s where s.room = r.id) as n
    from public.rd_rooms r join public.hs_heroes h on h.id = r.host left join public.cl_members m on m.hero = public.hs_who(key)
    where r.began is null and not h.hidden and (r.open or r.clan = m.clan) and exists (select 1 from public.rd_seats s where s.room = r.id and s.hero = r.host and s.seen > public.cl_now() - interval '30 seconds')
      and (select count(*) from public.rd_seats s where s.room = r.id) < 4 and public.hs_who(key) is distinct from r.host
    order by same desc, r.made desc limit 30) q
$$;
create or replace function public.join_raid(key text, rules int, info jsonb, code text default null, room bigint default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); i jsonb := public.rd_info(join_raid.info); r public.rd_rooms%rowtype; h public.rd_heroes%rowtype; t timestamptz := public.cl_now();
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  if i is null then return '{"ok":false,"why":"unreadable"}'; end if;
  insert into public.rd_heroes (hero, info, at) values (me, i, t) on conflict (hero) do update set info = excluded.info, at = excluded.at;
  select * into h from public.rd_heroes x where x.hero = me for update;
  if join_raid.code is not null then
    if h.tried > t - interval '1 hour' and h.tries >= 20 then return '{"ok":false,"why":"That is a lot of wrong codes. Try again in an hour"}'; end if;
    select * into r from public.rd_rooms x where x.code = upper(regexp_replace(join_raid.code, '[^A-Za-z]', '', 'g')) for update;
    if not found then
      update public.rd_heroes x set tries = case when x.tried > t - interval '1 hour' then x.tries + 1 else 1 end, tried = case when x.tried > t - interval '1 hour' then x.tried else t end where x.hero = me;
      return '{"ok":false,"why":"Nobody is waiting with that code"}';
    end if;
  else
    select * into r from public.rd_rooms x where x.id = join_raid.room and (x.open or x.clan = (select m.clan from public.cl_members m where m.hero = me)) for update;
    if not found then return '{"ok":false,"why":"They are not there any more"}'; end if;
  end if;
  if exists (select 1 from public.rd_seats s where s.room = r.id and s.hero = me) then return public.rd_state(me, 0); end if;
  if r.began is not null then return '{"ok":false,"why":"They have gone without you"}'; end if;
  if r.rules is distinct from join_raid.rules then return '{"ok":false,"why":"One of you has an older copy of the game. Close it and open it twice, and try again"}'; end if;
  if (select count(*) from public.rd_seats s where s.room = r.id) >= 4 then return '{"ok":false,"why":"There are four of them already"}'; end if;
  perform public.rd_out(me);
  if not exists (select 1 from public.rd_rooms x where x.id = r.id) or not public.rd_sit(r.id, me, i) then return '{"ok":false,"why":"They are not there any more"}'; end if;
  return public.rd_state(me, 0);
end $$;
-- the one who called it says when. `fill` is who comes from the village for the empty places
create or replace function public.start_raid(key text, fill jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); r public.rd_rooms%rowtype; t timestamptz := public.cl_now(); n int := 0; g int; who text;
begin
  select x.* into r from public.rd_rooms x join public.rd_seats s on s.room = x.id where s.hero = me for update of x;
  if not found then return '{"ok":false,"why":"They are not there any more"}'; end if;
  if r.began is not null then return public.rd_state(me, 0); end if;
  if r.host is distinct from me then return '{"ok":false,"why":"Whoever called it says when"}'; end if;
  -- somebody whose phone has gone to sleep is not left standing there
  delete from public.rd_seats s where s.room = r.id and s.hero is not null and s.hero <> me and s.seen < t - interval '45 seconds';
  for g in select q from generate_series(0, 3) q where not exists (select 1 from public.rd_seats s where s.room = r.id and s.seat = q) order by q loop
    who := case when jsonb_typeof(fill) = 'array' then fill ->> n end; n := n + 1;
    if who is null or who !~ '^[a-z_]{2,20}$' or exists (select 1 from public.rd_seats s where s.room = r.id and s.npc = who) then return '{"ok":false,"why":"unreadable"}'; end if;
    insert into public.rd_seats (room, seat, npc, name) values (r.id, g, who, who);
  end loop;
  update public.rd_seats s set act = null, missed = 0 where s.room = r.id;
  update public.rd_rooms x set began = t, opened = t, seed = 1 + floor(random() * 2147483646)::bigint where x.id = r.id;
  return public.rd_state(me, 0);
end $$;
create or replace function public.raid_move(key text, n int, act text, have int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); r public.rd_rooms%rowtype;
begin
  select x.* into r from public.rd_rooms x join public.rd_seats s on s.room = x.id where s.hero = me for update of x;
  if found and r.began is not null and n = r.round + 1 and act ~ '^[a-z]{2,16}$' then
    update public.rd_seats s set act = raid_move.act, seen = public.cl_now(), missed = 0 where s.room = r.id and s.hero = me;
    perform public.rd_tick(r.id);
  end if;
  return public.rd_state(me, have);
end $$;
-- everything that has happened since the round this phone has got to
create or replace function public.see_raid(key text, have int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); r bigint;
begin
  if me is null then return '{"ok":false,"why":"unknown"}'; end if;
  -- the room first and the seats after, always: the other way round, two phones can each hold what the other wants
  select s.room into r from public.rd_seats s join public.rd_rooms x on x.id = s.room where s.hero = me and x.began is not null and (x.opened <= public.cl_now() - make_interval(secs => public.rd_seconds()));
  if found then perform public.rd_tick(r); end if;
  update public.rd_seats s set seen = public.cl_now() where s.hero = me and (s.seen is null or s.seen < public.cl_now() - interval '6 seconds');
  return public.rd_state(me, have);
end $$;
create or replace function public.leave_raid(key text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin perform public.rd_out(public.hs_who(key)); return '{"ok":true}'; end $$;

revoke execute on all functions in schema public from public;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, p.proname as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (p.proname like 'rd\_%'
      or p.proname in ('raiders', 'open_raid', 'find_raids', 'join_raid', 'start_raid', 'raid_move', 'see_raid', 'leave_raid')) loop
    execute format(case when f.name like 'rd\_%' then 'revoke execute on function %s from public, anon, authenticated' else 'grant execute on function %s to anon, authenticated' end, f.sig);
  end loop;
end $$;
notify pgrst, 'reload schema';
