-- Starmend: clan wars. Two clans work against each other for a week, on three fronts. Goes in after clans.sql, which it builds on.
--
-- It is safe to run again: no war and no trophy is lost.
--
-- What counts is the same work that is counted for the clan's tasks, in the same careful way. It is shared out over everybody who has been about,
-- so three friends can beat twenty. When nobody else is looking for a war, a house clan takes their place. The game always says so.

create table if not exists public.wa_wars (
  id bigint generated always as identity primary key,
  a bigint references public.cl_clans (id) on delete set null,
  b bigint references public.cl_clans (id) on delete set null,   -- nobody, for a house clan
  a_name text not null, a_badge smallint not null, a_colour smallint not null, a_size int not null,
  b_name text not null, b_badge smallint not null, b_colour smallint not null, b_size int not null,
  house numeric[],                        -- what a house clan does on each front in a week
  begins timestamptz not null,
  ends timestamptz not null,
  settled timestamptz,
  scores jsonb,                           -- [[ours, theirs], ...] as `a` sees it, once it is over
  won smallint                            -- 1 for a, 2 for b, 0 for neither
);
create index if not exists wa_a on public.wa_wars (a, ends);
create index if not exists wa_b on public.wa_wars (b, ends);
create table if not exists public.wa_help (
  war bigint not null references public.wa_wars (id) on delete cascade,
  hero bigint not null references public.hs_heroes (id) on delete cascade,
  front smallint not null,
  day date not null,
  side smallint not null,
  raw numeric not null default 0,         -- a hundred is about half an hour's work
  primary key (war, hero, front, day)
);
create table if not exists public.wa_looking (clan bigint primary key references public.cl_clans (id) on delete cascade, since timestamptz not null);
create table if not exists public.wa_asks (
  id bigint generated always as identity primary key,
  asker bigint not null references public.cl_clans (id) on delete cascade,
  asked bigint not null references public.cl_clans (id) on delete cascade,
  made timestamptz not null,
  declined timestamptz,
  unique (asker, asked)
);
alter table public.wa_wars enable row level security;
alter table public.wa_help enable row level security;
alter table public.wa_looking enable row level security;
alter table public.wa_asks enable row level security;
revoke all on public.wa_wars, public.wa_help, public.wa_looking, public.wa_asks from anon, authenticated;

-- gathering, making and fighting
create or replace function public.wa_front(stat text) returns int language sql immutable set search_path = '' as $$
  select case when p.stat in ('kills', 'bosses', 'dungeons', 'contracts') then 3 when p.stat in ('harvests', 'did:thieving') then 1 when p.stat in ('did:minstrelsy', 'did:cartography') then 2 else p.lot end from public.cl_pool() p where p.stat = wa_front.stat
$$;
-- after about five hours' work in a day on one front, the rest counts for a quarter: nobody has to stay up all night
create or replace function public.wa_worth(raw numeric) returns numeric language sql immutable set search_path = '' as $$ select least(raw, 1000) + greatest(raw - 1000, 0) / 4 $$;
-- how much each hero has to do to share the chest: about an hour and a half's work in the week
create or replace function public.wa_need() returns int language sql immutable set search_path = '' as $$ select 300 $$;
create or replace function public.wa_lock() returns void language sql set search_path = '' as $$ select pg_advisory_xact_lock(730114) $$;
create or replace function public.wa_house() returns table (no int, name text, badge int, colour int) language sql immutable set search_path = '' as $$ values
  (0, 'The Rusty Buckets', 18, 9), (1, 'The Late Risers', 6, 6), (2, 'The Odd Socks', 16, 8), (3, 'The Second Helpings', 7, 1), (4, 'The Polite Wolves', 4, 10), (5, 'The Loud Geese', 2, 11), (6, 'The Left Boots', 12, 3), (7, 'The Rainy Tuesdays', 14, 5)
$$;

