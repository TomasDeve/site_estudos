-- Caderno falado: um áudio por página do caderno do site, com a parte explicada em destaque na tela.
-- Gravado por tools/caderno-audio/gravar.mjs. trechos = [{ini: segundo em que começa, b: [data-b em destaque], nome}];
-- roteiro = o texto falado, para regravar.
create table if not exists public.caderno_audios (
  caderno_id uuid not null references public.cadernos (id) on delete cascade,
  pagina integer not null check (pagina > 0),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  voz text not null default '',
  arquivo text not null,
  duracao numeric not null default 0,
  trechos jsonb not null default '[]'::jsonb,
  roteiro text not null default '',
  atualizado_em timestamptz not null default now(),
  primary key (caderno_id, pagina)
);

alter table public.caderno_audios enable row level security;
create policy owner_all on public.caderno_audios
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create index if not exists caderno_audios_user_id_idx on public.caderno_audios (user_id);

insert into storage.buckets (id, name, public)
values ('caderno-audios', 'caderno-audios', false)
on conflict (id) do nothing;

-- só o dono ouve; o envio é feito pelo script, com a service key
create policy caderno_audios_dono_le on storage.objects
  for select to authenticated
  using (bucket_id = 'caderno-audios' and (storage.foldername(name))[1] = (select auth.uid())::text);
