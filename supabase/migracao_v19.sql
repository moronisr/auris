-- v19 (30/11/2026): teste grátis passa de 10 para 7 dias.
-- Aplicado no banco trocando, nas funções auris_acesso e auris_fim_teste, interval '10 days' por interval '7 days'.
do $$ declare r record; begin
for r in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('auris_acesso','auris_fim_teste') loop
  execute replace(pg_get_functiondef(r.oid), 'interval ''10 days''', 'interval ''7 days''');
end loop; end $$;
