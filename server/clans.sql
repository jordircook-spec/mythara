-- Starmend: clans, races between friends, and the week's world event. Goes in after hiscores.sql, which it builds on.
--
-- It is safe to run again: no clan, task or race is lost.
--
-- As with the Hi Scores, nobody can touch a table directly and nobody can say "I have done this much". The game sends a hero's running totals;
-- what counts is how far they have moved since last time, and never more than could be done in the time that has really passed here.
-- What is kept: the clan's name and badge, who is in it, how much each has helped with, and races. There is no chat and nobody can send words to anybody.

create table if not exists public.cl_clans (
  id bigint generated always as identity primary key,
  name text not null,
  plain text not null unique,             -- as hs_heroes.plain
  badge smallint not null default 0,
  colour smallint not null default 0,
  code text not null unique,              -- what a friend types to join
  open boolean not null default false,    -- anybody may join without the code
  days int not null default 0,            -- days on which all three tasks were finished
  made timestamptz not null default now(),
  renamed timestamptz not null default now(),
  hidden boolean not null default false,  -- set this to true to take a clan's name off the boards
  trusted boolean not null default false  -- set this to true and reports about the name are ignored
);
create table if not exists public.cl_members (
  hero bigint primary key references public.hs_heroes (id) on delete cascade,
  clan bigint not null references public.cl_clans (id) on delete cascade,
  leader boolean not null default false,
  loads bigint not null default 0,        -- everything they have sent to the hall
  joined timestamptz not null default now()
);
create index if not exists cl_who on public.cl_members (clan, joined);
-- people a leader has put out: they cannot come back in by themselves
create table if not exists public.cl_out (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  primary key (clan, hero)
);
-- what is remembered of each hero so that their work can be counted
create table if not exists public.cl_heroes (
  hero bigint primary key references public.hs_heroes (id) on delete cascade,
  counts jsonb not null default '{}',     -- the totals they had last time
  counted timestamptz,
  helps date not null default date '2026-01-01',  -- the first day their work counts for a clan: tomorrow, for somebody who has just left one
  tries int not null default 0,           -- wrong codes this hour
  tried timestamptz
);
create table if not exists public.cl_tasks (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  day date not null,
  no smallint not null,
  stat text not null,
  goal bigint not null,
  need bigint not null,                   -- how much somebody has to do themselves to share the chest
  done bigint not null default 0,
  finished timestamptz,
  primary key (clan, day, no)
);
create table if not exists public.cl_help (
  clan bigint not null, day date not null, no smallint not null,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  n bigint not null default 0,
  primary key (clan, day, no, hero),
  foreign key (clan, day, no) references public.cl_tasks (clan, day, no) on delete cascade
);
create index if not exists cl_helped on public.cl_help (hero, day);
-- the week's boss gets up again four times, stronger, so there is a row for each time
create table if not exists public.cl_bosses (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  week date not null,
  star smallint not null,
  goal bigint not null,
  need bigint not null,
  done bigint not null default 0,
  finished timestamptz,
  primary key (clan, week, star)
);
create table if not exists public.cl_blows (
  clan bigint not null, week date not null, star smallint not null,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  n bigint not null default 0,
  primary key (clan, week, star, hero),
  foreign key (clan, week, star) references public.cl_bosses (clan, week, star) on delete cascade
);
create index if not exists cl_struck on public.cl_blows (hero, week);
create table if not exists public.cl_points (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  week date not null,
  points int not null default 0,
  at timestamptz not null default now(),
  primary key (clan, week)
);
create index if not exists cl_order on public.cl_points (week, points desc, at);
create table if not exists public.cl_hall (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  room text not null,
  level smallint not null default 0,
  loads bigint not null default 0,        -- towards the next level
  primary key (clan, room)
);
create table if not exists public.cl_loads (
  clan bigint not null references public.cl_clans (id) on delete cascade,
  day date not null,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  n int not null default 0,
  primary key (clan, day, hero)
);
create table if not exists public.cl_reports (
  about bigint not null references public.cl_clans (id) on delete cascade,
  by_hero bigint not null references public.hs_heroes (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (about, by_hero)
);
create table if not exists public.ev_events (
  week date primary key,
  kind smallint not null,
  goal bigint not null,
  need bigint not null,
  done bigint not null default 0,
  finished timestamptz
);
create table if not exists public.ev_help (
  week date not null references public.ev_events (week) on delete cascade,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  n bigint not null default 0,
  primary key (week, hero)
);
create table if not exists public.ra_races (
  id bigint generated always as identity primary key,
  skill text not null,
  asker bigint not null references public.hs_heroes (id) on delete cascade,
  asked bigint not null references public.hs_heroes (id) on delete cascade,
  made timestamptz not null default now(),
  begins timestamptz, ends timestamptz,
  asker_n numeric not null default 0, asked_n numeric not null default 0,
  asker_in timestamptz, asked_in timestamptz,   -- when each was last counted
  declined timestamptz
);
create index if not exists ra_asker on public.ra_races (asker, made);
create index if not exists ra_asked on public.ra_races (asked, made);

-- nobody reads or writes these but the functions below
alter table public.cl_clans enable row level security;
alter table public.cl_members enable row level security;
alter table public.cl_out enable row level security;
alter table public.cl_heroes enable row level security;
alter table public.cl_tasks enable row level security;
alter table public.cl_help enable row level security;
alter table public.cl_bosses enable row level security;
alter table public.cl_blows enable row level security;
alter table public.cl_points enable row level security;
alter table public.cl_hall enable row level security;
alter table public.cl_loads enable row level security;
alter table public.cl_reports enable row level security;
alter table public.ev_events enable row level security;
alter table public.ev_help enable row level security;
alter table public.ra_races enable row level security;
revoke all on public.cl_clans, public.cl_members, public.cl_out, public.cl_heroes, public.cl_tasks, public.cl_help, public.cl_bosses, public.cl_blows, public.cl_points, public.cl_hall, public.cl_loads, public.cl_reports, public.ev_events, public.ev_help, public.ra_races from anon, authenticated;

-- ---------------------------------------------------------------- the clock and the lists
create or replace function public.cl_now() returns timestamptz language sql stable set search_path = '' as $$ select now() $$;
create or replace function public.cl_today() returns date language sql stable set search_path = '' as $$ select (public.cl_now() at time zone 'utc')::date $$;
create or replace function public.cl_monday(d date) returns date language sql immutable set search_path = '' as $$ select d - (extract(isodow from d)::int - 1) $$;
-- two figures and noughts, so that a goal is easy to say
create or replace function public.cl_round(n numeric) returns bigint language sql immutable set search_path = '' as $$
  select case when n < 1 then 1 when n < 100 then round(n) else round(n, 1 - floor(log(n))::int) end::bigint
$$;

-- what a clan can be asked to do: one from each of three lists a day. `each` is one member's share, about half an hour's work.
create or replace function public.cl_pool() returns table (stat text, lot int, each int) language sql immutable set search_path = '' as $$ values
  ('did:woodcutting', 1, 400), ('did:mining', 1, 400), ('did:fishing', 1, 400), ('did:foraging', 1, 400), ('did:hunter', 1, 300), ('did:beekeeping', 1, 350), ('did:ranching', 1, 400), ('did:diving', 1, 350), ('did:stargazing', 1, 300), ('did:sailing', 1, 300), ('did:taming', 1, 300),
  ('did:firemaking', 2, 300), ('did:cooking', 2, 250), ('did:smithing', 2, 250), ('did:fletching', 2, 250), ('did:crafting', 2, 200), ('did:herblore', 2, 120), ('did:runecrafting', 2, 350), ('did:construction', 2, 200), ('did:tailoring', 2, 150), ('did:brewing', 2, 100), ('did:glassblowing', 2, 180), ('did:enchanting', 2, 80), ('did:tinkering', 2, 160), ('did:inscription', 2, 120), ('did:summoning', 2, 80),
  ('kills', 3, 120), ('bosses', 3, 10), ('dungeons', 3, 4), ('harvests', 3, 6), ('contracts', 3, 3), ('did:thieving', 3, 400), ('did:minstrelsy', 3, 250), ('did:cartography', 3, 180)
$$;
-- the least time in seconds that one of each can take the best hero in the game; nothing else is counted at all
create or replace function public.cl_seconds(stat text) returns numeric language sql immutable set search_path = '' as $$
  select case when stat like 'did:%' and exists (select 1 from public.cl_pool() p where p.stat = cl_seconds.stat) then 0.6
    when stat = 'kills' then 1.2 when stat = 'bosses' then 3 when stat = 'dungeons' then 12 when stat = 'harvests' then 1 when stat = 'contracts' then 5 when stat = 'blows' then 6 end
$$;
-- the world events, one a week in turn: what counts towards each, and one hero's share
create or replace function public.ev_kinds() returns table (kind int, stats text[], each int) language sql immutable set search_path = '' as $$ values
  (0, array['did:woodcutting','did:firemaking'], 3000), (1, array['kills'], 900), (2, array['did:fishing','did:cooking','did:hunter'], 3000), (3, array['did:glassblowing','did:stargazing','did:enchanting'], 1800),
  (4, array['did:mining','did:smithing','did:construction'], 3000), (5, array['did:sailing','did:diving','did:tinkering'], 2200), (6, array['did:foraging','did:beekeeping','did:ranching'], 3000), (7, array['did:cartography','did:tailoring','did:inscription'], 1500),
  (8, array['did:taming','did:summoning'], 1500), (9, array['did:minstrelsy','did:brewing','did:thieving'], 2000)
$$;
-- the clan hall: its rooms, and the loads each level takes
create or replace function public.cl_rooms() returns text[] language sql immutable set search_path = '' as $$ select array['hearth','store','yard','kitchen','loft','works','library','stands'] $$;
create or replace function public.cl_cost(level int) returns int language sql immutable set search_path = '' as $$ select (array[60, 150, 300, 550, 900])[level + 1] $$;
create or replace function public.cl_limits() returns jsonb language sql immutable set search_path = '' as $$ select '{"members": 20, "mine": 25, "all": 75, "asking": 5}'::jsonb $$;

-- how many in a clan have been about in the last three days: goals are set for them, so nobody is carried and nobody is a weight
create or replace function public.cl_size(the_clan bigint) returns int language sql stable set search_path = '' as $$
  select greatest(1, count(*))::int from public.cl_members m left join public.cl_heroes h on h.hero = m.hero
  where m.clan = the_clan and greatest(m.joined, h.counted) > public.cl_now() - interval '3 days'
$$;
create or replace function public.cl_star(the_clan bigint, the_week date, the_star int) returns void language sql set search_path = '' as $$
  insert into public.cl_bosses (clan, week, star, goal, need)
  select the_clan, the_week, the_star, s.n * public.cl_size(the_clan), greatest(1, s.n / 6) from (select (array[8, 12, 16, 20, 26])[the_star] as n) s on conflict do nothing
$$;
-- today's three tasks and this week's boss, dealt the first time anybody looks
create or replace function public.cl_deal(the_clan bigint) returns void language plpgsql set search_path = '' as $$
declare
  d date := public.cl_today(); size int; strong boolean; p record;
begin
  if (select count(*) from public.cl_tasks t where t.clan = the_clan and t.day = d) < 3 then
    size := public.cl_size(the_clan);
    strong := exists (select 1 from public.cl_members m join public.hs_scores s on s.hero = m.hero and s.board = 'bosses' where m.clan = the_clan and s.score >= 5);
    for i in 1..3 loop
      select q.stat, q.each into p from public.cl_pool() q
        where q.lot = i and (strong or q.stat not in ('bosses', 'dungeons')) and not exists (select 1 from public.cl_tasks t where t.clan = the_clan and t.day between d - 3 and d and t.stat = q.stat)
        order by md5(the_clan || ':' || d || ':' || q.stat) limit 1;
      insert into public.cl_tasks (clan, day, no, stat, goal, need) values (the_clan, d, i, p.stat, public.cl_round(p.each * size), greatest(1, p.each / 10)) on conflict do nothing;
    end loop;
    delete from public.cl_tasks t where t.clan = the_clan and t.day < d - 21;
    delete from public.cl_bosses b where b.clan = the_clan and b.week < d - 35;
    delete from public.cl_loads l where l.clan = the_clan and l.day < d - 2;
  end if;
  perform public.cl_star(the_clan, public.cl_monday(d), 1);
end $$;
create or replace function public.ev_deal() returns void language plpgsql set search_path = '' as $$
declare w date := public.cl_monday(public.cl_today()); k record;
begin
  if exists (select 1 from public.ev_events e where e.week = w) then return; end if;
  select * into k from public.ev_kinds() x where x.kind = mod((w - date '2026-12-28') / 7, 10);
  insert into public.ev_events (week, kind, goal, need) values (w, k.kind, public.cl_round(k.each * greatest(4, (select count(*) from public.hs_heroes h where h.posted > now() - interval '14 days'))), k.each / 20) on conflict do nothing;
end $$;
create or replace function public.cl_score(the_clan bigint, n int) returns void language sql set search_path = '' as $$
  insert into public.cl_points (clan, week, points, at) values (the_clan, public.cl_monday(public.cl_today()), n, public.cl_now())
  on conflict (clan, week) do update set points = public.cl_points.points + excluded.points, at = excluded.at
$$;

-- ---------------------------------------------------------------- counting
-- moves a hero's totals on, and puts what they have done since last time towards everything it helps
create or replace function public.cl_count(me bigint, sent jsonb) returns void language plpgsql set search_path = '' as $$
declare
  h public.cl_heroes%rowtype; the_clan bigint; d date := public.cl_today(); w date := public.cl_monday(d);
  k text; v text; n numeric; had numeric; gains jsonb := '{}'; cost numeric := 0; share numeric; g bigint; t record; b record; world bigint := 0; e record; whole boolean;
begin
  insert into public.cl_heroes (hero) values (me) on conflict do nothing;
  select * into h from public.cl_heroes x where x.hero = me for update;
  if jsonb_typeof(sent) is distinct from 'object' or h.counted > public.cl_now() - interval '15 seconds' then return; end if;
  for k, v in select * from jsonb_each_text(sent) loop
    continue when public.cl_seconds(k) is null or v is null or v !~ '^[0-9]{1,12}(\.[0-9]+)?$';
    n := floor(v::numeric);
    had := (h.counts ->> k)::numeric;
    -- the first time something is sent there is nothing to compare it with; and a total never goes back, so old saves cannot be played twice
    if had is not null and n > had then gains := gains || jsonb_build_object(k, n - had); cost := cost + (n - had) * public.cl_seconds(k); end if;
    if had is null or n > had then h.counts := h.counts || jsonb_build_object(k, n); end if;
  end loop;
  -- one pair of hands, and only the time that has really passed (up to thirty hours of it)
  share := case when cost > 0 then least(1, (least(extract(epoch from public.cl_now() - coalesce(h.counted, public.cl_now())), 108000) + 60) / cost) else 1 end;
  update public.cl_heroes x set counts = h.counts, counted = public.cl_now() where x.hero = me;
  if gains = '{}' then return; end if;
  perform public.ev_deal();
  select * into e from public.ev_events x join public.ev_kinds() y on y.kind = x.kind where x.week = w;
  select m.clan into the_clan from public.cl_members m where m.hero = me and h.helps <= d;
  -- and towards the war, if there is one (wars.sql)
  if the_clan is not null then perform public.cl_deal(the_clan); perform public.wa_count(me, the_clan, gains, share, h.counted); end if;
  for k, v in select * from jsonb_each_text(gains) loop
    g := floor(v::numeric * share);
    continue when g < 1;
    if k = any (e.stats) then world := world + g; end if;
    continue when the_clan is null;
    if k = 'blows' then
      while g > 0 loop
        select * into b from public.cl_bosses x where x.clan = the_clan and x.week = w and x.finished is null order by x.star limit 1 for update;
        exit when not found;
        n := least(g, b.goal - b.done);
        g := g - n;
        insert into public.cl_blows (clan, week, star, hero, n) values (the_clan, w, b.star, me, n) on conflict (clan, week, star, hero) do update set n = public.cl_blows.n + excluded.n;
        update public.cl_bosses x set done = x.done + n, finished = case when x.done + n >= x.goal then public.cl_now() end where x.clan = the_clan and x.week = w and x.star = b.star;
        if b.done + n >= b.goal then
          perform public.cl_score(the_clan, 40);
          if b.star < 5 then perform public.cl_star(the_clan, w, b.star + 1); end if;
        end if;
      end loop;
    else
      for t in select * from public.cl_tasks x where x.clan = the_clan and x.day = d and x.stat = k for update loop
        insert into public.cl_help (clan, day, no, hero, n) values (the_clan, d, t.no, me, g) on conflict (clan, day, no, hero) do update set n = public.cl_help.n + excluded.n;
        -- it goes on counting after it is finished, so that somebody who is late can still earn their share
        update public.cl_tasks x set done = x.done + g, finished = coalesce(x.finished, case when x.done + g >= x.goal then public.cl_now() end) where x.clan = the_clan and x.day = d and x.no = t.no;
        if t.finished is null and t.done + g >= t.goal then
          whole := not exists (select 1 from public.cl_tasks x where x.clan = the_clan and x.day = d and x.finished is null);
          perform public.cl_score(the_clan, case when whole then 20 else 10 end);
          if whole then update public.cl_clans c set days = c.days + 1 where c.id = the_clan; end if;
        end if;
      end loop;
    end if;
  end loop;
  if world > 0 then
    insert into public.ev_help (week, hero, n) values (w, me, world) on conflict (week, hero) do update set n = public.ev_help.n + excluded.n;
    update public.ev_events x set done = x.done + world, finished = coalesce(x.finished, case when x.done + world >= x.goal then public.cl_now() end) where x.week = w;
  end if;
end $$;

-- puts new experience towards any race it was earned in. Whatever was earned before the start or after the end is left out, by how much of the time falls inside
create or replace function public.ra_count(me bigint, before jsonb, since timestamptz) returns void language plpgsql set search_path = '' as $$
declare r public.ra_races%rowtype; g numeric; t timestamptz := public.cl_now(); span numeric; part numeric;
begin
  for r in select * from public.ra_races x where me in (x.asker, x.asked) and x.begins is not null and x.begins < t and (case when x.asker = me then x.asker_in else x.asked_in end) < x.ends order by x.id for update loop
    g := coalesce((select s.score from public.hs_scores s where s.hero = me and s.board = r.skill), 0) - coalesce((before ->> r.skill)::numeric, 0);
    span := extract(epoch from t - since);
    part := extract(epoch from least(t, r.ends) - greatest(since, r.begins));
    g := case when g > 0 and span > 0 and part > 0 then g * least(1, part / span) else 0 end;
    if r.asker = me then update public.ra_races x set asker_n = x.asker_n + g, asker_in = t where x.id = r.id;
    else update public.ra_races x set asked_n = x.asked_n + g, asked_in = t where x.id = r.id; end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- what is shown
create or replace function public.cl_place(the_clan bigint, the_week date) returns bigint language sql stable set search_path = '' as $$
  select 1 + count(*) from public.cl_points o join public.cl_clans c on c.id = o.clan and not c.hidden, public.cl_points m
  where m.clan = the_clan and m.week = the_week and o.week = the_week and o.clan <> the_clan and (o.points > m.points or (o.points = m.points and (o.at < m.at or (o.at = m.at and o.clan < m.clan))))
$$;
-- a chest is better the more whole days the clan had already had that week
create or replace function public.cl_tier(the_clan bigint, the_day date) returns int language sql stable set search_path = '' as $$
  select 1 + (count(*)::int + 1) / 2 from (select t.day from public.cl_tasks t where t.clan = the_clan and t.day >= public.cl_monday(the_day) and t.day < the_day group by t.day having count(*) = 3 and count(t.finished) = 3) x
$$;
-- the race as one of the two sees it. It is settled when both have been counted since the end, or half a day after it
create or replace function public.ra_view(me bigint, r public.ra_races) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'skill', r.skill, 'with', o.name, 'look', o.look, 'asked', r.asked = me, 'made', extract(epoch from r.made) * 1000,
    'ends', extract(epoch from r.ends) * 1000, 'mine', floor(case when r.asker = me then r.asker_n else r.asked_n end), 'theirs', floor(case when r.asker = me then r.asked_n else r.asker_n end),
    'over', r.ends is not null and (public.cl_now() > r.ends + interval '12 hours' or (public.cl_now() > r.ends and r.asker_in >= r.ends and r.asked_in >= r.ends)), 'declined', r.declined is not null)
  from public.hs_heroes o where o.id = case when r.asker = me then r.asked else r.asker end
