-- Aula animada da página: a voz fica no balde caderno-audios e o desenho é feito pelo site na hora.
alter table public.caderno_audios add column if not exists aula jsonb;
comment on column public.caderno_audios.aula is 'Aula animada da página (null = não tem): {desenho: nome do arquivo em src/features/cadernos/aula/paginas, arquivo, duracao, trechos: [{ini, nome}], tempos: [[início, fim, palavra]]}. Publicada por tools/caderno-video/publicar.mjs.';
