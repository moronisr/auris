-- Conta de dono do Auris também isenta no banco (as regras de inserção usam auris_acesso direto).
alter table public.auris_config add column if not exists admins uuid[] not null default '{}';
update public.auris_config set admins = array(select id from auth.users where lower(email) = 'srurmoroni@gmail.com') where id = 1;

-- v20 (01/12/2026): o teste grátis de 7 dias só começa depois de escolher um plano e cadastrar a forma de pagamento.
-- Conta sem plano (com a cobrança ligada) fica em 'sem_plano': entra no sistema, mas precisa escolher o plano para usar.

create or replace function public.auris_acesso(uid uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare cfg public.auris_config; a public.assinaturas;
begin
  select * into cfg from public.auris_config where id = 1;
  if cfg is null or not cfg.cobranca_ativa then return 'liberado'; end if;
  if uid = any(cfg.admins) then return 'liberado'; end if;
  select * into a from public.assinaturas where profissional_id = uid;
  if a.cortesia_ate is not null and a.cortesia_ate > now() then return 'ativa'; end if;
  if a.status = 'ativa' then
    if a.pago_ate is null or a.pago_ate > now() then return 'ativa'; end if;
    if a.pago_ate > now() - interval '7 days' then return 'aviso'; end if;
    return 'bloqueado';
  end if;
  if a.status = 'falha' then
    if a.falha_desde > now() - interval '7 days' then return 'aviso'; end if;
    return 'bloqueado';
  end if;
  if a.status = 'cancelada' and a.pago_ate > now() then return 'ativa'; end if;
  if a.status = 'cancelada' then return 'bloqueado'; end if;
  -- Ainda não escolheu plano nem cadastrou forma de pagamento: sem teste até cadastrar.
  return 'sem_plano';
end $$;

-- Fim do teste: guardado na assinatura; quem ainda não cadastrou, ganha 7 dias a partir de agora (o momento do cadastro).
create or replace function public.auris_fim_teste(uid uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select case
    when a.teste_ate is not null then a.teste_ate
    when a.status = 'cancelada' then null
    else now() + interval '7 days'
  end
  from auth.users u left join public.assinaturas a on a.profissional_id = u.id
  where u.id = uid;
$$;

-- Fichas e teleconsultas novas só com acesso em dia (nem bloqueado, nem sem plano).
drop policy if exists assinatura_registros_novos on public.registros;
create policy assinatura_registros_novos on public.registros as restrictive for insert to authenticated
  with check (public.auris_acesso(auth.uid()) not in ('bloqueado', 'sem_plano'));
drop policy if exists assinatura_teleconsultas_novas on public.teleconsultas;
create policy assinatura_teleconsultas_novas on public.teleconsultas as restrictive for insert to authenticated
  with check (public.auris_acesso(auth.uid()) not in ('bloqueado', 'sem_plano'));
