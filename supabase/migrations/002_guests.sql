insert into public.prices(item,amount) select unnest(array['BobaBounce','LunaLookout','TofuToast','MintMochi']),null::int on conflict do nothing;
insert into public.prices(item,amount) select 'Treat '||i,1 from generate_series(60,63)i on conflict do nothing;
