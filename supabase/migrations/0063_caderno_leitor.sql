-- 0063 — Caderno no site: o aluno lê o caderno, grifa, anota e responde as questões direto no site.
-- caderno_conteudos: o HTML do caderno já preparado (marcas "pág. N" iguais ao PDF impresso,
--   questões com data-q/data-gab, respostas com data-r e blocos de texto numerados com data-b).
--   Gerado por tools/caderno-site/ a partir do livro.html do caderno.
-- caderno_grifos: trechos grifados. Início e fim = (bloco data-b, posição do caractere no bloco).
-- caderno_respostas: a letra marcada em cada questão (e as alternativas riscadas com a tesoura).
-- Idempotente.

create table if not exists public.caderno_conteudos (
  caderno_id uuid primary key references public.cadernos(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  html text not null,
  versao text not null default '',
  atualizado_em timestamptz not null default now()
);

alter table public.caderno_conteudos enable row level security;
drop policy if exists owner_all on public.caderno_conteudos;
create policy owner_all on public.caderno_conteudos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.caderno_grifos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  caderno_id uuid not null references public.cadernos(id) on delete cascade,
  ini_b integer not null check (ini_b >= 0),
  ini_o integer not null check (ini_o >= 0),
  fim_b integer not null check (fim_b >= 0),
  fim_o integer not null check (fim_o >= 0),
  -- o trecho grifado (para conferir/realocar se o caderno for regenerado)
  texto text not null default '',
  cor text not null default 'amarelo' check (cor in ('amarelo', 'verde', 'rosa', 'azul')),
  nota text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists caderno_grifos_user_caderno_idx
  on public.caderno_grifos (user_id, caderno_id);

alter table public.caderno_grifos enable row level security;
drop policy if exists owner_all on public.caderno_grifos;
create policy owner_all on public.caderno_grifos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.caderno_respostas (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  caderno_id uuid not null references public.cadernos(id) on delete cascade,
  -- "q6" = QUESTÃO 6 do caderno
  questao text not null,
  letra text check (letra is null or letra in ('A', 'B', 'C', 'D', 'E')),
  certa boolean,
  riscadas text[] not null default '{}',
  respondida_em timestamptz,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, caderno_id, questao)
);

alter table public.caderno_respostas enable row level security;
drop policy if exists owner_all on public.caderno_respostas;
create policy owner_all on public.caderno_respostas
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
