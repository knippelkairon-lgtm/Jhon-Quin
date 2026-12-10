-- Rode no SQL Editor do Supabase (libera o painel para o usuário logado)
create policy "admin servicos" on servicos for all to authenticated using (true) with check (true);
create policy "admin horarios" on horarios_config for all to authenticated using (true) with check (true);
create policy "admin agendamentos" on agendamentos for all to authenticated using (true) with check (true);
