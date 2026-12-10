-- SELECT * FROM room: 청중 휴대폰이 행이 되고, RLS 정책 한 줄이 누구 휴대폰이 켜지는지 정합니다.
create table if not exists public.room_state (
  id int primary key default 1 check (id = 1),
  policy text not null default 'all',
  expr text not null default 'true',
  updated_at timestamptz not null default now()
);
create table if not exists public.secrets (
  id int primary key default 1 check (id = 1),
  stage_pass text not null
);
create table if not exists public.people (
  id uuid primary key,
  color text not null check (color in ('black','white','blue','red')),
  joined_at timestamptz not null default now()
);

alter table public.room_state enable row level security;
alter table public.secrets enable row level security;
alter table public.people enable row level security;

create policy room_read on public.room_state for select using (true);
-- 휴대폰은 자기 행만 볼 수 있고, 무대에서 이 정책의 using 절이 바뀝니다.
create policy see_room on public.people for select to authenticated using (id = auth.uid());

insert into public.room_state (id) values (1) on conflict do nothing;
insert into public.secrets (id, stage_pass) values (1, '__STAGE_PASS__') on conflict (id) do update set stage_pass = excluded.stage_pass;

create or replace function public.join_room(p_color text) returns void
language sql security definer set search_path = public as $$
  insert into people (id, color) values (auth.uid(), p_color)
  on conflict (id) do update set color = excluded.color
$$;

create or replace function public.room_status() returns table (color text, lit boolean)
language plpgsql security definer set search_path = public as $$
declare e text;
begin
  select expr into e from room_state where id = 1;
  return query execute format('select color, (%s) as lit from people', e);
end $$;

create or replace function public.apply_policy(p_name text, p_pass text) returns void
language plpgsql security definer set search_path = public as $$
declare e text;
begin
  if p_pass is distinct from (select stage_pass from secrets where id = 1) then
    raise exception 'not allowed';
  end if;
  e := case p_name
    when 'all' then 'true'
    when 'black' then 'color = ''black'''
    when 'not_black' then 'color <> ''black'''
    when 'blue_red' then 'color in (''blue'',''red'')'
    when 'none' then 'false'
    else null end;
  if e is null then raise exception 'unknown policy'; end if;
  execute format('alter policy see_room on public.people using (id = auth.uid() and (%s))', e);
  update room_state set policy = p_name, expr = e, updated_at = now() where id = 1;
end $$;

grant execute on function public.join_room(text) to authenticated;
grant execute on function public.room_status() to anon, authenticated;
grant execute on function public.apply_policy(text, text) to anon, authenticated;
grant select on public.room_state to anon, authenticated;
grant select on public.people to authenticated;

alter publication supabase_realtime add table public.room_state;
-- 정책 식은 apply_policy 안의 허용 목록에서만 고를 수 있어 SQL 주입이 불가능합니다.
