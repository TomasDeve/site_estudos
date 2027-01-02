-- Uma gravação só por bloco: a lei com as ideias das caixas roxas. A versão só com a lei saiu (ele quase não
-- usava, e as duas juntas passavam do espaço do plano grátis). A coluna ideias fica vazia, sem uso.
update public.lei_audios
set arquivo = ideias ->> 'arquivo',
    duracao = (ideias ->> 'duracao')::numeric,
    marcas = ideias -> 'marcas',
    assinatura = ideias ->> 'assinatura',
    ideias = null
where ideias is not null;
