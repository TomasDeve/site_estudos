-- 0065 — Lei seca: os textos de lei do edital para ler, grifar e acompanhar a leitura no site.
-- lei_blocos: um bloco de leitura (um assunto de uma lei). `artigos` = o texto (pesado, só no leitor);
--   `indice` = número e título de cada artigo (leve, para a lista e a busca).
-- lei_leituras: uma linha por bloco: artigos já lidos nesta volta, voltas completas e onde parou.
-- lei_grifos: trechos grifados (mesmo formato de caderno_grifos: bloco de texto data-b + posição).
-- Idempotente.

create table if not exists public.lei_blocos (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  materia_id uuid not null references public.materias(id) on delete cascade,
  -- matérias em que o bloco também aparece, como atalho (conta uma vez só no total)
  tambem_em uuid[] not null default '{}',
  lei text not null,
  lei_nome text not null,
  lei_desc text not null default '',
  ordem integer not null default 0,
  titulo text not null,
  faixa text not null default '',
  artigos jsonb not null,
  indice jsonb not null default '[]',
  palavras integer not null default 0,
  incidencia integer not null default 0,
  versao integer not null default 1,
  fonte text not null default '',
  atualizado_em timestamptz not null default now()
);

create index if not exists lei_blocos_user_ordem_idx on public.lei_blocos (user_id, ordem);
create index if not exists lei_blocos_materia_idx on public.lei_blocos (materia_id);

alter table public.lei_blocos enable row level security;
drop policy if exists owner_all on public.lei_blocos;
create policy owner_all on public.lei_blocos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.lei_leituras (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bloco_id text not null references public.lei_blocos(id) on delete cascade,
  -- artigos lidos na volta atual ("121", "147-A")
  lidos text[] not null default '{}',
  -- quantas vezes o bloco inteiro já foi lido
  voltas integer not null default 0 check (voltas >= 0),
  -- trecho (data-b) que estava no alto da tela quando parou
  posicao integer not null default 0 check (posicao >= 0),
  concluido_em timestamptz,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, bloco_id)
);

create index if not exists lei_leituras_bloco_idx on public.lei_leituras (bloco_id);

alter table public.lei_leituras enable row level security;
drop policy if exists owner_all on public.lei_leituras;
create policy owner_all on public.lei_leituras
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.lei_grifos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bloco_id text not null references public.lei_blocos(id) on delete cascade,
  ini_b integer not null check (ini_b >= 0),
  ini_o integer not null check (ini_o >= 0),
  fim_b integer not null check (fim_b >= 0),
  fim_o integer not null check (fim_o >= 0),
  texto text not null default '',
  cor text not null default 'amarelo' check (cor in ('amarelo', 'verde', 'rosa', 'azul')),
  nota text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists lei_grifos_user_bloco_idx on public.lei_grifos (user_id, bloco_id);
create index if not exists lei_grifos_bloco_idx on public.lei_grifos (bloco_id);

alter table public.lei_grifos enable row level security;
drop policy if exists owner_all on public.lei_grifos;
create policy owner_all on public.lei_grifos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
