-- Áudio do dia: a revisão falada de uns 15 minutos com o que ele errou (seção Áudio).
-- Gravado por tools/audio-do-dia/gravar.mjs. partes = [{ini: segundo em que começa, titulo}];
-- roteiro = o texto falado, guardado para sempre; arquivo null = o som antigo já foi apagado do balde
-- (ficam só os últimos, por causa do espaço de 1 GB) e volta gravando o roteiro de novo.
create table if not exists public.audios_do_dia (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data date not null,
  voz text not null default '',
  arquivo text,
  duracao numeric not null default 0,
  partes jsonb not null default '[]'::jsonb,
  roteiro jsonb not null default '[]'::jsonb,
  -- segundo em que ele parou, e quando ouviu até o fim pela última vez
  posicao numeric not null default 0 check (posicao >= 0),
  ouvido_em timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, data)
);

alter table public.audios_do_dia enable row level security;
drop policy if exists owner_all on public.audios_do_dia;
create policy owner_all on public.audios_do_dia
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public)
values ('audios-do-dia', 'audios-do-dia', false)
on conflict (id) do nothing;

-- só o dono ouve; o envio é feito pelo script, com a service key
drop policy if exists audios_do_dia_dono_le on storage.objects;
create policy audios_do_dia_dono_le on storage.objects
  for select to authenticated
  using (bucket_id = 'audios-do-dia' and (storage.foldername(name))[1] = (select auth.uid())::text);
