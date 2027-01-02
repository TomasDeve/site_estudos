-- Resumo geral da matéria: uma aula animada do caderno inteiro, no começo dele.
alter table public.caderno_conteudos add column if not exists aula jsonb;
comment on column public.caderno_conteudos.aula is 'Aula animada com o resumo geral do caderno (null = não tem), no mesmo formato de caderno_audios.aula. Publicada por tools/caderno-video/publicar.mjs (página 0).';