$$;

create or replace function public.cl_state(me bigint) returns jsonb language plpgsql set search_path = '' as $$
declare
  m public.cl_members%rowtype; c public.cl_clans%rowtype; e public.ev_events%rowtype; d date := public.cl_today(); w date := public.cl_monday(d); clan jsonb; chests jsonb; mine bigint; helps date;
begin
  perform public.ev_deal();
  select x.helps into helps from public.cl_heroes x where x.hero = me;
  select * into m from public.cl_members x where x.hero = me;
  if found then
    perform public.cl_deal(m.clan);
    select * into c from public.cl_clans x where x.id = m.clan;
    clan := jsonb_build_object('id', c.id, 'name', c.name, 'badge', c.badge, 'colour', c.colour, 'code', c.code, 'open', c.open, 'leader', m.leader, 'days', c.days, 'made', c.made, 'waits', coalesce(helps > d, false),
      'whole', (public.cl_tier(c.id, d) - 1) * 2, 'tier', public.cl_tier(c.id, d),
      'points', coalesce((select p.points from public.cl_points p where p.clan = c.id and p.week = w), 0), 'rank', case when c.hidden then null else (select public.cl_place(c.id, w) where exists (select 1 from public.cl_points p where p.clan = c.id and p.week = w)) end,
      'last', (select jsonb_build_object('points', p.points, 'rank', public.cl_place(c.id, w - 7)) from public.cl_points p where p.clan = c.id and p.week = w - 7),
      'week', (select jsonb_agg(x.whole order by x.day) from (select (w + i) as day, (select count(t.finished) from public.cl_tasks t where t.clan = c.id and t.day = w + i) as whole from generate_series(0, d - w) i) x),
      'tasks', (select jsonb_agg(jsonb_build_object('no', t.no, 'stat', t.stat, 'goal', t.goal, 'need', t.need, 'done', t.done, 'mine', coalesce(p.n, 0), 'finished', t.finished is not null) order by t.no) from public.cl_tasks t left join public.cl_help p on p.clan = t.clan and p.day = t.day and p.no = t.no and p.hero = me where t.clan = c.id and t.day = d),
      'boss', (select jsonb_build_object('star', b.star, 'goal', b.goal, 'need', b.need, 'done', b.done, 'mine', coalesce(p.n, 0), 'beaten', b.finished is not null) from public.cl_bosses b left join public.cl_blows p on p.clan = b.clan and p.week = b.week and p.star = b.star and p.hero = me where b.clan = c.id and b.week = w order by b.star desc limit 1),
      'war', public.wa_view(me, c.id),
      'hall', coalesce((select jsonb_object_agg(r.room, jsonb_build_array(r.level, r.loads)) from public.cl_hall r where r.clan = c.id), '{}'),
      'sent', jsonb_build_array(coalesce((select l.n from public.cl_loads l where l.clan = c.id and l.day = d and l.hero = me), 0), coalesce((select sum(l.n) from public.cl_loads l where l.clan = c.id and l.day = d), 0)),
      'members', (select jsonb_agg(jsonb_build_object('name', h.name, 'look', h.look, 'leader', x.leader, 'you', h.id = me, 'loads', x.loads, 'level', coalesce(s.score, 0), 'seen', extract(epoch from greatest(h.posted, x.joined)) * 1000,
          'today', (select coalesce(jsonb_agg(t.no order by t.no), '[]') from public.cl_help p join public.cl_tasks t on t.clan = p.clan and t.day = p.day and t.no = p.no where p.clan = c.id and p.day = d and p.hero = h.id and p.n >= t.need),
          'blows', (select coalesce(sum(p.n), 0) from public.cl_blows p where p.clan = c.id and p.week = w and p.hero = h.id)) order by x.leader desc, s.score desc nulls last, x.joined)
        from public.cl_members x join public.hs_heroes h on h.id = x.hero left join public.hs_scores s on s.hero = h.id and s.board = 'overall' where x.clan = c.id));
  end if;
  select * into e from public.ev_events x where x.week = w;
  select p.n into mine from public.ev_help p where p.week = w and p.hero = me;
  -- everything earned lately. The game keeps note of which have been opened, so one is never lost to a bad signal
  select jsonb_agg(x.j) into chests from (
    select jsonb_build_object('id', 't:' || t.clan || ':' || t.day || ':' || t.no, 'tier', public.cl_tier(t.clan, t.day), 'stat', t.stat) as j from public.cl_help p join public.cl_tasks t on t.clan = p.clan and t.day = p.day and t.no = p.no where p.hero = me and p.day >= d - 13 and t.finished is not null and p.n >= t.need
    union all select jsonb_build_object('id', 'b:' || b.clan || ':' || b.week || ':' || b.star, 'tier', b.star) from public.cl_blows p join public.cl_bosses b on b.clan = p.clan and b.week = p.week and b.star = p.star where p.hero = me and p.week >= w - 14 and b.finished is not null and p.n >= b.need
    union all select jsonb_build_object('id', 'e:' || v.week || ':' || q, 'tier', q, 'kind', v.kind) from public.ev_help p join public.ev_events v on v.week = p.week, generate_series(1, 4) q where p.hero = me and p.week >= w - 14 and p.n >= v.need and v.done >= v.goal * q / 4.0
    union all select q from public.wa_chests(me) q
    -- two races a day pay, and only when both ran
    union all select jsonb_build_object('id', 'r:' || y.id, 'tier', case when y.m > y.t then 2 else 1 end) from (select r.id, z.m, z.t, row_number() over (partition by (r.ends at time zone 'utc')::date order by r.id) as i from public.ra_races r, lateral (select (public.ra_view(me, r) ->> 'mine')::numeric as m, (public.ra_view(me, r) ->> 'theirs')::numeric as t, (public.ra_view(me, r) ->> 'over')::boolean as o) z where me in (r.asker, r.asked) and r.ends > public.cl_now() - interval '14 days' and z.o and z.m > 0 and z.t > 0) y where y.i <= 2
  ) x;
  return jsonb_build_object('ok', true, 'now', extract(epoch from public.cl_now()) * 1000, 'day', d, 'week', w, 'limits', public.cl_limits(), 'clan', clan, 'chests', coalesce(chests, '[]'),
    'event', jsonb_build_object('kind', e.kind, 'goal', e.goal, 'need', e.need, 'done', e.done, 'mine', coalesce(mine, 0), 'helpers', (select count(*) from public.ev_help p where p.week = w),
      'top', coalesce((select jsonb_agg(jsonb_build_object('name', x.name, 'look', x.look, 'n', x.n, 'you', x.id = me)) from (select h.id, h.name, h.look, p.n from public.ev_help p join public.hs_heroes h on h.id = p.hero and not h.hidden where p.week = w order by p.n desc, h.id limit 5) x), '[]'),
      -- finishing one is worth something to everybody until the end of the week after
      'boon', (select extract(epoch from ((max(v.week) + 14)::timestamp at time zone 'utc')) * 1000 from public.ev_events v where v.finished is not null and v.week >= w - 7)),
    'races', coalesce((select jsonb_agg(public.ra_view(me, r) order by r.id desc) from public.ra_races r where me in (r.asker, r.asked) and case when r.ends is not null then r.ends > public.cl_now() - interval '7 days' when r.declined is not null then r.asker = me and r.declined > public.cl_now() - interval '1 day' else r.made > public.cl_now() - interval '2 days' end), '[]'));
