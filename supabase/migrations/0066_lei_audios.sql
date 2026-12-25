-- Lei em áudio: um arquivo por bloco de lei e o segundo em que começa cada trecho.
-- marcas = [[data-b do trecho, segundos], …]; arquivo = caminho no bucket privado lei-audios
-- (<user_id>/<bloco>-<assinatura>.m4a). Gravado por tools/lei-seca/audio.mjs.

create table if not exists public.lei_audios (
  bloco_id text primary key references public.lei_blocos (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  voz text not null default '',
  arquivo text not null,
  duracao numeric not null default 0,
  marcas jsonb not null default '[]'::jsonb,
  assinatura text not null default '',
  atualizado_em timestamptz not null default now()
);

create index if not exists lei_audios_user_idx on public.lei_audios (user_id);
alter table public.lei_audios enable row level security;

create policy "owner_all" on public.lei_audios
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public)
values ('lei-audios', 'lei-audios', false)
on conflict (id) do nothing;

-- só o dono ouve; o envio é feito pelo script, com a service key
create policy "lei_audios_dono_le" on storage.objects
  for select to authenticated
  using (bucket_id = 'lei-audios' and (storage.foldername(name))[1] = (select auth.uid())::text);
