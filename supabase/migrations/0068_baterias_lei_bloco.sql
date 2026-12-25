-- Questões de um trecho da Lei seca: a bateria que se faz depois de ler este bloco (atalho no fim da leitura).
alter table public.baterias add column if not exists lei_bloco_id text references public.lei_blocos(id) on delete set null;