-- what each side has done on each front, for each of their people who have been about
create or replace function public.wa_score(w public.wa_wars) returns jsonb language sql stable set search_path = '' as $$
  with done as (select h.side, h.front, sum(public.wa_worth(h.raw)) as n from public.wa_help h where h.war = w.id group by h.side, h.front),
    size as (select q.side, greatest(case q.side when 1 then w.a_size else w.b_size end, (select count(distinct h.hero)::int from public.wa_help h where h.war = w.id and h.side = q.side and h.raw >= 1)) as n from (values (1), (2)) q (side)),
    gone as (select greatest(0, least(1, extract(epoch from public.cl_now() - w.begins) / extract(epoch from w.ends - w.begins))) as t)
  select jsonb_agg(jsonb_build_array(
    round(coalesce((select d.n from done d where d.side = 1 and d.front = f), 0) / (select s.n from size s where s.side = 1)),
    round(case when w.house is not null then w.house[f] * (select t from gone) else coalesce((select d.n from done d where d.side = 2 and d.front = f), 0) / (select s.n from size s where s.side = 2) end)) order by f)
  from generate_series(1, 3) f
$$;
create or replace function public.wa_now(the_clan bigint) returns public.wa_wars language sql stable set search_path = '' as $$
  select w.* from public.wa_wars w where the_clan in (w.a, w.b) and w.ends > public.cl_now() order by w.id limit 1
$$;
create or replace function public.wa_begin(x bigint, y bigint) returns void language plpgsql set search_path = '' as $$
declare p public.cl_clans%rowtype; q public.cl_clans%rowtype; t timestamptz := public.cl_now(); luck numeric; form int; hard numeric[]; k numeric;
begin
  select * into p from public.cl_clans c where c.id = x;
  if y is null then
    -- one they have not met lately, and about as good as they are: a little better each time it loses, and a little worse each time it wins
    select g.name, g.badge, g.colour into q.name, q.badge, q.colour from public.wa_house() g where g.name not in (select w.b_name from public.wa_wars w where w.a = x and w.house is not null order by w.id desc limit 4) order by md5(x || ':' || g.no || ':' || t::text) limit 1;
    select coalesce(sum(case w.won when 1 then 1 when 2 then -1 else 0 end), 0) into form from public.wa_wars w where w.a = x and w.house is not null and w.settled is not null;
    luck := 1050 * greatest(0.4, least(3, 1 + 0.18 * form));
    for i in 1..3 loop k := (array[0.62, 1, 1.38])[1 + mod(i + floor(random() * 3)::int, 3)]; hard := hard || round(luck * k); end loop;
  else select * into q from public.cl_clans c where c.id = y; end if;
  insert into public.wa_wars (a, b, a_name, a_badge, a_colour, a_size, b_name, b_badge, b_colour, b_size, house, begins, ends)
    values (x, y, p.name, p.badge, p.colour, public.cl_size(x), q.name, q.badge, q.colour, case when y is null then public.cl_size(x) else public.cl_size(y) end, hard, t, t + interval '7 days');
  delete from public.wa_looking l where l.clan in (x, y);
  delete from public.wa_asks r where r.asker in (x, y) or r.asked in (x, y);
end $$;
-- counts up a war that is over, and finds somebody for a clan that has looked for long enough
create or replace function public.wa_tick(the_clan bigint) returns void language plpgsql set search_path = '' as $$
declare w public.wa_wars%rowtype; s jsonb; one int; two int; t timestamptz := public.cl_now();
begin
  if exists (select 1 from public.wa_wars x where the_clan in (x.a, x.b) and x.settled is null and x.ends <= t) then
    perform public.wa_lock();
    for w in select * from public.wa_wars x where the_clan in (x.a, x.b) and x.settled is null and x.ends <= t for update loop
      s := public.wa_score(w);
      select count(*) filter (where (f ->> 0)::numeric > (f ->> 1)::numeric), count(*) filter (where (f ->> 0)::numeric < (f ->> 1)::numeric) into one, two from jsonb_array_elements(s) f;
      update public.wa_wars x set settled = t, scores = s, won = case when one > two then 1 when two > one then 2 else 0 end where x.id = w.id;
      if w.a is not null then perform public.cl_score(w.a, case when one > two then case when w.house is null then 60 else 30 end when one = two then 20 else 10 end); end if;
      if w.b is not null then perform public.cl_score(w.b, case when two > one then 60 when one = two then 20 else 10 end); end if;
    end loop;
  end if;
  if exists (select 1 from public.wa_looking l where l.clan = the_clan and l.since < t - interval '12 hours') then
    perform public.wa_lock();
    if exists (select 1 from public.wa_looking l where l.clan = the_clan) and (public.wa_now(the_clan)).id is null then perform public.wa_begin(the_clan, null); end if;
  end if;
