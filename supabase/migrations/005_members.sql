begin;
insert into public.prices(item,amount) select unnest(array['MapleCrumb','OrbitPaws','HoneyPage','PearlStitch']),null::int on conflict do nothing;
insert into public.prices(item,amount) select 'Treat '||i,1 from generate_series(70,73)i on conflict do nothing;
commit;
