-- 0064 — Caderno no site: em que página a leitura parou, igual em todos os aparelhos.
-- `leitura_pagina` = página aberta por último no leitor; `leitura_em` = quando (a mais recente vence).
-- É só a posição da leitura: o progresso (`pagina_atual`, última página estudada até o fim) não muda.
-- Idempotente.

alter table public.cadernos
  add column if not exists leitura_pagina integer check (leitura_pagina > 0),
  add column if not exists leitura_em timestamptz;
