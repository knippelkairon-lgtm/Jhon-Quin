-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run

create table if not exists servicos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  preco numeric(10,2) not null,
  duracao text not null,
  ativo boolean not null default true,
  ordem int not null default 0
);

create table if not exists horarios_config (
  id uuid primary key default gen_random_uuid(),
  dia_semana int not null check (dia_semana between 0 and 6), -- 0=domingo
  hora text not null,
  ativo boolean not null default true,
  unique (dia_semana, hora)
);

create table if not exists agendamentos (
  id uuid primary key default gen_random_uuid(),
  servico_id uuid not null references servicos(id),
  data date not null,
  hora text not null,
  nome text not null,
  telefone text not null,
  status text not null default 'confirmado',
  criado_em timestamptz not null default now()
);
create unique index if not exists agendamento_unico
  on agendamentos (data, hora) where status <> 'cancelado';

alter table servicos enable row level security;
alter table horarios_config enable row level security;
alter table agendamentos enable row level security;

create policy "ler servicos" on servicos for select using (ativo);
create policy "ler horarios" on horarios_config for select using (ativo);
create policy "cliente agenda" on agendamentos for insert with check (true);

create or replace function horarios_ocupados(d date)
returns table(hora text) language sql security definer set search_path = public as $$
  select hora from agendamentos where data = d and status <> 'cancelado';
$$;
grant execute on function horarios_ocupados(date) to anon, authenticated;

insert into servicos (nome, preco, duracao, ordem) values
 ('Corte, barba no vapor de ozônio e outros',190,'1h30',1),
 ('Corte degradê + barba no vapor de ozônio',100,'30 a 45 min',2),
 ('Corte social + barba no vapor de ozônio',100,'30 min',3),
 ('Corte social + barba simples',80,'30 min',4),
 ('Corte de máquina e barba no vapor de ozônio',80,'30 min',5),
 ('Corte social',50,'30 min',6),
 ('Degradê',50,'30 min',7),
 ('Barba express',25,'20 min',8),
 ('Barba simples',35,'30 min',9),
 ('Barba no vapor de ozônio',50,'30 min',10),
 ('Pacote básico (1 corte e 4 barbas no vapor)',225,'1h',11),
 ('Pacote Premium (2 cortes e 4 barbas no vapor)',270,'1h',12),
 ('Pacote VIP (4 cortes e 4 barbas no vapor)',360,'1h',13);

insert into horarios_config (dia_semana, hora)
select d, h from generate_series(1,6) d,
 unnest(array['08:30','09:15','10:00','13:45','16:00','17:30','19:00']) h
on conflict do nothing;
