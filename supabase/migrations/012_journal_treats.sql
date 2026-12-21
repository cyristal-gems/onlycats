insert into public.prices(item,amount) select 'Treat '||i,1 from generate_series(100,231) i on conflict do nothing;
