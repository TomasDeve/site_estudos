-- Textos motivadores completos das propostas que vieram de prova ou simulado (seção Redação).
-- Ficam na conta, e não no temas.json, porque o repositório é público e o texto é de terceiros.
-- textos = [{texto, fonte}], na ordem da prova; tema_id = id do tema em src/features/paragrafos/temas.json.
create table if not exists public.redacao_motivadores (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tema_id text not null,
  textos jsonb not null check (jsonb_typeof(textos) = 'array'),
  created_at timestamptz not null default now(),
  primary key (user_id, tema_id)
);

alter table public.redacao_motivadores enable row level security;
create policy owner_all on public.redacao_motivadores
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
