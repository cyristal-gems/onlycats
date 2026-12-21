begin;
create schema if not exists cat_private;
revoke all on schema cat_private from public,anon,authenticated;
create table cat_private.submissions(
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references auth.users on delete cascade,
 request_id uuid not null,
 body text not null check (length(trim(body)) between 1 and 500),
 submitted timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','approved','removed')),
 unique(owner,request_id)
);
create table cat_private.review_log(
 id uuid not null, actor uuid not null, decision text not null,
 reason text not null, reviewed timestamptz default now()
);
create table public.community_posts(
 id uuid primary key references cat_private.submissions on delete cascade,
 alias text not null, body text not null, published timestamptz not null default now()
);
alter table public.community_posts enable row level security;
revoke all on public.community_posts from public,anon,authenticated;
grant select on public.community_posts to anon,authenticated;
create policy published_only on public.community_posts for select using(true);

create function public.submit_note(note text, request_key uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); found_id uuid;
begin
 if who is null or request_key is null or note is null or note !~ '[^[:space:]]' or length(note)>500 then raise exception 'Invalid submission'; end if;
 perform pg_advisory_xact_lock(hashtextextended(who::text,0));
 select id into found_id from cat_private.submissions where owner=who and request_id=request_key;
 if found_id is not null then return found_id; end if;
 if (select count(*) from cat_private.submissions where owner=who and submitted>now()-interval '1 hour')>=5 then raise exception 'Hourly limit reached'; end if;
 insert into cat_private.submissions(owner,body,request_id) values(who,trim(note),request_key) returning id into found_id;
 return found_id;
end $$;

create function public.my_notes() returns table(id uuid,body text,status text,submitted timestamptz)
language sql security definer stable set search_path='' as $$
 select n.id,n.body,n.status,n.submitted from cat_private.submissions n where n.owner=auth.uid() order by n.submitted desc limit 50
$$;

create function public.review_queue() returns table(id uuid,body text,status text,submitted timestamptz)
language sql security definer stable set search_path='' as $$
 select n.id,n.body,n.status,n.submitted from cat_private.submissions n
 where auth.uid() is not null and auth.jwt()->'app_metadata'->>'role'='moderator' and n.status<>'removed'
 order by (n.status='pending') desc,n.submitted desc limit 100
$$;

create function public.review_note(target uuid,decision text,reason text) returns void
language plpgsql security definer set search_path='' as $$
declare row_data cat_private.submissions;
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'role') is distinct from 'moderator'
 or decision is null or decision not in ('approved','removed') or reason is null or length(trim(reason)) not between 1 and 300 then raise exception 'Review denied'; end if;
 select * into row_data from cat_private.submissions where id=target for update;
 if not found or row_data.status='removed' or row_data.owner=auth.uid() or row_data.status=decision then raise exception 'Unavailable'; end if;
 update cat_private.submissions set status=decision where id=target;
 if decision='approved' then
 insert into public.community_posts(id,alias,body) values(target,'Member '||left(md5(row_data.owner::text),8),row_data.body);
 else delete from public.community_posts where id=target; end if;
 insert into cat_private.review_log(id,actor,decision,reason) values(target,auth.uid(),decision,trim(reason));
end $$;
revoke execute on function public.submit_note(text,uuid),public.my_notes(),public.review_queue(),public.review_note(uuid,text,text) from public,anon;
grant execute on function public.submit_note(text,uuid),public.my_notes(),public.review_queue(),public.review_note(uuid,text,text) to authenticated;
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
 alter publication supabase_realtime add table public.community_posts;
 end if;
end $$;
commit;
