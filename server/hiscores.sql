-- Starmend: the Hi Scores. The first of two files; clans.sql is the second and goes in after it.
--
-- Paste the whole of this file into the SQL Editor of a Supabase project and press Run.
-- (Or take both at once, already joined together, from the game's own set-up page: /starmend/setup/)
-- It is safe to run again: nothing that has been scored is lost.
--
-- Nobody can read or write the tables directly. Everything goes through the functions at the bottom, which check what they are given.
-- What is kept about a player: the name they chose, how their hero looks, the hard rules they play by, their team of pets, and their scores.
-- No email, no address, nothing about their device.

create table if not exists public.hs_heroes (
  id bigint generated always as identity primary key,
  secret bytea not null unique,           -- a fingerprint of the key in the player's save, never the key itself
  name text not null,
  plain text not null unique,             -- the name with its spaces, capitals and look-alike letters taken out
  look jsonb not null default '{}',
  joined timestamptz not null default now(),
  renamed timestamptz not null default now(),
  posted timestamptz,
  week date,                              -- the Monday this week's gains are counted from, and the experience held then
  week_from numeric not null default 0,
  refused int not null default 0,         -- how often a score was turned down as impossible
  hidden boolean not null default false,  -- set this to true to take somebody off the boards
  trusted boolean not null default false  -- set this to true and reports about the name are ignored
);
alter table public.hs_heroes add column if not exists week date;
alter table public.hs_heroes add column if not exists week_from numeric not null default 0;
alter table public.hs_heroes add column if not exists rules text;   -- the hard rules this hero set out with that still hold; nothing until they have said
alter table public.hs_heroes add column if not exists team jsonb;   -- three pets that anybody may have a friendly bout with
create table if not exists public.hs_scores (
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  board text not null,
  score bigint not null,
  tie bigint not null default 0,
  at timestamptz not null default now(),  -- when it was reached: the first to get there stays ahead
  shown boolean not null default true,
  primary key (hero, board)
);
create index if not exists hs_order on public.hs_scores (board, score desc, tie desc, at) where shown;
create table if not exists public.hs_reports (
  about bigint not null references public.hs_heroes (id) on delete cascade,
  by_hero bigint not null references public.hs_heroes (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (about, by_hero)
);
alter table public.hs_heroes enable row level security;
alter table public.hs_scores enable row level security;
alter table public.hs_reports enable row level security;
revoke all on public.hs_heroes, public.hs_scores, public.hs_reports from anon, authenticated;

-- ---------------------------------------------------------------- the parts nobody can call from outside
create or replace function public.hs_plain(name text) returns text language sql immutable set search_path = '' as $$
  select pg_catalog.translate(pg_catalog.regexp_replace(pg_catalog.lower(name), '[ _-]', '', 'g'), '013457$@!', 'oieastsai')
$$;

-- why a name cannot be used, or nothing when it can
create or replace function public.hs_name_wrong(name text) returns text language plpgsql immutable set search_path = '' as $$
declare
  p text := public.hs_plain(name);
  q text := pg_catalog.translate(pg_catalog.lower(name), '013457$@!', 'oieastsai');
  -- words nobody wants to see, kept in rot13 so that nobody reading this has to; the first lot are caught inside longer words too
  anywhere constant text := 'shpx fuvg phag avttre avttn snttbg ovgpu juber obyybpx nefrubyr nffubyr onfgneq qvpxurnq cravf intvan uvgyre jnaxre qvyqb';
  alone constant text := 'encvfg encr encvat fyhg jnax chffl anmv cnrqb crqb ergneq fcnfgvp genaal puvax cnxv xvxr fcvp pbba wvmm phz cbea gjng cevpx vfvf snt sntbg xxx';
  w text;
begin
  if name is null or pg_catalog.length(name) < 3 or pg_catalog.length(name) > 16 then return 'A name is 3 to 16 letters long'; end if;
  if name !~ '^[A-Za-z0-9]+([ _-][A-Za-z0-9]+)*$' then return 'Letters, numbers and single spaces only'; end if;
  if p in ('starmend', 'admin', 'administrator', 'moderator', 'support', 'official', 'developer', 'apple', 'steam') then return 'That name is kept back'; end if;
  foreach w in array pg_catalog.string_to_array(pg_catalog.translate(anywhere, 'abcdefghijklmnopqrstuvwxyz', 'nopqrstuvwxyzabcdefghijklm'), ' ') loop
    if pg_catalog.strpos(p, w) > 0 then return 'Please choose another name'; end if;
  end loop;
  foreach w in array pg_catalog.string_to_array(pg_catalog.translate(alone, 'abcdefghijklmnopqrstuvwxyz', 'nopqrstuvwxyzabcdefghijklm'), ' ') loop
    if p in (w, w || 's') or q ~ ('(^|[ _-])' || w || 's?($|[ _-])') then return 'Please choose another name'; end if;
  end loop;
  return null;
end $$;

create or replace function public.hs_print(key text) returns bytea language sql immutable set search_path = '' as $$
  select pg_catalog.sha256(pg_catalog.convert_to('starmend:' || key, 'UTF8'))
$$;

create or replace function public.hs_who(key text) returns bigint language sql stable set search_path = '' as $$
  select id from public.hs_heroes where secret = public.hs_print(key)
$$;

-- the level a player sees for an amount of experience, from the same table as the game
create or replace function public.hs_level(xp bigint) returns int language sql immutable set search_path = '' as $$
  select 1 + pg_catalog.width_bucket(xp, array[33,70,112,160,214,276,346,426,517,621,739,873,1026,1199,1396,1619,1872,2158,2481,2846,3258,3722,4244,4831,5491,6232,7063,7994,9037,10204,11509,12967,14594,16410,18435,20691,23203,25999,29110,32568,36411,40679,45416,50672,56501,62963,70124,78056,86838,96558,107312,119205,132354,146887,162944,180680,200264,221882,245739,272060,301091,333103,368393,407287,450144,497356,549354,606611,669645,739026,815376,899380,991787,1093419,1205177,1328049,1463116,1611564,1774692,1953924,2150818,2367083,2604589,2865385,3151714,3466033,3811032,4189655,4605127,5060976,5561065,6109621,6711271,7371077,8094580,8887841,9757492,10710788,11665990,12623103,13582130,14543075,15505942,16470735,17437457,18406113,19376706,20349240,21323719,22300147,23278528,24258866,25241165,26225428,27211660,28199864,29190045,30182206,31176351,32172485,33170611,34170733,35172855,36176982,37183117,38191264,39201427,40213611,41227819,42244056,43262325,44282631,45304977,46329368,47355808,48384301,49414851,50447462,51482138,52518883,53557702,54598598,55641576,56686640,57733794,58783042,59834389,60887839,61943396,63001064,64060847,65122750,66186776,67252930,68321217,69391640,70464204,71538913,72615772,73694784,74775954,75859287,76944787,78032458,79122304,80214330,81308540,82404938,83503529,84604317,85707307,86812503,87919909,89029530,90141370,91255434,92371726,93490250,94611011,95734014,96859263,97986762,99116516,100248530,101382808,102519355,103658175,104799272,105942651,107088317,108236275,109386529,110539083,111693942,112851111,114010594,115172396,116336522,117502976]::bigint[])
$$;

create or replace function public.hs_rank(the_board text, the_hero bigint) returns bigint language sql stable set search_path = '' as $$
  select 1 + (select pg_catalog.count(*) from public.hs_scores o where o.board = m.board and o.shown and (o.score > m.score or (o.score = m.score and (o.tie > m.tie or (o.tie = m.tie and (o.at < m.at or (o.at = m.at and o.hero < m.hero)))))))
  from public.hs_scores m where m.board = the_board and m.hero = the_hero
$$;

create or replace function public.hs_skills() returns text[] language sql immutable set search_path = '' as $$
  select array['woodcutting','mining','fishing','foraging','hunter','archaeology','farming','beekeeping','ranching','diving','stargazing','sailing','thieving','cartography','firemaking','cooking','smithing','fletching','crafting','herblore','runecrafting','construction','tailoring','brewing','glassblowing','enchanting','tinkering','inscription','minstrelsy','taming','summoning','attack','strength','defence','hitpoints','ranged','magic','prayer','slayer','berserking','assassination']
$$;
-- the other boards, and the most that anybody could honestly have
create or replace function public.hs_cap(board text) returns bigint language sql immutable set search_path = '' as $$
  select case board when 'quests' then 2000 when 'works' then 500 when 'hunt' then 400 when 'points' then 100000 when 'log' then 5000 when 'bosses' then 2000000 when 'kills' then 100000000 when 'laurels' then 20000 when 'medals' then 100 when 'dawns' then 200 when 'arena' then 200 when 'trials' then 100 end::bigint
$$;

-- the hard rules in what was sent, tidied up, and only those that held before. A hero can lose a rule but never take one up later
create or replace function public.hs_rules(sent text, had text) returns text language sql immutable set search_path = '' as $$
  select coalesce(pg_catalog.string_agg(x.r, ',' order by x.r), '') from pg_catalog.unnest(array['fierce','one','self']) x (r)
  where x.r = any (pg_catalog.string_to_array(coalesce(sent, ''), ',')) and (had is null or x.r = any (pg_catalog.string_to_array(had, ',')))
$$;
-- up to three pets, each a name, a level and a collar, or nothing
create or replace function public.hs_team(sent jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare x jsonb; got jsonb := '[]';
begin
  if pg_catalog.jsonb_typeof(sent) is distinct from 'array' then return null; end if;
  for x in select e.value from pg_catalog.jsonb_array_elements(sent) with ordinality e (value, i) where e.i <= 3 loop
    continue when pg_catalog.jsonb_typeof(x) <> 'array' or (x ->> 0) !~ '^[a-z_]{1,24}$' or (x ->> 1) !~ '^[0-9]{1,2}$' or coalesce(x ->> 2, '') !~ '^[a-z]{0,12}$';
    got := got || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_array(x ->> 0, least(greatest((x ->> 1)::int, 1), 50), coalesce(x ->> 2, '')));
  end loop;
  return case when got = '[]' then null else got end;
end $$;

-- 'week' and 'lastweek', and the tower's 'climb' and 'lastclimb', are kept under the date of their Monday, so a new one starts empty by itself
create or replace function public.hs_board(board text) returns text language sql stable set search_path = '' as $$
  select case when board in ('week', 'climb') then board || ':' || pg_catalog.to_char(pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'utc'), 'YYYY-MM-DD')
    when board in ('lastweek', 'lastclimb') then pg_catalog.substr(board, 5) || ':' || pg_catalog.to_char(pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'utc') - interval '7 days', 'YYYY-MM-DD') else board end
