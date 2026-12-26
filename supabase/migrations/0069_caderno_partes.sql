-- Assuntos de um caderno que já dá para abrir direto da matéria:
-- [{ "topico_id": uuid, "titulo": "Medidas de dispersão", "pg": 80, "fim": 116, "revisao": 116 }]
alter table public.caderno_conteudos add column if not exists partes jsonb not null default '[]'::jsonb;