end $$;

-- ---------------------------------------------------------------- what the game calls
-- sends what a hero has done, scores included, and answers with everything they share with other people
create or replace function public.together(key text, sent jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me public.hs_heroes%rowtype; before jsonb; r jsonb := '{"ok":true,"later":true}';
begin
  select * into me from public.hs_heroes h where h.secret = public.hs_print(key);
  if not found then return '{"ok":false,"why":"unknown"}'; end if;
  if sent is not null and pg_column_size(sent) < 16000 and jsonb_typeof(sent) = 'object' then
    select jsonb_object_agg(s.board, s.score) into before from public.hs_scores s where s.hero = me.id and s.board = any (public.hs_skills());
    r := public.post_scores(key, sent - 'did');
    if (r ->> 'ok')::boolean and r -> 'later' is null and me.posted is not null then perform public.ra_count(me.id, before, me.posted); end if;
    perform public.cl_count(me.id, sent -> 'did');
  end if;
  return public.cl_state(me.id) || jsonb_build_object('posted', r);
end $$;

create or replace function public.cl_code() returns text language plpgsql volatile set search_path = '' as $$
declare letters constant text := 'BCDFGHJKMNPQRTVWXYZ2346789'; b bytea := sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')); c text := '';
begin
  for i in 0..5 loop c := c || substr(letters, 1 + get_byte(b, i) % 26, 1); end loop;
  return c;
end $$;
-- why somebody cannot go into a clan, or nothing when they can
create or replace function public.cl_shut(me bigint, the_clan bigint) returns text language sql stable set search_path = '' as $$
  select case when exists (select 1 from public.cl_members m where m.hero = me) then 'You are in a clan already'
    when exists (select 1 from public.cl_out o where o.clan = the_clan and o.hero = me) then 'That clan has asked you not to come back'
    when (select count(*) from public.cl_members m where m.clan = the_clan) >= (public.cl_limits() ->> 'members')::int then 'That clan is full' end
$$;

create or replace function public.make_clan(key text, name text, badge int default 0, colour int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); n text := regexp_replace(btrim(make_clan.name), ' +', ' ', 'g'); wrong text := public.hs_name_wrong(n); c bigint;
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  if wrong is not null then return jsonb_build_object('ok', false, 'why', wrong); end if;
  if exists (select 1 from public.cl_members m where m.hero = me) then return '{"ok":false,"why":"You are in a clan already"}'; end if;
  if (select count(*) from public.cl_clans x where x.made > public.cl_now() - interval '1 minute') > 100 then return '{"ok":false,"why":"A lot of clans are being made. Please try again in a minute"}'; end if;
  insert into public.cl_clans (name, plain, badge, colour, code, made, renamed) values (n, public.hs_plain(n), least(greatest(coalesce(make_clan.badge, 0), 0), 23), least(greatest(coalesce(make_clan.colour, 0), 0), 11), public.cl_code(), public.cl_now(), public.cl_now()) returning id into c;
  insert into public.cl_members (hero, clan, leader, joined) values (me, c, true, public.cl_now());
  insert into public.cl_heroes (hero) values (me) on conflict do nothing;
  return public.cl_state(me);
exception when unique_violation then return '{"ok":false,"why":"There is a clan of that name already"}';
end $$;

-- joins by a clan's code, or by its name when it is open to anybody
create or replace function public.join_clan(key text, code text default null, name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); c bigint; wrong text; h public.cl_heroes%rowtype;
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  insert into public.cl_heroes (hero) values (me) on conflict do nothing;
  select * into h from public.cl_heroes x where x.hero = me for update;
  if join_clan.code is not null then
    if h.tries >= 12 and h.tried > public.cl_now() - interval '1 hour' then return '{"ok":false,"why":"That is a lot of guesses. Please try again in an hour"}'; end if;
    select x.id into c from public.cl_clans x where x.code = regexp_replace(upper(join_clan.code), '[^A-Z0-9]', '', 'g');
    if c is null then
      update public.cl_heroes x set tries = case when x.tried > public.cl_now() - interval '1 hour' then x.tries + 1 else 1 end, tried = public.cl_now() where x.hero = me;
      return '{"ok":false,"why":"No clan has that code. Check it with your friend"}';
    end if;
  else
    select x.id into c from public.cl_clans x where x.plain = public.hs_plain(join_clan.name) and x.open and not x.hidden;
    if c is null then return '{"ok":false,"why":"You need a code to join that clan"}'; end if;
  end if;
  perform 1 from public.cl_clans x where x.id = c for update;
  wrong := public.cl_shut(me, c);
  if wrong is not null then return jsonb_build_object('ok', false, 'why', wrong); end if;
  insert into public.cl_members (hero, clan, joined) values (me, c, public.cl_now());
  update public.cl_heroes x set tries = 0 where x.hero = me;
  return public.cl_state(me);
end $$;

-- out they go: with work already done today, the next clan counts from tomorrow
create or replace function public.cl_leave(who bigint) returns void language plpgsql set search_path = '' as $$
begin
  update public.cl_heroes x set helps = public.cl_today() + 1 where x.hero = who and exists (select 1 from public.cl_help p where p.hero = who and p.day = public.cl_today() and p.n > 0);
  delete from public.cl_members m where m.hero = who;
end $$;
create or replace function public.leave_clan(key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key);
begin
  if me is null then return '{"ok":false,"why":"unknown"}'; end if;
  perform public.cl_leave(me);
  return public.cl_state(me);
end $$;
-- a clan is never without a leader, and never empty
create or replace function public.cl_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.cl_members m where m.clan = old.clan) then delete from public.cl_clans c where c.id = old.clan;
  elsif old.leader and not exists (select 1 from public.cl_members m where m.clan = old.clan and m.leader) then
    update public.cl_members m set leader = true where m.hero = (select x.hero from public.cl_members x where x.clan = old.clan order by x.joined, x.hero limit 1);
  end if;
  return null;
