-- 0061 — Foto da folha na redação do histórico (/redacao). Quando ele escreve à mão e a
-- correção é feita no chat, a linha guarda as fotos da folha no bucket redacao-fotos
-- (o mesmo das redações antigas; caminho {user}/{linha}/{uuid}.jpg, já com RLS por usuário).
-- Idempotente.

alter table public.redacao_paragrafos
  add column if not exists fotos text[] not null default '{}';
