-- Rode no SQL Editor do Supabase

create table if not exists itens (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('roupa','produto')),
  nome text not null,
  categoria text not null default '',
  descricao text not null default '',
  modo_uso text not null default '',
  preco numeric(10,2) not null default 0,
  estoque int not null default 0,
  foto_url text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table itens enable row level security;
create policy "ler itens" on itens for select using (ativo);
create policy "admin itens" on itens for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('fotos','fotos',true) on conflict do nothing;
create policy "fotos publicas" on storage.objects for select using (bucket_id = 'fotos');
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'fotos');
create policy "admin altera fotos" on storage.objects for update to authenticated using (bucket_id = 'fotos');
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'fotos');