end $$;
create or replace trigger cl_after after delete on public.cl_members for each row execute function public.cl_after();

-- the leader's drawer: {"badge": 3, "colour": 2, "open": true, "name": "...", "code": true, "out": "name", "leader": "name"}
create or replace function public.change_clan(key text, change jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); c public.cl_clans%rowtype; n text; wrong text; who bigint;
begin
  select x.* into c from public.cl_clans x join public.cl_members m on m.clan = x.id where m.hero = me and m.leader for update of x;
  if not found then return '{"ok":false,"why":"Only the leader can do that"}'; end if;
  if jsonb_typeof(change -> 'badge') = 'number' then c.badge := least(greatest((change ->> 'badge')::numeric, 0), 23); end if;
  if jsonb_typeof(change -> 'colour') = 'number' then c.colour := least(greatest((change ->> 'colour')::numeric, 0), 11); end if;
  if jsonb_typeof(change -> 'open') = 'boolean' then c.open := (change ->> 'open')::boolean; end if;
  if change ? 'code' then c.code := public.cl_code(); end if;
  if change ? 'name' then
    n := regexp_replace(btrim(change ->> 'name'), ' +', ' ', 'g');
    wrong := public.hs_name_wrong(n);
    if wrong is not null then return jsonb_build_object('ok', false, 'why', wrong); end if;
    if n <> c.name then
      if c.renamed > public.cl_now() - interval '7 days' and c.renamed > c.made then return '{"ok":false,"why":"A clan can change its name once a week"}'; end if;
      c.name := n; c.plain := public.hs_plain(n); c.renamed := public.cl_now();
    end if;
  end if;
  if change ? 'out' or change ? 'leader' then
    select m.hero into who from public.cl_members m join public.hs_heroes h on h.id = m.hero where m.clan = c.id and h.plain = public.hs_plain(coalesce(change ->> 'out', change ->> 'leader'));
    if who is null or who = me then return '{"ok":false,"why":"There is nobody of that name in the clan"}'; end if;
    if change ? 'out' then
      insert into public.cl_out (clan, hero) values (c.id, who) on conflict do nothing;
      perform public.cl_leave(who);
      c.code := public.cl_code();
    else
      update public.cl_members m set leader = (m.hero = who) where m.clan = c.id;
    end if;
  end if;
  update public.cl_clans x set name = c.name, plain = c.plain, badge = c.badge, colour = c.colour, open = c.open, code = c.code, renamed = c.renamed where x.id = c.id;
  return public.cl_state(me);