end $$;
-- puts what somebody has just done towards the war their clan is in. Work from before it began is left out, by how much of the time that was
create or replace function public.wa_count(me bigint, the_clan bigint, gains jsonb, share numeric, since timestamptz) returns void language plpgsql set search_path = '' as $$
declare w public.wa_wars%rowtype; t timestamptz := public.cl_now(); part numeric := 1; which int;
begin
  w := public.wa_now(the_clan);
  if w.id is null or since is null then return; end if;
  which := case when w.a = the_clan then 1 else 2 end;
  -- nobody fights on both sides
  if exists (select 1 from public.wa_help h where h.war = w.id and h.hero = me and h.side <> which) then return; end if;
  if since < w.begins then part := extract(epoch from t - w.begins) / greatest(1, extract(epoch from t - since)); end if;
  insert into public.wa_help (war, hero, front, day, side, raw)
    select w.id, me, q.front, public.cl_today(), which, q.n from (select public.wa_front(g.key) as front, sum(floor(g.value::numeric * share) * part * 100 / p.each) as n from jsonb_each_text(gains) g join public.cl_pool() p on p.stat = g.key group by 1) q where q.n > 0
    on conflict (war, hero, front, day) do update set raw = public.wa_help.raw + excluded.raw;
end $$;

-- a war as one of the two sees it
create or replace function public.wa_side(me bigint, the_clan bigint, w public.wa_wars) returns jsonb language plpgsql stable set search_path = '' as $$
declare s jsonb := coalesce(w.scores, public.wa_score(w)); first boolean := w.a is not distinct from the_clan; mine jsonb;
begin
  select jsonb_agg(coalesce((select round(sum(public.wa_worth(h.raw))) from public.wa_help h where h.war = w.id and h.hero = me and h.front = f), 0) order by f) into mine from generate_series(1, 3) f;
  return jsonb_build_object('id', w.id, 'house', w.house is not null, 'begins', extract(epoch from w.begins) * 1000, 'ends', extract(epoch from w.ends) * 1000, 'need', public.wa_need(), 'mine', mine,
    'us', case when first then jsonb_build_array(w.a_name, w.a_badge, w.a_colour, w.a_size) else jsonb_build_array(w.b_name, w.b_badge, w.b_colour, w.b_size) end,
    'them', case when first then jsonb_build_array(w.b_name, w.b_badge, w.b_colour, w.b_size) else jsonb_build_array(w.a_name, w.a_badge, w.a_colour, w.a_size) end,
    'fronts', case when first then s else (select jsonb_agg(jsonb_build_array(f -> 1, f -> 0) order by i) from jsonb_array_elements(s) with ordinality q (f, i)) end,
    'won', case when w.settled is null then null when w.won = 0 then 0 when (w.won = 1) = first then 1 else -1 end);
