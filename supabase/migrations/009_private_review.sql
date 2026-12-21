begin;
create table cat_private.member_reviews(
 address text not null, actor uuid not null, decision text not null,
 reviewed_at timestamptz not null default now()
);
create function public.pending_members() returns table(email text)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'role') is distinct from 'moderator' then raise exception 'Access denied'; end if;
 return query select a.email from public.applications a where a.status='pending' order by a.applied_at limit 100;
end $$;
create function public.decide_member(address text,choice text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'role') is distinct from 'moderator'
 or choice is null or choice not in ('approved','declined') then raise exception 'Access denied'; end if;
 update public.applications a set status=choice where a.email=address and a.status='pending';
 if not found then raise exception 'Already reviewed or unavailable'; end if;
 insert into cat_private.member_reviews(address,actor,decision) values(address,auth.uid(),choice);
end $$;
revoke execute on function public.pending_members(),public.decide_member(text,text) from public,anon;
grant execute on function public.pending_members(),public.decide_member(text,text) to authenticated;
commit;
