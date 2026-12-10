-- =====================================================================
-- SEGURANÇA — rode este arquivo inteiro no SQL Editor do Supabase.
-- Depois dele, o navegador NÃO consegue mais gravar nada diretamente:
-- tudo que escreve passa pelo servidor do site (senha + sessão).
-- =====================================================================

-- 1) Remove as permissões antigas do usuário logado / público
drop policy if exists "cliente agenda"      on agendamentos;
drop policy if exists "admin servicos"      on servicos;
drop policy if exists "admin horarios"      on horarios_config;
drop policy if exists "admin agendamentos"  on agendamentos;
drop policy if exists "admin itens"         on itens;
drop policy if exists "admin envia fotos"   on storage.objects;
drop policy if exists "admin altera fotos"  on storage.objects;
drop policy if exists "admin apaga fotos"   on storage.objects;

-- 2) Novas colunas e tabela de tentativas de login
alter table agendamentos add column if not exists notif_cliente text;
alter table agendamentos add column if not exists notif_alexandre text;

create table if not exists admin_tentativas (
  id bigserial primary key,
  ip text not null,
  criado_em timestamptz not null default now()
);
create index if not exists admin_tent_idx on admin_tentativas (ip, criado_em);
alter table admin_tentativas enable row level security;

-- 3) Garante RLS ligado em tudo (sem policy = ninguém de fora acessa)
alter table servicos enable row level security;
alter table horarios_config enable row level security;
alter table agendamentos enable row level security;
alter table itens enable row level security;

-- 4) O público só LÊ itens ativos. Nada de escrever. Agendamentos: nada.
revoke all on agendamentos, admin_tentativas from anon, authenticated;
revoke insert, update, delete, truncate on servicos, horarios_config, itens from anon, authenticated;

-- 5) Único caminho de agendar: função validada, só chamável pelo servidor
create or replace function criar_agendamento(
  p_servico uuid, p_data date, p_hora text, p_nome text, p_tel text
) returns json language plpgsql security definer set search_path = public as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_agora time := (now() at time zone 'America/Sao_Paulo')::time;
  v_nome text := regexp_replace(trim(coalesce(p_nome,'')), '\s+', ' ', 'g');
  v_tel text := regexp_replace(coalesce(p_tel,''), '\D', '', 'g');
  v_srv servicos%rowtype;
  v_id uuid;
begin
  if p_data is null or p_data < v_hoje or p_data > v_hoje + 60 then raise exception 'data_invalida'; end if;
  if p_hora !~ '^\d{2}:\d{2}$' then raise exception 'horario_indisponivel'; end if;
  if p_data = v_hoje and p_hora::time <= v_agora then raise exception 'horario_passou'; end if;
  if not exists (select 1 from horarios_config where dia_semana = extract(dow from p_data)::int and hora = p_hora and ativo) then
    raise exception 'horario_indisponivel';
  end if;
  select * into v_srv from servicos where id = p_servico and ativo;
  if not found then raise exception 'servico_invalido'; end if;
  if length(v_nome) < 3 or length(v_nome) > 80 or position(' ' in v_nome) = 0 then raise exception 'nome_invalido'; end if;
  if length(v_tel) < 10 or length(v_tel) > 13 then raise exception 'telefone_invalido'; end if;
  if (select count(*) from agendamentos where telefone = v_tel and status <> 'cancelado' and data >= v_hoje) >= 3 then
    raise exception 'limite_telefone';
  end if;

  begin
    insert into agendamentos (servico_id, data, hora, nome, telefone)
    values (p_servico, p_data, p_hora, v_nome, v_tel) returning id into v_id;
  exception when unique_violation then
    raise exception 'horario_ocupado';
  end;

  return json_build_object('id', v_id, 'servico', v_srv.nome, 'preco', v_srv.preco,
    'nome', v_nome, 'telefone', v_tel, 'data', p_data, 'hora', p_hora);
end $$;

revoke all on function criar_agendamento(uuid, date, text, text, text) from public, anon, authenticated;
grant execute on function criar_agendamento(uuid, date, text, text, text) to service_role;

-- 6) Mantém público apenas o que o cliente precisa ver
create or replace function horarios_ocupados(d date)
returns table(hora text) language sql security definer set search_path = public as $$
  select hora from agendamentos where data = d and status <> 'cancelado';
$$;
grant execute on function horarios_ocupados(date) to anon, authenticated;