$$;

-- ---------------------------------------------------------------- what the game calls
-- joins the boards, or changes the name once a day
create or replace function public.join_hiscores(key text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me bigint := public.hs_who(key);
  n text := pg_catalog.regexp_replace(pg_catalog.btrim(join_hiscores.name), ' +', ' ', 'g');
  wrong text := public.hs_name_wrong(n);
begin
  if key is null or pg_catalog.length(key) < 24 or pg_catalog.length(key) > 80 then return '{"ok":false,"why":"Something went wrong. Please try again"}'; end if;
  if wrong is not null then return pg_catalog.jsonb_build_object('ok', false, 'why', wrong); end if;
  if exists (select 1 from public.hs_heroes h where h.plain = public.hs_plain(n) and h.id is distinct from me) then return '{"ok":false,"why":"Somebody already has that name"}'; end if;
  if me is null then
    if (select pg_catalog.count(*) from public.hs_heroes where joined > pg_catalog.now() - interval '1 minute') > 300 then return '{"ok":false,"why":"A lot of people are joining. Please try again in a minute"}'; end if;
    insert into public.hs_heroes (secret, name, plain) values (public.hs_print(key), n, public.hs_plain(n));
  else
    if exists (select 1 from public.hs_heroes h where h.id = me and h.name <> n and h.renamed > pg_catalog.now() - interval '1 day' and h.renamed > h.joined) then return '{"ok":false,"why":"You can change your name once a day"}'; end if;
    update public.hs_heroes h set name = n, plain = public.hs_plain(n), renamed = pg_catalog.now() where h.id = me and h.name <> n;
  end if;
  return pg_catalog.jsonb_build_object('ok', true, 'name', n);
exception when unique_violation then return '{"ok":false,"why":"Somebody already has that name"}';
end $$;

-- takes what a player has done: {"xp": {"mining": 1234, ...}, "more": {"quests": 12, ...}, "look": {...}, "rules": "one,self", "fell": "a rat", "team": [["biscuit", 12, "oak"], ...]}
create or replace function public.post_scores(key text, sent jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me public.hs_heroes%rowtype;
  top constant bigint := 40000000000;            -- no skill can hold more than this
  an_hour constant bigint := 3000000;            -- about twice what the best hero in the game can learn
  hours numeric; was numeric; now_all numeric := 0; k text; v bigint; levels int := 0; b text; fights int := 0;
  monday date := pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'utc')::date;
begin
  select * into me from public.hs_heroes h where h.secret = public.hs_print(key) for update;
  if not found then return '{"ok":false,"why":"unknown"}'; end if;
  if me.posted > pg_catalog.now() - interval '30 seconds' then return '{"ok":true,"later":true}'; end if;
  if sent is null or pg_catalog.pg_column_size(sent) > 8000 or pg_catalog.jsonb_typeof(sent -> 'xp') is distinct from 'object' then return '{"ok":false,"why":"unreadable"}'; end if;
  foreach k in array public.hs_skills() loop
    begin v := pg_catalog.floor(coalesce((sent -> 'xp' ->> k)::numeric, 0)); exception when others then return '{"ok":false,"why":"unreadable"}'; end;
    if v < 0 or v > top then return '{"ok":false,"why":"unreadable"}'; end if;
    now_all := now_all + v; levels := levels + public.hs_level(v);
    if k in ('attack', 'strength', 'ranged', 'magic') then fights := greatest(fights, public.hs_level(v)); end if;
  end loop;
  select coalesce(pg_catalog.sum(s.score), 0) into was from public.hs_scores s where s.hero = me.id and s.board = any (public.hs_skills());
  -- somebody new may have been playing since the game came out; after that, no more than the hours that have really passed
  hours := pg_catalog.date_part('epoch', pg_catalog.now() - coalesce(me.posted, timestamptz '2026-12-01')) / 3600 + 12;
  if now_all - was > hours * an_hour then
    update public.hs_heroes set refused = refused + 1 where id = me.id;
    return '{"ok":false,"why":"too fast"}';
  end if;
  foreach k in array public.hs_skills() loop
    v := pg_catalog.floor(coalesce((sent -> 'xp' ->> k)::numeric, 0));
    if v > 0 then
      insert into public.hs_scores (hero, board, score, shown) values (me.id, k, v, not me.hidden)
      on conflict (hero, board) do update set score = excluded.score, at = pg_catalog.now() where public.hs_scores.score < excluded.score;
    end if;
  end loop;
  insert into public.hs_scores (hero, board, score, tie, shown) values (me.id, 'overall', levels, now_all, not me.hidden)
  on conflict (hero, board) do update set score = excluded.score, tie = excluded.tie, at = pg_catalog.now() where (public.hs_scores.score, public.hs_scores.tie) < (excluded.score, excluded.tie);
  -- this week: somebody who has just joined starts from what they have now
  if me.week is distinct from monday then
    me.week := monday; me.week_from := case when me.posted is null then now_all else was end;
    delete from public.hs_scores s where s.hero = me.id and (s.board like 'week:%' and s.board < 'week:' || pg_catalog.to_char(monday - 7, 'YYYY-MM-DD') or s.board like 'climb:%' and s.board < 'climb:' || pg_catalog.to_char(monday - 7, 'YYYY-MM-DD'));
  end if;
  v := pg_catalog.floor(greatest(now_all - me.week_from, 0));
  if v > 0 then
    insert into public.hs_scores (hero, board, score, shown) values (me.id, public.hs_board('week'), v, not me.hidden)
    on conflict (hero, board) do update set score = excluded.score, at = pg_catalog.now() where public.hs_scores.score < excluded.score;
  end if;
  if pg_catalog.jsonb_typeof(sent -> 'more') = 'object' then
    for b in select pg_catalog.jsonb_object_keys(sent -> 'more') loop
      continue when public.hs_cap(b) is null;
      begin v := pg_catalog.floor((sent -> 'more' ->> b)::numeric); exception when others then continue; end;
      continue when v is null or v <= 0 or v > public.hs_cap(b);
      -- nobody climbs far past what they can fight
      continue when b = 'trials' and v > fights + 20;
      insert into public.hs_scores (hero, board, score, shown) values (me.id, b, v, not me.hidden)
      on conflict (hero, board) do update set score = excluded.score, at = pg_catalog.now() where public.hs_scores.score < excluded.score;
    end loop;
  end if;
  -- the tower, since Monday. Last week's is taken for one more day, for somebody who was still on the stairs at midnight
  if sent -> 'climb' ->> 'floor' ~ '^[0-9]{1,3}$' then
    v := (sent -> 'climb' ->> 'floor')::bigint; b := sent -> 'climb' ->> 'week';
    if v between 1 and least(100, fights + 20) and (b = pg_catalog.to_char(monday, 'YYYY-MM-DD') or b = pg_catalog.to_char(monday - 7, 'YYYY-MM-DD') and pg_catalog.now() at time zone 'utc' < monday + interval '1 day') then
      insert into public.hs_scores (hero, board, score, shown) values (me.id, 'climb:' || b, v, not me.hidden)
      on conflict (hero, board) do update set score = excluded.score, at = pg_catalog.now() where public.hs_scores.score < excluded.score;
    end if;
  end if;
  -- the harder ways to play have boards of their own. A hero who loses a rule stays where they had got to
  if sent ? 'rules' then
    me.rules := public.hs_rules(sent ->> 'rules', me.rules);
    for b in select x.r from pg_catalog.unnest(pg_catalog.string_to_array(me.rules, ',') || case when me.rules = 'fierce,one,self' then array['starless'] else '{}' end) x (r) where x.r <> '' loop
      insert into public.hs_scores (hero, board, score, tie, shown) values (me.id, b, levels, now_all, not me.hidden)
      on conflict (hero, board) do update set score = excluded.score, tie = excluded.tie, at = pg_catalog.now() where (public.hs_scores.score, public.hs_scores.tie) < (excluded.score, excluded.tie);
    end loop;
  end if;
  update public.hs_heroes h set posted = pg_catalog.now(), rules = me.rules, team = case when sent ? 'team' then public.hs_team(sent -> 'team') else h.team end, week = me.week, week_from = me.week_from, look = pg_catalog.jsonb_build_object(
    'skin', least(greatest(coalesce((pg_catalog.substring(sent -> 'look' ->> 'skin', '^[0-9]{1,3}$'))::int, 1), 0), 99),
    'frame', coalesce(pg_catalog.substring(sent -> 'look' ->> 'frame', '^[a-z_0-9]{1,24}$'), 'plain'),
    'title', coalesce(pg_catalog.substring(sent -> 'look' ->> 'title', '^[A-Za-z0-9 ’'',.-]{1,40}$'), ''))
    || case when coalesce(me.rules, '') <> '' then pg_catalog.jsonb_build_object('rules', me.rules) else '{}' end
    || case when sent ->> 'fell' ~ '^[A-Za-z0-9 ’'',.-]{1,40}$' and not coalesce(me.rules, '') ~ 'one' then pg_catalog.jsonb_build_object('fell', sent ->> 'fell') else '{}' end where h.id = me.id;
  return '{"ok":true}';
end $$;

-- fifty places on one board, starting from a place, and where you are on it
create or replace function public.read_board(board text, start int default 1, key text default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me bigint := case when key is null then null else public.hs_who(key) end;
  first int := least(greatest(coalesce(start, 1), 1), 100000);
  b text := public.hs_board(board);
  mine public.hs_scores%rowtype;
begin
  if me is not null then select * into mine from public.hs_scores s where s.board = b and s.hero = me; end if;
  return pg_catalog.jsonb_build_object(
    'all', (select pg_catalog.count(*) from public.hs_scores s where s.board = b and s.shown),
    'me', case when mine.hero is not null then pg_catalog.jsonb_build_object('rank', case when mine.shown then public.hs_rank(b, me) end, 'score', mine.score, 'tie', mine.tie,
      -- the next hero to catch
      'ahead', (select pg_catalog.jsonb_build_object('name', h.name, 'score', a.score, 'tie', a.tie) from (select * from public.hs_scores s where s.board = b and s.shown and (s.score, s.tie) > (mine.score, mine.tie) order by s.score, s.tie, s.at desc limit 1) a join public.hs_heroes h on h.id = a.hero)) end,
    'rows', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('rank', r.n, 'name', r.name, 'look', r.look, 'score', r.score, 'tie', r.tie, 'you', r.hero is not distinct from me) order by r.n) from (
      select first - 1 + pg_catalog.row_number() over (order by s.score desc, s.tie desc, s.at, s.hero) as n, s.hero, s.score, s.tie, h.name, h.look
      from (select * from public.hs_scores x where x.board = b and x.shown order by x.score desc, x.tie desc, x.at, x.hero offset first - 1 limit 50) s
      join public.hs_heroes h on h.id = s.hero) r), '[]'));
