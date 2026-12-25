-- O (!) das referências: quando um artigo cita outro ("hipóteses do § 4º do art. 121"), a explicação
-- e o texto citado. Formato: src/features/lei/textoLei.ts (Remissao). Gravado por tools/lei-seca/remissoes.mjs.
alter table public.lei_blocos add column if not exists remissoes jsonb not null default '[]'::jsonb;
