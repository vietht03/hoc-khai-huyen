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