end $$;

-- the same board with only you and the names you ask for on it, up to fifty
create or replace function public.read_friends(board text, names jsonb, key text default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me bigint := case when key is null then null else public.hs_who(key) end;
  b text := public.hs_board(board);
begin
  if pg_catalog.jsonb_typeof(names) is distinct from 'array' then names := '[]'; end if;
  return pg_catalog.jsonb_build_object('rows', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('rank', r.n, 'name', r.name, 'look', r.look, 'score', r.score, 'tie', r.tie, 'you', r.id is not distinct from me) order by r.n) from (
    select pg_catalog.row_number() over (order by coalesce(s.score, 0) desc, coalesce(s.tie, 0) desc, s.at, h.id) as n, h.id, h.name, h.look, coalesce(s.score, 0) as score, coalesce(s.tie, 0) as tie
    from public.hs_heroes h left join public.hs_scores s on s.hero = h.id and s.board = b
    where not h.hidden and (h.id = me or h.plain in (select public.hs_plain(x.value) from pg_catalog.jsonb_array_elements_text(names) with ordinality x (value, i) where x.i <= 50))) r), '[]'));
end $$;

-- everything one hero has scored, with their place on every board
create or replace function public.read_hero(name text) returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('name', h.name, 'look', h.look, 'joined', h.joined, 'posted', h.posted,
    'scores', (select pg_catalog.jsonb_object_agg(pg_catalog.split_part(s.board, ':', 1), pg_catalog.jsonb_build_array(s.score, public.hs_rank(s.board, h.id), s.tie)) from public.hs_scores s where s.hero = h.id and (s.board not like '%:%' or s.board in (public.hs_board('week'), public.hs_board('climb')))))
  from public.hs_heroes h where h.plain = public.hs_plain(read_hero.name) and not h.hidden