end $$;
create or replace function public.wa_view(me bigint, the_clan bigint) returns jsonb language plpgsql set search_path = '' as $$
declare w public.wa_wars%rowtype; t timestamptz := public.cl_now(); l public.wa_wars%rowtype;
begin
  perform public.wa_tick(the_clan);
  w := public.wa_now(the_clan);
  select * into l from public.wa_wars x where the_clan in (x.a, x.b) and x.settled is not null order by x.ends desc, x.id desc limit 1;
  return jsonb_build_object(
    'looking', (select extract(epoch from k.since) * 1000 from public.wa_looking k where k.clan = the_clan),
    'now', case when w.id is not null then public.wa_side(me, the_clan, w) || jsonb_build_object('top', (select coalesce(jsonb_agg(jsonb_build_object('name', q.name, 'look', q.look, 'n', round(q.n), 'you', q.id = me) order by q.n desc, q.id), '[]')
      from (select h.id, h.name, h.look, sum(public.wa_worth(x.raw)) as n from public.wa_help x join public.hs_heroes h on h.id = x.hero where x.war = w.id and x.side = case when w.a = the_clan then 1 else 2 end group by h.id order by n desc limit 20) q)) end,
    'last', case when l.id is not null then public.wa_side(me, the_clan, l) end,
    'asked', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', c.name, 'badge', c.badge, 'colour', c.colour, 'members', (select count(*) from public.cl_members m where m.clan = c.id)) order by r.id) from public.wa_asks r join public.cl_clans c on c.id = r.asker and not c.hidden where r.asked = the_clan and r.declined is null and r.made > t - interval '3 days'), '[]'),
    'asking', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', c.name, 'badge', c.badge, 'colour', c.colour, 'no', r.declined is not null) order by r.id) from public.wa_asks r join public.cl_clans c on c.id = r.asked where r.asker = the_clan and coalesce(r.declined + interval '2 days', r.made + interval '3 days') > t), '[]'),
    'record', (select jsonb_build_array(count(*) filter (where x.won = case when x.a = the_clan then 1 else 2 end), count(*) filter (where x.won = 0), count(*) filter (where x.won = case when x.a = the_clan then 2 else 1 end)) from public.wa_wars x where the_clan in (x.a, x.b) and x.settled is not null),
    'trophies', coalesce((select jsonb_agg(public.wa_side(me, the_clan, q.x) - array['mine', 'us', 'need', 'begins'] order by (q.x).ends desc) from (select x from public.wa_wars x where the_clan in (x.a, x.b) and x.settled is not null order by x.ends desc limit 24) q), '[]'));
end $$;
-- chests for everybody who helped, better for the winners, and best of all for taking all three from real people
create or replace function public.wa_chests(me bigint) returns setof jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', 'w:' || w.id, 'won', w.won = h.side, 'tier', case when w.won = h.side then case when w.house is null then 4 else 3 end + case when (select count(*) from jsonb_array_elements(w.scores) f where case when h.side = 1 then (f ->> 0)::numeric > (f ->> 1)::numeric else (f ->> 1)::numeric > (f ->> 0)::numeric end) = 3 then 1 else 0 end when w.won = 0 then 3 else 2 end)
  from (select x.war, x.side, sum(public.wa_worth(x.raw)) as n from public.wa_help x where x.hero = me group by x.war, x.side) h join public.wa_wars w on w.id = h.war
  where w.settled is not null and w.ends > public.cl_now() - interval '14 days' and h.n >= public.wa_need()
$$;

