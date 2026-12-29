-- 0071 — Riscos, textos flutuantes e observações (!) feitos por cima do caderno no site.
-- Uma linha por risco/texto/observação. Cada um se prende a uma letra do caderno: `bloco` = data-b, e em
-- `dados` a posição da letra, a cor e os pontos (o formato é o Traco de src/features/conteudos/caneta.ts).
-- O grifo continua em caderno_grifos. Idempotente.

create table if not exists public.caderno_riscos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  caderno_id uuid not null references public.cadernos(id) on delete cascade,
  bloco integer not null check (bloco >= 0),
  dados jsonb not null check (jsonb_typeof(dados) = 'object'),
  -- começo do texto do bloco, para achar o lugar de novo se o caderno for regenerado
  trecho text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists caderno_riscos_user_caderno_idx on public.caderno_riscos (user_id, caderno_id);
create index if not exists caderno_riscos_caderno_idx on public.caderno_riscos (caderno_id);

alter table public.caderno_riscos enable row level security;
drop policy if exists owner_all on public.caderno_riscos;
create policy owner_all on public.caderno_riscos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
