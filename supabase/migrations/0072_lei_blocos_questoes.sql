-- Quais questões estão atrás de cada ★ da Lei seca: {"53": [ids], "5#12": [ids]} (artigo, ou artigo#item).
alter table public.lei_blocos add column if not exists questoes jsonb not null default '{}'::jsonb;