-- ---------------------------------------------------------------- what the game calls. All of it is for the leader
create or replace function public.wa_lead(key text) returns bigint language sql stable set search_path = '' as $$ select m.clan from public.cl_members m where m.hero = public.hs_who(key) and m.leader $$;
-- looks for another clan that is looking. With `house`, takes on a house clan straight away; with `stop`, stops looking
create or replace function public.find_war(key text, house boolean default false, stop boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c bigint := public.wa_lead(key); other bigint; size int;
begin
  if c is null then return '{"ok":false,"why":"Only the leader can do that"}'; end if;
  perform public.wa_lock();
  perform public.wa_tick(c);
  if (public.wa_now(c)).id is not null then return public.cl_state(public.hs_who(key)); end if;
  if stop then delete from public.wa_looking l where l.clan = c; return public.cl_state(public.hs_who(key)); end if;
  if house then perform public.wa_begin(c, null); return public.cl_state(public.hs_who(key)); end if;
  size := public.cl_size(c);
  -- the one nearest in size, and not the same one as last time if there is any other
  select l.clan into other from public.wa_looking l where l.clan <> c and (public.wa_now(l.clan)).id is null
    order by exists (select 1 from public.wa_wars w where w.ends > public.cl_now() - interval '10 days' and ((w.a = c and w.b = l.clan) or (w.b = c and w.a = l.clan))), abs(public.cl_size(l.clan) - size), l.since limit 1;
  if other is not null then perform public.wa_begin(other, c);
  else insert into public.wa_looking (clan, since) values (c, public.cl_now()) on conflict do nothing; end if;
  return public.cl_state(public.hs_who(key));
end $$;
create or replace function public.ask_war(key text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c bigint := public.wa_lead(key); o public.cl_clans%rowtype; t timestamptz := public.cl_now();
begin
  if c is null then return '{"ok":false,"why":"Only the leader can do that"}'; end if;
  select * into o from public.cl_clans x where x.plain = public.hs_plain(ask_war.name) and not x.hidden;
  if not found or o.id = c then return '{"ok":false,"why":"There is no other clan of that name"}'; end if;
  perform public.wa_lock();
  if (public.wa_now(c)).id is not null then return '{"ok":false,"why":"You are in the middle of a war"}'; end if;
  if (public.wa_now(o.id)).id is not null then return jsonb_build_object('ok', false, 'why', o.name || ' are in the middle of a war. Try again when it is over'); end if;
  -- they asked first: that is a yes
  if exists (select 1 from public.wa_asks r where r.asker = o.id and r.asked = c and r.declined is null and r.made > t - interval '3 days') then perform public.wa_begin(o.id, c); return public.cl_state(public.hs_who(key)); end if;
  if exists (select 1 from public.wa_asks r where r.asker = c and r.asked = o.id and r.declined > t - interval '2 days') then return jsonb_build_object('ok', false, 'why', o.name || ' said not this week'); end if;
  if (select count(*) from public.wa_asks r where r.asker = c and r.declined is null and r.made > t - interval '3 days' and r.asked <> o.id) >= 3 then return '{"ok":false,"why":"You have asked three clans already. Give them time to answer"}'; end if;
  if (select count(*) from public.wa_asks r where r.asked = o.id and r.declined is null and r.made > t - interval '3 days') >= 10 then return jsonb_build_object('ok', false, 'why', o.name || ' have a lot of people asking just now'); end if;
  insert into public.wa_asks (asker, asked, made) values (c, o.id, t) on conflict (asker, asked) do update set made = excluded.made, declined = null;
  return public.cl_state(public.hs_who(key));
end $$;
-- yes or no from the clan that was asked; the one that asked can only take it back
create or replace function public.answer_war(key text, id bigint, yes boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c bigint := public.wa_lead(key); r public.wa_asks%rowtype; t timestamptz := public.cl_now();
begin
  if c is null then return '{"ok":false,"why":"Only the leader can do that"}'; end if;
  perform public.wa_lock();
  select * into r from public.wa_asks x where x.id = answer_war.id and c in (x.asker, x.asked) and x.declined is null and x.made > t - interval '3 days' for update;
  if not found then return '{"ok":false,"why":"They are not asking any more"}'; end if;
  if r.asker = c then
    if yes then return '{"ok":false,"why":"They have to say yes, not you"}'; end if;
    delete from public.wa_asks x where x.id = r.id;
  elsif not yes then update public.wa_asks x set declined = t where x.id = r.id;
  else
    if (public.wa_now(c)).id is not null or (public.wa_now(r.asker)).id is not null then return '{"ok":false,"why":"One of you is in the middle of a war"}'; end if;
    perform public.wa_begin(r.asker, c);
  end if;
  return public.cl_state(public.hs_who(key));
end $$;

revoke execute on all functions in schema public from public;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, p.proname as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (p.proname like 'wa\_%' or p.proname in ('find_war', 'ask_war', 'answer_war')) loop
    execute format(case when f.name like 'wa\_%' then 'revoke execute on function %s from public, anon, authenticated' else 'grant execute on function %s to anon, authenticated' end, f.sig);
  end loop;
end $$;
notify pgrst, 'reload schema';