exception when unique_violation then return '{"ok":false,"why":"There is a clan of that name already"}';
end $$;

-- takes loads for one room of the hall, as many as today still has space for, and says how many that was
create or replace function public.send_loads(key text, room text, n int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); c bigint; d date := public.cl_today(); lim jsonb := public.cl_limits(); mine int; everyone int; took int; x public.cl_hall%rowtype; rose boolean := false;
begin
  select m.clan into c from public.cl_members m where m.hero = me;
  if c is null then return '{"ok":false,"why":"You are not in a clan"}'; end if;
  if room is null or not room = any (public.cl_rooms()) or n is null or n < 1 then return '{"ok":false,"why":"unreadable"}'; end if;
  perform 1 from public.cl_clans y where y.id = c for update;
  select coalesce(sum(l.n) filter (where l.hero = me), 0), coalesce(sum(l.n), 0) into mine, everyone from public.cl_loads l where l.clan = c and l.day = d;
  insert into public.cl_hall (clan, room) values (c, send_loads.room) on conflict do nothing;
  select * into x from public.cl_hall h where h.clan = c and h.room = send_loads.room for update;
  if public.cl_cost(x.level) is null then return '{"ok":false,"why":"That room is finished"}'; end if;
  if mine >= (lim ->> 'mine')::int then return '{"ok":false,"why":"You have sent all you can today. Come back tomorrow"}'; end if;
  if everyone >= (lim ->> 'all')::int then return '{"ok":false,"why":"The builders have all they can use today. Come back tomorrow"}'; end if;
  took := least(n, (lim ->> 'mine')::int - mine, (lim ->> 'all')::int - everyone, public.cl_cost(x.level) - x.loads);
  if x.loads + took >= public.cl_cost(x.level) then x.level := x.level + 1; x.loads := 0; rose := true; else x.loads := x.loads + took; end if;
  update public.cl_hall h set level = x.level, loads = x.loads where h.clan = c and h.room = send_loads.room;
  insert into public.cl_loads (clan, day, hero, n) values (c, d, me, took) on conflict (clan, day, hero) do update set n = public.cl_loads.n + excluded.n;
  update public.cl_members m set loads = m.loads + took where m.hero = me;
  return public.cl_state(me) || jsonb_build_object('took', took, 'rose', rose);
