-- Revisão da lei em áudio: a voz passa só pelos blocos já lidos por completo, numa fila que não acaba.
-- Uma linha por bloco que já entrou na revisão; a ordem da fila sai daqui (filaDaRevisao, em
-- src/features/lei/revisaoLei.ts). Fica separada de lei_leituras para revisar não mexer na leitura normal.
create table if not exists public.lei_revisoes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bloco_id text not null references public.lei_blocos(id) on delete cascade,
  -- quantas vezes a revisão do bloco chegou ao fim, e quando foi a última
  vezes integer not null default 0 check (vezes >= 0),
  revisado_em timestamptz,
  -- trecho (data-b) em que a voz parou; null = não está no meio
  posicao integer check (posicao >= 0),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, bloco_id)
);

create index if not exists lei_revisoes_bloco_idx on public.lei_revisoes (bloco_id);

alter table public.lei_revisoes enable row level security;
drop policy if exists owner_all on public.lei_revisoes;
create policy owner_all on public.lei_revisoes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
