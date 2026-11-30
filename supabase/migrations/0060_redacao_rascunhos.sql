-- 0060 — Rascunho da redação digitada (/redacao). Uma linha por tema: o texto que ele está
-- escrevendo no "Fazer redação digitada", salvo enquanto digita, para não perder ao sair,
-- ao recarregar nem ao trocar de aparelho. A linha sai quando a correção da IA vai para o
-- histórico (redacao_paragrafos, tipo 'redacao').
--   tema_id        id do tema no temas.json (ex.: 'b05a', 'e5');
--   texto          o que ele já escreveu;
--   partes         os parágrafos marcados ('intro', 'p1', 'p2', 'fim'); null = os 4;
--   segundos       tempo escrevendo até o último salvamento (o cronômetro continua daí);
--   atualizado_em  hora do último salvamento, pelo relógio do aparelho (o mais novo vence).
-- Idempotente.

create table if not exists public.redacao_rascunhos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tema_id text not null,
  texto text not null default '',
  partes text[],
  segundos integer not null default 0,
  atualizado_em timestamptz not null default now(),
  unique (user_id, tema_id)
);

alter table public.redacao_rascunhos enable row level security;
drop policy if exists owner_all on public.redacao_rascunhos;
create policy owner_all on public.redacao_rascunhos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