end $$;

-- twenty-five clans on one board: this week's points, last week's, or the size of their halls
create or replace function public.read_clans(board text default 'week', start int default 1, key text default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me bigint := case when key is null then null else public.hs_who(key) end; mine bigint; first int := least(greatest(coalesce(start, 1), 1), 100000); w date := public.cl_monday(public.cl_today()) - case when board = 'lastweek' then 7 else 0 end;
begin
  select m.clan into mine from public.cl_members m where m.hero = me;
  return (with s as (
      select p.clan, p.points::bigint as score, 0::bigint as tie, p.at from public.cl_points p where board in ('week', 'lastweek') and p.week = w
      union all select h.clan, sum(h.level)::bigint, sum(h.loads)::bigint, null from public.cl_hall h where board = 'hall' group by h.clan
      union all select x.id, x.days, 0, null from public.cl_clans x where board = 'days' and x.days > 0),
    r as (select row_number() over (order by s.score desc, s.tie desc, s.at nulls last, s.clan) as n, s.*, c.name, c.badge, c.colour, c.open from s join public.cl_clans c on c.id = s.clan and not c.hidden where s.score > 0 or s.tie > 0)
    select jsonb_build_object('all', (select count(*) from r), 'me', (select r.n from r where r.clan = mine),
      'rows', coalesce((select jsonb_agg(jsonb_build_object('rank', r.n, 'name', r.name, 'badge', r.badge, 'colour', r.colour, 'score', r.score, 'open', r.open, 'you', r.clan is not distinct from mine, 'members', (select count(*) from public.cl_members m where m.clan = r.clan)) order by r.n) from r where r.n >= first and r.n < first + 25), '[]')));
end $$;
-- clans anybody may join, the busiest of the last two weeks first
create or replace function public.open_clans() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'badge', x.badge, 'colour', x.colour, 'members', x.n, 'points', x.p)), '[]') from (
    select c.id, c.name, c.badge, c.colour, (select count(*) from public.cl_members m where m.clan = c.id) as n, coalesce((select sum(p.points) from public.cl_points p where p.clan = c.id and p.week >= public.cl_monday(public.cl_today()) - 7), 0) as p
    from public.cl_clans c where c.open and not c.hidden order by p desc, c.id desc limit 60) x where x.n < (public.cl_limits() ->> 'members')::int
