-- Questão de simulado/bateria cujo assunto está fora do edital do concurso (ou do recorte dele).
-- Na grade de números do topo da prova, ganha um X vermelho no canto: dá para ver de cara
-- em quais não vale gastar tempo. O motivo fica na "Obs." do comentário.
alter table public.topico_questoes
  add column if not exists fora_edital boolean not null default false;
