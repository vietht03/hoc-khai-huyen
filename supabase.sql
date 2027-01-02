-- Học thuộc Khải Huyền: DB dùng chung cho tổ.
-- Dán cả tệp này vào Supabase > SQL Editor rồi nhấn Run (chạy lại nhiều lần không mất dữ liệu).
-- Các bảng bị khóa hoàn toàn với bên ngoài; trang web chỉ gọi được các hàm to_* ở dưới.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.kh_groups (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  pin_hash text not null,
  fails int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.kh_members (
  id bigint generated always as identity primary key,
  group_id bigint not null references public.kh_groups on delete cascade,
  name text not null,
  name_key text not null,
  pin_hash text not null,
  state jsonb not null default '{}',
  p1 int not null default 0,
  p2 int not null default 0,
  p3 int not null default 0,
  finished_at timestamptz,
  fails int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now(),
  unique (group_id, name_key)
);
create table if not exists public.kh_sessions (
  token_hash text primary key,
  member_id bigint not null references public.kh_members on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists kh_sessions_member on public.kh_sessions (member_id);

alter table public.kh_groups enable row level security;
alter table public.kh_members enable row level security;
alter table public.kh_sessions enable row level security;
revoke all on public.kh_groups, public.kh_members, public.kh_sessions from public, anon, authenticated;

create or replace function public.kh_hash(t text) returns text
language sql immutable set search_path = '' as
$$ select encode(extensions.digest(coalesce(t, ''), 'sha256'), 'hex') $$;

create or replace function public.kh_key(t text) returns text
language sql immutable set search_path = '' as
$$ select lower(normalize(regexp_replace(btrim(coalesce(t, '')), '\s+', ' ', 'g'), NFC)) $$;

create or replace function public.kh_member(t text) returns bigint
language sql stable security definer set search_path = '' as
$$ select member_id from public.kh_sessions where token_hash = public.kh_hash(t) $$;

-- Lập tổ mới, trả về mã tổ.
create or replace function public.to_create(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea;
begin
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 60 then return json_build_object('error', 'name'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{6,12}$' then return json_build_object('error', 'leadpin'); end if;
  loop
    b := extensions.gen_random_bytes(6);
    select string_agg(substr(abc, 1 + get_byte(b, i) % 31, 1), '') into c from generate_series(0, 5) i;
    begin
      insert into public.kh_groups (code, name, pin_hash) values (c, btrim(p_name), extensions.crypt(p_pin, extensions.gen_salt('bf', 8)));
      return json_build_object('code', c);
    exception when unique_violation then null;
    end;
  end loop;
end $$;

-- Vào tổ: tên mới thì ghi danh, tên đã có thì phải đúng PIN. Sai 8 lần khóa 15 phút.
create or replace function public.to_join(p_code text, p_name text, p_pin text) returns json
language plpgsql security definer set search_path = '' as $$
declare g public.kh_groups; m public.kh_members; t text;
begin
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 60 then return json_build_object('error', 'name'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4,12}$' then return json_build_object('error', 'pin'); end if;
  select * into g from public.kh_groups where code = upper(btrim(p_code)) for update;
  if not found then return json_build_object('error', 'code'); end if;
  select * into m from public.kh_members where group_id = g.id and name_key = public.kh_key(p_name) for update;
  if found then
    if m.locked_until > now() then return json_build_object('error', 'locked'); end if;
    if extensions.crypt(p_pin, m.pin_hash) <> m.pin_hash then
      update public.kh_members set fails = case when fails >= 7 then 0 else fails + 1 end,
        locked_until = case when fails >= 7 then now() + interval '15 minutes' end where id = m.id;
      return json_build_object('error', 'wrong');
    end if;
    update public.kh_members set fails = 0, locked_until = null where id = m.id;
  else
    if (select count(*) from public.kh_members where group_id = g.id) >= 300 then return json_build_object('error', 'full'); end if;
    insert into public.kh_members (group_id, name, name_key, pin_hash)
      values (g.id, btrim(p_name), public.kh_key(p_name), extensions.crypt(p_pin, extensions.gen_salt('bf', 8))) returning * into m;
  end if;
  t := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.kh_sessions (token_hash, member_id) values (public.kh_hash(t), m.id);
  return json_build_object('token', t, 'name', m.name);
end $$;

-- Lấy tiến độ của mình và danh sách người đã hoàn thành trong tổ.
create or replace function public.to_pull(p_token text) returns json
language plpgsql security definer set search_path = '' as $$
declare i bigint := public.kh_member(p_token); m public.kh_members; g public.kh_groups;
begin
  if i is null then return json_build_object('error', 'token'); end if;
  select * into m from public.kh_members where id = i;
  select * into g from public.kh_groups where id = m.group_id;
  return json_build_object('state', m.state, 'name', m.name, 'group', g.name, 'code', g.code, 'book',
    (select coalesce(json_agg(json_build_object('name', x.name, 'at', x.finished_at) order by x.finished_at), '[]'::json)
     from public.kh_members x where x.group_id = g.id and x.finished_at is not null));
end $$;

-- Lưu tiến độ của mình.
create or replace function public.to_push(p_token text, p_state jsonb) returns json
language plpgsql security definer set search_path = '' as $$
declare i bigint := public.kh_member(p_token); a int; b int; c int;
begin
  if i is null then return json_build_object('error', 'token'); end if;
  if jsonb_typeof(p_state) is distinct from 'object' or octet_length(p_state::text) > 100000
     or jsonb_typeof(p_state->'e2') is distinct from 'object' or jsonb_typeof(p_state->'v') is distinct from 'object'
  then return json_build_object('error', 'state'); end if;
  a := case when coalesce(p_state->>'e1', '') <> '' then 22
            when jsonb_typeof(p_state->'best1') = 'number' then greatest(0, least(22, (p_state->>'best1')::numeric))::int else 0 end;
  select count(*) into b from jsonb_each(p_state->'e2') e where e.key ~ '^([1-9]|1[0-9]|2[0-2])$'
    and case when jsonb_typeof(e.value) = 'number' then (e.value #>> '{}')::numeric >= 90 else false end;
  select count(*) into c from jsonb_object_keys(p_state->'v') k where k ~ '^([1-9]|1[0-9]|2[0-2]):[1-9][0-9]?$';
  update public.kh_members set state = p_state, p1 = a, p2 = b, p3 = least(c, 405), updated_at = now(),
    finished_at = coalesce(finished_at, case when coalesce(p_state->>'e1', '') <> '' and b = 22 and c >= 405
      and jsonb_typeof(p_state->'book') = 'array' and p_state->'book' <> '[]'::jsonb then now() end)
    where id = i;
  return json_build_object('ok', true);
end $$;

create or replace function public.to_leave(p_token text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.kh_sessions where token_hash = public.kh_hash(p_token);
  return json_build_object('ok', true);
end $$;

-- Tổ trưởng xem cả tổ; truyền thêm p_member và p_new_pin để đặt lại PIN cho người quên.
create or replace function public.to_lead(p_code text, p_pin text, p_member bigint default null, p_new_pin text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare g public.kh_groups;
begin
  select * into g from public.kh_groups where code = upper(btrim(p_code)) for update;
  if not found then return json_build_object('error', 'code'); end if;
  if g.locked_until > now() then return json_build_object('error', 'locked'); end if;
  if extensions.crypt(coalesce(p_pin, ''), g.pin_hash) <> g.pin_hash then
    update public.kh_groups set fails = case when fails >= 7 then 0 else fails + 1 end,
      locked_until = case when fails >= 7 then now() + interval '15 minutes' end where id = g.id;
    return json_build_object('error', 'wrong');
  end if;
  update public.kh_groups set fails = 0, locked_until = null where id = g.id;
  if p_member is not null then
    if coalesce(p_new_pin, '') !~ '^[0-9]{4,12}$' then return json_build_object('error', 'pin'); end if;
    update public.kh_members set pin_hash = extensions.crypt(p_new_pin, extensions.gen_salt('bf', 8)), fails = 0, locked_until = null
      where id = p_member and group_id = g.id;
    if not found then return json_build_object('error', 'name'); end if;
    delete from public.kh_sessions where member_id = p_member;
  end if;
  return json_build_object('group', g.name, 'code', g.code, 'members',
    (select coalesce(json_agg(json_build_object('id', m.id, 'name', m.name, 'p1', m.p1, 'p2', m.p2, 'p3', m.p3, 'at', m.updated_at)
      order by m.p1 + m.p2 + m.p3 desc, m.name), '[]'::json) from public.kh_members m where m.group_id = g.id));
end $$;

revoke execute on function public.kh_hash(text), public.kh_key(text), public.kh_member(text) from public, anon, authenticated;
revoke execute on function public.to_create(text, text), public.to_join(text, text, text), public.to_pull(text), public.to_push(text, jsonb),
  public.to_leave(text), public.to_lead(text, text, bigint, text) from public, authenticated;
grant execute on function public.to_create(text, text), public.to_join(text, text, text), public.to_pull(text), public.to_push(text, jsonb),
  public.to_leave(text), public.to_lead(text, text, bigint, text) to anon;
notify pgrst, 'reload schema';

-- Bot Khó Tính: đếm lượt hỏi để không ai dùng hết lượt Gemini (60 lượt mỗi giờ cho một mạng, 1000 lượt mỗi ngày cho cả web).
create table if not exists public.kh_bot_hits (
  bucket text primary key,
  n int not null default 0,
  at timestamptz not null default now()
);
alter table public.kh_bot_hits enable row level security;
revoke all on public.kh_bot_hits from public, anon, authenticated;
create or replace function public.kh_bot_hit(p_ip text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare a int; b int;
begin
  delete from public.kh_bot_hits where at < now() - interval '2 days';
  insert into public.kh_bot_hits (bucket, n) values ('ip ' || to_char(now(), 'YYYYMMDDHH24') || ' ' || public.kh_hash(to_char(now(), 'YYYYMMDD') || coalesce(p_ip, '')), 1)
    on conflict (bucket) do update set n = public.kh_bot_hits.n + 1 returning n into a;
  if a > 60 then return false; end if;
  insert into public.kh_bot_hits (bucket, n) values ('ngay ' || to_char(now(), 'YYYYMMDD'), 1)
    on conflict (bucket) do update set n = public.kh_bot_hits.n + 1 returning n into b;
  return b <= 1000;
end $$;
revoke execute on function public.kh_bot_hit(text) from public, anon, authenticated;
grant execute on function public.kh_bot_hit(text) to service_role;

-- Người học và lượt thi: ai đặt tên trên web cũng được ghi, không cần vào tổ. Xem ở Supabase > Table Editor > kh_users, kh_exams.
-- id do máy người học tự sinh ngẫu nhiên. p1: số tiêu đề đúng nhiều nhất, p2: số khải đạt lv2, p3: số câu thuộc lv3.
create table if not exists public.kh_users (
  id uuid primary key,
  name text not null,
  p1 int not null default 0,
  p2 int not null default 0,
  p3 int not null default 0,
  exams int not null default 0,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
-- lv 4: thi tốt nghiệp, 100 điểm; lv 1: thi tiêu đề; lv 2: điền chỗ trống (ch: khải, level: tb hoặc kho); lv 3: viết lại một câu (ch: khải, vs: câu, đúng là 1/1).
create table if not exists public.kh_exams (
  id uuid primary key,
  user_id uuid not null references public.kh_users on delete cascade,
  lv int not null,
  ch int,
  vs int,
  level text,
  score int not null,
  total int not null,
  at timestamptz not null default now()
);
create index if not exists kh_exams_user on public.kh_exams (user_id);
alter table public.kh_users enable row level security;
alter table public.kh_exams enable row level security;
revoke all on public.kh_users, public.kh_exams from public, anon, authenticated;

-- Mọi hoạt động ngoài lượt thi. kind: mo (mở trang), xem (vào một mục, page), luyen (trả lời một câu hay một ô, đúng là 1/1), xong (xong một phần hay một lượt),
-- dapan (xem đáp án), lamlai (khởi động lại), viet (viết đáp án một câu lv4: số ý đã viết), cham (điểm từng câu khi nộp bài lv4). level: de, tb, kho. part: phần 3 câu của lv2.
alter table public.kh_users add column if not exists l1 int not null default 0;     -- lượt luyện tiêu đề tốt nhất
alter table public.kh_users add column if not exists easy int not null default 0;   -- số khải xong mức Dễ
alter table public.kh_users add column if not exists hard int not null default 0;   -- số khải đạt mức Khó
alter table public.kh_users add column if not exists state jsonb not null default '{}'; -- toàn bộ tiến độ, kể cả phần đã luyện trước khi có kh_logs
create table if not exists public.kh_logs (
  id uuid primary key,
  user_id uuid not null references public.kh_users on delete cascade,
  kind text not null,
  lv int,
  ch int,
  vs int,
  level text,
  part int,
  page text,
  score int,
  total int,
  at timestamptz not null default now()
);
create index if not exists kh_logs_user on public.kh_logs (user_id, at desc);
alter table public.kh_logs enable row level security;
revoke all on public.kh_logs from public, anon, authenticated;

-- Ghi tên, tiến độ và các lượt thi chưa gửi. Lượt nào sai dạng thì bỏ qua, gửi trùng thì không ghi thêm. ago: đã thi cách đây mấy mili giây.
-- Trang bản cũ không gửi các tham số sau p_exams, khi đó giữ nguyên giá trị đang có.
drop function if exists public.to_log(uuid, text, int, int, int, jsonb);
create or replace function public.to_log(p_id uuid, p_name text, p_p1 int, p_p2 int, p_p3 int, p_exams jsonb default '[]', p_logs jsonb default '[]',
  p_l1 int default null, p_easy int default null, p_hard int default null, p_state jsonb default null) returns json
language plpgsql security definer set search_path = '' as $$
declare nm text := btrim(coalesce(p_name, ''));
begin
  if p_id is null or char_length(nm) not between 1 and 60 then return json_build_object('error', 'name'); end if;
  if jsonb_typeof(p_exams) is distinct from 'array' or octet_length(p_exams::text) > 50000 then return json_build_object('error', 'state'); end if;
  if jsonb_typeof(p_logs) is distinct from 'array' or octet_length(p_logs::text) > 50000 then return json_build_object('error', 'state'); end if;
  if p_state is not null and (jsonb_typeof(p_state) <> 'object' or octet_length(p_state::text) > 100000) then p_state := null; end if;
  if not exists (select 1 from public.kh_users where id = p_id) and (select count(*) from public.kh_users) >= 5000 then return json_build_object('error', 'full'); end if;
  insert into public.kh_users as u (id, name, p1, p2, p3)
    values (p_id, nm, greatest(0, least(22, coalesce(p_p1, 0))), greatest(0, least(22, coalesce(p_p2, 0))), greatest(0, least(405, coalesce(p_p3, 0))))
    on conflict (id) do update set name = excluded.name, p1 = excluded.p1, p2 = excluded.p2, p3 = excluded.p3, seen_at = now();
  if (select count(*) from public.kh_exams where user_id = p_id) < 5000 then
    insert into public.kh_exams (id, user_id, lv, ch, vs, level, score, total, at)
      select (e->>'id')::uuid, p_id, (e->>'lv')::int, (e->>'ch')::int, (e->>'vs')::int, left(e->>'level', 10), (e->>'score')::int, (e->>'total')::int,
        now() - least(coalesce((e->>'ago')::bigint, 0), 31536000000) * interval '1 millisecond'
      from jsonb_array_elements(p_exams) e
      where case when jsonb_typeof(e) = 'object' then coalesce(e->>'id', '') ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' and coalesce(e->>'lv', '') ~ '^[1-4]$'
        and coalesce(e->>'ch', '0') ~ '^[0-9]{1,2}$' and coalesce(e->>'vs', '0') ~ '^[0-9]{1,2}$' and coalesce(e->>'score', '') ~ '^[0-9]{1,5}$'
        and coalesce(e->>'total', '') ~ '^[0-9]{1,5}$' and coalesce(e->>'ago', '0') ~ '^[0-9]{1,15}$' else false end
      on conflict (id) do nothing;
  end if;
  if jsonb_array_length(p_logs) > 0 and (select count(*) from public.kh_logs where user_id = p_id) < 50000 then
    insert into public.kh_logs (id, user_id, kind, lv, ch, vs, level, part, page, score, total, at)
      select (e->>'id')::uuid, p_id, e->>'k', (e->>'lv')::int, (e->>'ch')::int, (e->>'vs')::int, left(e->>'level', 10), (e->>'part')::int, left(e->>'page', 20),
        (e->>'score')::int, (e->>'total')::int, now() - least(coalesce((e->>'ago')::bigint, 0), 31536000000) * interval '1 millisecond'
      from jsonb_array_elements(p_logs) e
      where case when jsonb_typeof(e) = 'object' then coalesce(e->>'id', '') ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' and coalesce(e->>'k', '') in ('mo', 'xem', 'luyen', 'xong', 'dapan', 'lamlai', 'viet', 'cham')
        and coalesce(e->>'lv', '1') ~ '^[1-4]$' and coalesce(e->>'ch', '0') ~ '^[0-9]{1,2}$' and coalesce(e->>'vs', '0') ~ '^[0-9]{1,2}$' and coalesce(e->>'part', '0') ~ '^[0-9]{1,2}$'
        and coalesce(e->>'score', '0') ~ '^[0-9]{1,5}$' and coalesce(e->>'total', '0') ~ '^[0-9]{1,5}$' and coalesce(e->>'ago', '0') ~ '^[0-9]{1,15}$' else false end
      on conflict (id) do nothing;
  end if;
  update public.kh_users set exams = (select count(*) from public.kh_exams where user_id = p_id), l1 = greatest(0, least(22, coalesce(p_l1, l1))),
    easy = greatest(0, least(22, coalesce(p_easy, easy))), hard = greatest(0, least(22, coalesce(p_hard, hard))), state = coalesce(p_state, state) where id = p_id;
  return json_build_object('ok', true);
end $$;
revoke execute on function public.to_log(uuid, text, int, int, int, jsonb, jsonb, int, int, int, jsonb) from public, authenticated;
grant execute on function public.to_log(uuid, text, int, int, int, jsonb, jsonb, int, int, int, jsonb) to anon;
notify pgrst, 'reload schema';

-- Mỗi lần online là một dòng: vào lúc nào, dùng được bao nhiêu giây (secs). Trang gửi tổng số giây mỗi phút và lúc rời trang.
create table if not exists public.kh_visits (
  id uuid primary key,
  user_id uuid not null references public.kh_users on delete cascade,
  secs int not null default 0,
  start_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);
create index if not exists kh_visits_user on public.kh_visits (user_id, start_at desc);
alter table public.kh_visits enable row level security;
revoke all on public.kh_visits from public, anon, authenticated;
create or replace function public.to_visit(p_id uuid, p_visit uuid, p_secs int) returns json
language plpgsql security definer set search_path = '' as $$
declare n int := greatest(0, least(86400, coalesce(p_secs, 0)));
begin
  if p_visit is null or not exists (select 1 from public.kh_users where id = p_id) then return json_build_object('error', 'name'); end if;
  if not exists (select 1 from public.kh_visits where id = p_visit) and (select count(*) from public.kh_visits where user_id = p_id) >= 20000 then return json_build_object('error', 'full'); end if;
  insert into public.kh_visits as v (id, user_id, secs, start_at) values (p_visit, p_id, n, now() - n * interval '1 second')
    on conflict (id) do update set secs = greatest(v.secs, excluded.secs), last_at = now() where v.user_id = excluded.user_id;
  update public.kh_users set seen_at = now() where id = p_id;
  return json_build_object('ok', true);
end $$;
revoke execute on function public.to_visit(uuid, uuid, int) from public, authenticated;
grant execute on function public.to_visit(uuid, uuid, int) to anon;
notify pgrst, 'reload schema';

-- Báo Telegram khi có người vào app: mỗi lần online mới một tin, tối đa 60 tin mỗi giờ để không ai phá làm ngập tin.
-- Token và chat id nằm trong Supabase Vault (telegram_token, telegram_chat_id), không ghi vào đây. Chưa có thì không gửi gì.
create extension if not exists pg_net;
create or replace function public.kh_bao() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nm text; k text; c text;
begin
  select name into nm from public.kh_users where id = new.user_id;
  -- mở hai thẻ cùng lúc thì chỉ báo một lần
  if exists (select 1 from public.kh_visits where id <> new.id and user_id = new.user_id and last_at > now() - interval '10 minutes') then return null; end if;
  if (select count(*) from public.kh_visits where last_at > now() - interval '1 hour') > 60 then return null; end if;
  select decrypted_secret into k from vault.decrypted_secrets where name = 'telegram_token';
  select decrypted_secret into c from vault.decrypted_secrets where name = 'telegram_chat_id';
  if k is null or c is null then return null; end if;
  perform net.http_post(url := 'https://api.telegram.org/bot' || k || '/sendMessage', body := jsonb_build_object('chat_id', c,
    'text', nm || ' vừa vào app lúc ' || to_char(new.start_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI "ngày" DD/MM/YYYY')));
  return null;
exception when others then return null; -- báo hỏng thì vẫn phải ghi được lượt online
end $$;
revoke execute on function public.kh_bao() from public, anon, authenticated;
drop trigger if exists kh_bao on public.kh_visits;
create trigger kh_bao after insert on public.kh_visits for each row execute function public.kh_bao();

-- Tên kèm PIN: vào máy nào cũng học tiếp được. Mỗi tên một người, ai đặt PIN trước thì giữ tên. PIN chỉ lưu dạng băm, sai 5 lần khóa 15 phút.
-- Quên PIN: chạy ./dat-lai-pin.sh
create table if not exists public.kh_accounts (
  user_id uuid primary key references public.kh_users on delete cascade,
  name text not null,
  name_key text not null unique,
  pin_hash text not null,
  state jsonb not null default '{}',
  fails int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.kh_tokens (
  token_hash text primary key,
  user_id uuid not null references public.kh_accounts on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists kh_tokens_user on public.kh_tokens (user_id);
alter table public.kh_accounts enable row level security;
alter table public.kh_tokens enable row level security;
revoke all on public.kh_accounts, public.kh_tokens from public, anon, authenticated;

create or replace function public.kh_state_ok(s jsonb) returns boolean
language sql immutable set search_path = '' as
$$ select coalesce(jsonb_typeof(s) = 'object' and octet_length(s::text) <= 100000 and jsonb_typeof(s->'e2') = 'object' and jsonb_typeof(s->'v') = 'object', false) $$;

create or replace function public.ten_co(p_name text) returns json
language sql stable security definer set search_path = '' as
$$ select json_build_object('co', exists (select 1 from public.kh_accounts where name_key = public.kh_key(p_name))) $$;

-- p_new: đặt PIN cho tên chưa ai giữ, p_id và p_state là mã và tiến độ đang có trên máy. Không p_new: vào bằng PIN đã đặt.
create or replace function public.ten_vao(p_name text, p_pin text, p_new boolean, p_id uuid, p_state jsonb default null) returns json
language plpgsql security definer set search_path = '' as $$
declare a public.kh_accounts; t text; nm text := btrim(coalesce(p_name, '')); u uuid := coalesce(p_id, gen_random_uuid());
begin
  if char_length(nm) not between 1 and 60 then return json_build_object('error', 'name'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4,12}$' then return json_build_object('error', 'pin'); end if;
  if p_new then
    if (select count(*) from public.kh_accounts) >= 5000 then return json_build_object('error', 'full'); end if;
    if exists (select 1 from public.kh_accounts where user_id = u) then u := gen_random_uuid(); end if;
    begin
      insert into public.kh_users (id, name) values (u, nm) on conflict (id) do nothing;
      insert into public.kh_accounts (user_id, name, name_key, pin_hash, state)
        values (u, nm, public.kh_key(nm), extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), case when public.kh_state_ok(p_state) then p_state else '{}' end) returning * into a;
    exception when unique_violation then return json_build_object('error', 'dacoten');
    end;
  else
    select * into a from public.kh_accounts where name_key = public.kh_key(nm) for update;
    if not found then return json_build_object('error', 'chuaco'); end if;
    if a.locked_until > now() then return json_build_object('error', 'locked'); end if;
    if extensions.crypt(p_pin, a.pin_hash) <> a.pin_hash then
      update public.kh_accounts set fails = case when fails >= 4 then 0 else fails + 1 end,
        locked_until = case when fails >= 4 then now() + interval '15 minutes' end where user_id = a.user_id;
      return json_build_object('error', 'saipin');
    end if;
    update public.kh_accounts set fails = 0, locked_until = null where user_id = a.user_id;
  end if;
  t := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.kh_tokens (token_hash, user_id) values (public.kh_hash(t), a.user_id);
  return json_build_object('token', t, 'id', a.user_id, 'name', a.name, 'state', a.state);
end $$;

create or replace function public.ten_lay(p_token text) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce((select json_build_object('id', a.user_id, 'name', a.name, 'state', a.state) from public.kh_tokens t join public.kh_accounts a using (user_id)
    where t.token_hash = public.kh_hash(p_token)), json_build_object('error', 'hetphien')) $$;

create or replace function public.ten_luu(p_token text, p_state jsonb) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.kh_state_ok(p_state) then return json_build_object('error', 'state'); end if;
  update public.kh_accounts a set state = p_state, updated_at = now() from public.kh_tokens t where t.token_hash = public.kh_hash(p_token) and a.user_id = t.user_id;
  if not found then return json_build_object('error', 'hetphien'); end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.ten_doi(p_token text, p_name text) returns json
language plpgsql security definer set search_path = '' as $$
declare nm text := btrim(coalesce(p_name, ''));
begin
  if char_length(nm) not between 1 and 60 then return json_build_object('error', 'name'); end if;
  update public.kh_accounts a set name = nm, name_key = public.kh_key(nm) from public.kh_tokens t where t.token_hash = public.kh_hash(p_token) and a.user_id = t.user_id;
  if not found then return json_build_object('error', 'hetphien'); end if;
  return json_build_object('ok', true);
exception when unique_violation then return json_build_object('error', 'dacoten');
end $$;
revoke execute on function public.kh_state_ok(jsonb) from public, anon, authenticated;
revoke execute on function public.ten_co(text), public.ten_vao(text, text, boolean, uuid, jsonb), public.ten_lay(text), public.ten_luu(text, jsonb), public.ten_doi(text, text) from public, authenticated;
grant execute on function public.ten_co(text), public.ten_vao(text, text, boolean, uuid, jsonb), public.ten_lay(text), public.ten_luu(text, jsonb), public.ten_doi(text, text) to anon;
notify pgrst, 'reload schema';