$$;

-- the tower's week: how many are on the stairs, and where somebody came in the week before
create or replace function public.read_climb(key text default null) returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('week', pg_catalog.substr(public.hs_board('climb'), 7), 'all', (select pg_catalog.count(*) from public.hs_scores s where s.board = public.hs_board('climb') and s.shown),
    'last', (select pg_catalog.jsonb_build_object('rank', public.hs_rank(s.board, s.hero), 'floor', s.score, 'all', (select pg_catalog.count(*) from public.hs_scores x where x.board = s.board and x.shown))
      from public.hs_scores s where s.board = public.hs_board('lastclimb') and s.shown and s.hero = public.hs_who(read_climb.key)))
$$;

-- the pets of the heroes who are asked for, up to fifty of them
create or replace function public.read_teams(names jsonb) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name', h.name, 'look', h.look, 'team', h.team) order by h.name), '[]')
  from public.hs_heroes h where h.team is not null and not h.hidden and pg_catalog.jsonb_typeof(names) = 'array'
    and h.plain in (select public.hs_plain(x.value) from pg_catalog.jsonb_array_elements_text(case when pg_catalog.jsonb_typeof(names) = 'array' then names else '[]' end) with ordinality x (value, i) where x.i <= 50)
$$;

-- five different players have to say so before a name is taken down to be looked at
create or replace function public.report_name(key text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me bigint := public.hs_who(key); who public.hs_heroes%rowtype;
begin
  if me is null then return '{"ok":false,"why":"Join the Hi Scores first"}'; end if;
  select * into who from public.hs_heroes h where h.plain = public.hs_plain(report_name.name);
  if not found or who.id = me then return '{"ok":false,"why":"There is nobody of that name"}'; end if;
  insert into public.hs_reports (about, by_hero) values (who.id, me) on conflict do nothing;
  if not who.trusted and not who.hidden and (select pg_catalog.count(*) from public.hs_reports r join public.hs_heroes h on h.id = r.by_hero where r.about = who.id and h.posted is not null and h.joined < pg_catalog.now() - interval '1 day') >= 5 then
    update public.hs_heroes set hidden = true where id = who.id;
  end if;
  return '{"ok":true}';
end $$;

-- takes a player off the boards and forgets them
create or replace function public.leave_hiscores(key text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.hs_heroes where secret = public.hs_print(key);
  return '{"ok":true}';
end $$;

-- hiding somebody, or showing them again, does the same to their scores
create or replace function public.hs_show() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.hs_scores set shown = not new.hidden where hero = new.id;
  return new;
end $$;
create or replace trigger hs_show after update of hidden on public.hs_heroes for each row when (old.hidden is distinct from new.hidden) execute function public.hs_show();

-- ---------------------------------------------------------------- who may call what
revoke execute on all functions in schema public from public;
revoke execute on function public.hs_plain(text), public.hs_name_wrong(text), public.hs_print(text), public.hs_who(text), public.hs_level(bigint), public.hs_rank(text, bigint), public.hs_skills(), public.hs_cap(text), public.hs_board(text), public.hs_show(), public.hs_rules(text, text), public.hs_team(jsonb) from anon, authenticated;
grant execute on function public.join_hiscores(text, text), public.post_scores(text, jsonb), public.read_board(text, int, text), public.read_friends(text, jsonb, text), public.read_hero(text), public.read_climb(text), public.read_teams(jsonb), public.report_name(text, text), public.leave_hiscores(text) to anon, authenticated;
grant usage on schema public to anon, authenticated;
-- tells the web address about the functions straight away
notify pgrst, 'reload schema';
