begin;
create table public.application_window (
 singleton boolean primary key default true check(singleton),
 closes_at timestamptz not null default now()+interval '7 days'
);
insert into public.application_window default values;
create table public.applications (
 email text primary key,
 applied_at timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','approved','declined','registered'))
);
alter table public.application_window enable row level security;
alter table public.applications enable row level security;
revoke all on public.application_window,public.applications from public,anon,authenticated;
create function public.application_deadline() returns timestamptz
language sql stable security definer set search_path='' as $$
 select closes_at from public.application_window where singleton
$$;
create function public.apply_for_membership(address text) returns void
language plpgsql security definer set search_path='' as $$
declare candidate text:=lower(trim(address));
begin
 if not coalesce(clock_timestamp()<public.application_deadline(),false)
 or candidate is null or length(candidate)>254 or candidate !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 then raise exception 'Application unavailable'; end if;
 insert into public.applications(email) values(candidate) on conflict do nothing;
end $$;
grant execute on function public.application_deadline(),public.apply_for_membership(text) to anon,authenticated;
create function public.require_membership() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 update public.applications set status='registered'
 where email=lower(trim(new.email)) and status='approved';
 if not found then raise exception 'Membership approval required'; end if;
 return new;
end $$;
revoke execute on function public.require_membership() from public,anon,authenticated;
create trigger onlycats_membership before insert on auth.users
 for each row execute function public.require_membership();
commit;
