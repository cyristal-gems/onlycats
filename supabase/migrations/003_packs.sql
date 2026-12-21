begin;
alter table public.wallets alter column balance set default 10;
create table public.packs(checkout text primary key,owner uuid not null references auth.users on delete cascade,created_at timestamptz not null default now());
alter table public.packs enable row level security;
create policy own_packs on public.packs for select to authenticated using(auth.uid()=owner);
grant select on public.packs to authenticated;
create function public.credit_pack(buyer uuid,checkout text) returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.packs(owner,checkout) values(buyer,checkout) on conflict do nothing;
 if not found then return; end if;
 insert into public.wallets(owner,balance) values(buyer,60) on conflict(owner) do update set balance=public.wallets.balance+50;
end $$;
revoke all on function public.credit_pack(uuid,text) from public,anon,authenticated;
grant execute on function public.credit_pack(uuid,text) to service_role;
commit;