$$;
-- one clan, as anybody may see it
create or replace function public.read_clan(name text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', c.name, 'badge', c.badge, 'colour', c.colour, 'open', c.open, 'days', c.days, 'made', c.made,
    'hall', coalesce((select jsonb_object_agg(r.room, jsonb_build_array(r.level, r.loads)) from public.cl_hall r where r.clan = c.id), '{}'),
    'points', coalesce((select p.points from public.cl_points p where p.clan = c.id and p.week = public.cl_monday(public.cl_today())), 0),
    'members', (select jsonb_agg(jsonb_build_object('name', h.name, 'look', h.look, 'leader', m.leader, 'level', coalesce(s.score, 0)) order by m.leader desc, s.score desc nulls last) from public.cl_members m join public.hs_heroes h on h.id = m.hero and not h.hidden left join public.hs_scores s on s.hero = h.id and s.board = 'overall' where m.clan = c.id))
  from public.cl_clans c where c.plain = public.hs_plain(read_clan.name) and not c.hidden
$$;
create or replace function public.report_clan(key text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); c public.cl_clans%rowtype;
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  select * into c from public.cl_clans x where x.plain = public.hs_plain(report_clan.name);
  if not found then return '{"ok":false,"why":"There is no clan of that name"}'; end if;
  insert into public.cl_reports (about, by_hero) values (c.id, me) on conflict do nothing;
  if not c.trusted and not c.hidden and (select count(*) from public.cl_reports r join public.hs_heroes h on h.id = r.by_hero where r.about = c.id and h.posted is not null and h.joined < now() - interval '1 day') >= 5 then
    update public.cl_clans set hidden = true where id = c.id;
  end if;
  return '{"ok":true}';
