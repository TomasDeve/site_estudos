-- Quais questões estão atrás de cada ★ dos cadernos de revisão: {"<data-b do assunto, tabela, linha ou cartão>": [ids]}.
alter table public.caderno_conteudos add column if not exists questoes jsonb not null default '{}'::jsonb;
