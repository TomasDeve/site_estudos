-- Lei em áudio com as ideias dos entendimentos: a segunda versão do bloco, com a voz lendo também as
-- caixas roxas ("STF Súmula 711: a ideia") no lugar delas. A chave "Ideias" do tocador troca de versão.
-- ideias = { arquivo, duracao, marcas, assinatura }, no mesmo formato das colunas da versão só com a lei.
-- Nas marcas, a caixa é o data-b do trecho + 5,01, 5,02… (marcaDaIdeia, em src/features/lei/textoLei.ts).
alter table public.lei_audios add column if not exists ideias jsonb;