end $$;

-- asks somebody to a race: who learns the most of one skill in a day, starting when they say yes
create or replace function public.ask_race(key text, name text, skill text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); them public.hs_heroes%rowtype; t timestamptz := public.cl_now();
begin
  if me is null then return '{"ok":false,"why":"Choose a player name first"}'; end if;
  if skill is null or not skill = any (public.hs_skills()) then return '{"ok":false,"why":"unreadable"}'; end if;
  select * into them from public.hs_heroes h where h.plain = public.hs_plain(ask_race.name) and not h.hidden;
  if not found or them.id = me then return '{"ok":false,"why":"There is nobody of that name"}'; end if;
  perform 1 from public.hs_heroes h where h.id = me for update;
  if exists (select 1 from public.ra_races r where r.declined is null and ((r.asker = me and r.asked = them.id) or (r.asker = them.id and r.asked = me)) and case when r.ends is null then r.made > t - interval '2 days' else r.ends > t end) then return jsonb_build_object('ok', false, 'why', 'You and ' || them.name || ' have a race already'); end if;
  if exists (select 1 from public.ra_races r where r.asker = me and r.asked = them.id and r.declined > t - interval '1 day') then return jsonb_build_object('ok', false, 'why', them.name || ' said not today. Ask again tomorrow'); end if;
  if (select count(*) from public.ra_races r where r.asker = me and r.declined is null and case when r.ends is null then r.made > t - interval '2 days' else r.ends > t end) >= (public.cl_limits() ->> 'asking')::int then return '{"ok":false,"why":"That is as many races as you can ask for at once"}'; end if;
  if (select count(*) from public.ra_races r where r.asked = them.id and r.ends is null and r.declined is null and r.made > t - interval '2 days') >= 12 then return jsonb_build_object('ok', false, 'why', them.name || ' has a lot of people asking. Try again later'); end if;
  insert into public.ra_races (skill, asker, asked, made) values (ask_race.skill, me, them.id, t);
  delete from public.ra_races r where r.asker = me and r.made < t - interval '30 days';
  return public.cl_state(me);
end $$;
-- yes or no from the one who was asked; the one who asked can only take it back
create or replace function public.answer_race(key text, id bigint, yes boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me bigint := public.hs_who(key); r public.ra_races%rowtype; t timestamptz := public.cl_now();
begin
  select * into r from public.ra_races x where x.id = answer_race.id and x.begins is null and x.declined is null and me in (x.asker, x.asked) for update;
  if not found or r.made < t - interval '2 days' then return '{"ok":false,"why":"That race is not there any more"}'; end if;
  if r.asker = me then
    if yes then return '{"ok":false,"why":"They have to say yes, not you"}'; end if;
    delete from public.ra_races x where x.id = r.id;
  elsif yes then update public.ra_races x set begins = t, ends = t + interval '1 day', asker_in = t, asked_in = t where x.id = r.id;
  else update public.ra_races x set declined = t where x.id = r.id; end if;
  return public.cl_state(me);
end $$;

-- ---------------------------------------------------------------- who may call what
revoke execute on all functions in schema public from public;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, p.proname as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (p.proname like 'cl\_%' or p.proname like 'ev\_%' or p.proname like 'ra\_%'
      or p.proname in ('together', 'make_clan', 'join_clan', 'leave_clan', 'change_clan', 'send_loads', 'read_clans', 'open_clans', 'read_clan', 'report_clan', 'ask_race', 'answer_race')) loop
    execute format(case when f.name ~ '^(cl|ev|ra)_' then 'revoke execute on function %s from public, anon, authenticated' else 'grant execute on function %s to anon, authenticated' end, f.sig);
  end loop;
end $$;
-- tells the web address about the new functions straight away
notify pgrst, 'reload schema';
