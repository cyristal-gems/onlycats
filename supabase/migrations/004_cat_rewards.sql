begin;
drop function if exists public.credit_pack(uuid,text);
revoke all on public.packs from public,anon,authenticated,service_role;
insert into public.prices(item,amount) select unnest(array['MochaVinyl','SatinCloud','PoppyPetal','DashSilver','PipPassport','JazzKeys']),null::int on conflict do nothing;
insert into public.prices(item,amount) select 'Treat '||i,1 from generate_series(64,69)i on conflict do nothing;
create table public.cat_rewards(
 owner uuid references auth.users on delete cascade,
 kind text not null, period int not null, answer int not null, amount int not null,
 created_at timestamptz not null default now(),primary key(owner,kind,period));
alter table public.cat_rewards enable row level security;
revoke all on public.cat_rewards from public,anon,authenticated;
grant select on public.cat_rewards to authenticated;
create policy read_my_rewards on public.cat_rewards for select to authenticated using(owner=auth.uid());
create function public.earn_cat_reward(activity text, cycle int, choice int)
returns void language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 d int:=(now() at time zone 'UTC')::date-date '1970-01-01';
 points int;
begin
 if u is null or cycle is distinct from (case when activity='loaf' then (d+3)/7 else d end)
 or choice is null then raise exception 'Invalid activity or period'; end if;
 case activity
 when 'visit' then
  if not exists(select from auth.users where id=u and (created_at at time zone 'UTC')::date<(now() at time zone 'UTC')::date) then return; end if;
  points:=10;
 when 'challenge' then
  if choice<>(d*7+3)%12 then raise exception 'Incorrect cat'; end if;
  points:=3;
 when 'poll','loaf' then
  if choice not between 0 and 2 then raise exception 'Invalid vote'; end if;
  points:=2;
 else raise exception 'Unknown activity';
 end case;
 insert into public.cat_rewards(owner,kind,period,answer,amount) values(u,activity,cycle,choice,points)
 on conflict do nothing;
 if found then
  insert into public.wallets(owner,balance) values(u,10+points)
  on conflict(owner) do update set balance=public.wallets.balance+points;
 end if;
end $$;
revoke all on function public.earn_cat_reward(text,int,int) from public,anon;
grant execute on function public.earn_cat_reward(text,int,int) to authenticated;
commit;
