# Como a Cebraspe corrige a redação da PC PE (Agente e Escrivão)

Pesquisa de 21/10/2026 (seções 1 a 5, só com fontes oficiais), ampliada em 30/11/2026 com 14 padrões de resposta de provas policiais, as notas reais da PC PE 2024 e 2 redações nota máxima (seção 6). Base da IA que corrige os parágrafos
(`supabase/functions/corrigir-paragrafo`) e dos parágrafos modelo (`tools/paragrafos-modelos.txt`).

## 1. A regra do edital (PC PE 2026, item 9)

- **Prova:** redação sobre "tema relevante e atual na área de segurança pública", em **até 30 linhas**, valendo **30 pontos** (9.1).
- **O que avalia:** "o conteúdo (conhecimento do tema), a capacidade de expressão na modalidade escrita e o uso das normas do registro formal culto". O candidato deve produzir, "conforme o comando formulado pela banca examinadora, **texto dissertativo**, primando pela **coerência e pela coesão**" (9.8.4).
- **Duas avaliações** (9.8.4.1):
  - **Conteúdo:** feita por pelo menos 2 examinadores; se as notas divergirem mais de 25%, há uma terceira correção.
  - **Domínio da escrita.**
- **NC (nota de conteúdo), até 30:** soma "a apresentação e a estrutura textuais e o desenvolvimento do tema" (9.8.5 a).
- **NE (número de erros):** conta "aspectos de natureza gramatical, tais como: grafia, morfossintaxe e propriedade vocabular" (9.8.5 b).
- **Nota:** **NPD = NC − 6 × NE ÷ TL**, em que TL são as **linhas efetivamente escritas** (9.8.5 d).
- **Aprovação:** NPD ≥ 15 (9.8.5.1).
- **Nota zero:** fuga ao tema, texto em branco ou NPD negativa (9.8.5 e/f).
- **Texto desconsiderado:** o que for escrito fora do local ou passar da 30ª linha (9.8.5 c).
- **Prova anulada:** qualquer marca que identifique o candidato (9.5).

**Na prática:** cada erro custa 6 ÷ TL pontos. Numa redação de 30 linhas, cada erro tira 0,2 ponto, e 10 erros tiram 2 pontos. Escrever mais linhas dilui o desconto, mas o conteúdo continua sendo o que mais pesa.

## 2. Como a nota de conteúdo se divide (prova de 2024)

Os aspectos da proposta de 2024 somavam **28,50**:
- **Agente:** realidade e demandas **8,50** + exemplo **10,00** + soluções **10,00**;
- **Escrivão:** desafios **10,00** + exemplo **8,50** + impactos **10,00**.

Os **1,50** restantes ficam com a **apresentação e a estrutura textual**: letra legível, respeito às margens e indicação de parágrafos com recuo regular.

**O exemplo pesa um terço da nota:** no Agente, a régua de 0 a 2 vale 10 pontos, então conceito 1 dá 5. No Escrivão, a régua de 0 a 1 vale 8,50, e citar um modelo que existe já dá 8,50 inteiros.

**Padrão de resposta oficial de 2024** (Agente, cargo 1, e Escrivão, cargo 3). Os aspectos gerais (quesitos 2.1 e 2.3) seguem uma escala de 0 a 3:

| Conceito | O que significa |
|---|---|
| **0** | Não abordou o aspecto |
| **1** | Mencionou o aspecto, mas não o desenvolveu |
| **2** | Desenvolveu de forma insuficiente, inconsistente ou desarticulada do tema |
| **3** | Desenvolveu adequadamente, de forma articulada ao tema |

O **aspecto de exemplo** (quesito 2.2) tem escala própria e menor:

- **Agente**, de 0 a 2:
  - 0 = não exemplificou;
  - 1 = deu um exemplo eficaz, mas "deixou claro que ainda não foi implementado";
  - 2 = deu um exemplo eficaz **e já implementado**.
- **Escrivão**, de 0 a 1: citar **um modelo existente no Brasil** (o SUSP era o esperado) já dá a nota cheia.

Outras falas do padrão:
- "A abordagem dada ao tema pode variar."
- "O candidato pode escolher como fazê-lo na sua redação, **não havendo resposta única** considerada correta."
- O candidato deve "abordar o tema e os aspectos propostos, de maneira **clara e coerente**, empregando os **mecanismos de coesão textual** e a modalidade padrão".

**Lições:**
- Cada aspecto é corrigido separadamente. O corretor precisa **achar** cada um no texto, então use as palavras do enunciado.
- "Mencionar" vale 1 de 3. Para tirar 3, é preciso explicar (causa, consequência, dado, lei) e **ligar ao tema**.
- No aspecto de exemplo, o que conta é ele **existir e já estar implementado**, com nome e lugar. Exemplo hipotético ou que "ainda será criado" perde ponto.

## 3. O que a Cebraspe conta como erro (guia oficial "Prova de Redação — critérios de avaliação", Cebraspe, 2015)

**Apresentação (macroestrutura):**
- **Legibilidade:** a banca não avalia "perfeição caligráfica", e sim a distinção clara entre as letras. Letra de fôrma é aceita se as maiúsculas forem diferenciadas.
- **Rasuras:** a que impede a leitura conta erro. Para corrigir, passe **um traço simples** e escreva a forma certa em seguida, sem usar parênteses.
- **Margens:** distância regular e a menor possível. Nada pode passar das linhas da caixa de texto.
- **Parágrafos:** recuo de cerca de 2 cm, igual em todos os parágrafos.
- **Linhas:** a linha totalmente riscada não conta. O título é opcional, mas a linha dele conta e pode ter erro (por exemplo, ponto final no título).

**Desenvolvimento do tema:** avalia a coesão, a coerência e o conteúdo pedido no comando.

**Microestrutura (entra no NE):**
- **Grafia e acentuação**, pelo VOLP e pelos dicionários.
- **Morfossintaxe:** pontuação, emprego e colocação de termos, construção do período, concordância e regência. Esses erros são "**apenados quantas vezes ocorrerem** no texto".
- **Propriedade vocabular.**

**Erros recorrentes listados pela banca:**
- **Abreviações e siglas:** abreviação informal (p/, vc, tb, pq); sigla com ponto; falta de ponto em abreviatura (etc., Dr.).
- **Translineação:** palavra dividida no fim da linha sem hífen.
- **Pontuação no início da linha.**
- **Vírgula ausente:**
  - em **oração adverbial deslocada**, de qualquer tamanho;
  - em **locução adverbial deslocada com 3 ou mais palavras**;
  - em expressões de conclusão, explicação, retificação ou ratificação, que sempre vão entre vírgulas.
- **Estrangeirismo, neologismo ou expressão coloquial sem marca** (aspas ou sublinhado).
- **Pronomes:**
  - "esse" no lugar de "este" para o tempo ou o lugar atual ("neste século");
  - "cujo" sem ideia de posse;
  - **"onde"** para algo que não é lugar;
  - relativo sem a preposição exigida pela regência ("o documento **a que** fiz referência").
- **Diálogo com o leitor** (função apelativa: "veja que…").
- **Palavras repetidas de forma viciosa no mesmo parágrafo.**
- **Expressões coloquiais** ("bola da vez", "estar a mil").
- **Parônimos:** tráfico ≠ tráfego, comprimento ≠ cumprimento, eminente ≠ iminente, autuar ≠ atuar, deferir ≠ diferir.
- **Expressões confundidas:**
  - acerca de / a cerca de / há cerca de;
  - a fim de / afim;
  - à medida que / na medida em que;
  - ao encontro de / de encontro a;
  - ao invés de / em vez de;
  - onde / aonde;
  - tampouco / tão pouco;
  - sob / sobre.
- **Formas não dicionarizadas:** "muita das vezes" (o certo é "muitas vezes") e "vez que" (o certo é "uma vez que").

## 4. Como o site converte a nota

O espelho da banca tem o quesito 1 (apresentação) e um quesito 2.x **por aspecto**, pontuado só pelo conceito. **Não há quesito separado de repertório, estilo ou estrutura do parágrafo**: tudo isso já está dentro do conceito. Por isso, no treino, a nota de conteúdo (0 a 10) sai **só do conceito**:

| Conceito | Nota de conteúdo |
|---|---|
| 3 | 10 |
| 2 | ≈ 6,7 |
| 1 | ≈ 3,3 |
| 0 | 0 |

Os erros descontam pela conta da banca (2 × NE ÷ TL, em escala 10). Os critérios mostrados (ok / parcial / faltou) são só o diagnóstico do que pesou.

**Por que mudou (21/10):** antes, a nota somava abordagem (6) + repertório (2) + estrutura (2). A IA quase nunca dava os 4 pontos extras, e até o parágrafo modelo, com conceito 3, ficava em 8. Depois da troca, o modelo tira 10, e o parágrafo fraco dele continua em ~5. Não é conversão oficial publicada: é a proporção do conceito, coerente com o espelho.

## 5. Como isso vira regra nos parágrafos modelo

- **Texto expositivo em 3ª pessoa,** sem "eu", sem opinião e sem conversar com o leitor.
- **Abertura com as palavras do aspecto,** para o corretor achar o quesito, seguindo o esqueleto dele:
  - "Inicialmente, cabe destacar que…";
  - "Em seguida, vale dissertar sobre…";
  - "Por fim, é preciso…".
- **Desenvolver = afirmar + explicar com informação concreta + fechar ligando ao tema.** Informação concreta é lei pelo nome e ano, dado redondo com fonte ou exemplo com nome, lugar e resultado. Só mencionar dá conceito 1.
- **Aspecto de exemplo:** pelo menos 2 exemplos **já implementados**, com nome, lugar e efeito.
- **Português:**
  - estrangeirismos entre aspas ("bullying", "fintechs", "laranjas");
  - vírgula depois de adjunto adverbial deslocado ("Em 2025, …", "Em Pernambuco, …");
  - nada de "onde" fora de lugar;
  - sem palavras repetidas no mesmo parágrafo.
- **Números:** no máximo um dado por parágrafo, arredondado e com fonte na primeira vez. Os 1,50 de apresentação dependem de letra, margens e recuo, que só aparecem no papel.

## 6. O que as provas policiais corrigidas mostram (pesquisa de 30/11/2026)

**Material:** padrões de resposta definitivos de 14 redações policiais da Cebraspe:
- PF 2018, 2021 e 2025 (Agente, Escrivão e Papiloscopista);
- PRF 2021, PCDF 2021 (Agente), PC AL 2021, PC SE 2021 (2 cargos);
- Depen 2021, PM AL 2021, PC PB 2021, Politec RO 2022;
- PC PE 2024 (Agente e Escrivão).

Também entram as **notas oficiais** da PC PE 2024 (editais 5 e 6, só a estatística, sem nomes) e **2 redações nota máxima** publicadas (Agente PF 2018 e PRF 2019, do mesmo aprovado).

A Cebraspe não publica as redações dos candidatos: o espelho individual só o próprio candidato vê. Por isso, o que existe em público é o padrão de resposta, as notas e as redações que os aprovados divulgam.

### 6.1 A nota de cada aspecto é uma lista de conferência

O corretor procura no texto **as partes que o comando nomeia**. Cada parte que falta derruba um degrau, em todas as provas:

| Prova | O comando pedia | Nota máxima só com |
|---|---|---|
| PRF 2021 | impacto da Lei Seca **e** possíveis causas | os dois; faltar a causa = 1 |
| PC AL 2021 | violência doméstica (conceito, exemplos, causas) | conceito **+** exemplo **+** causa (régua 0–4, um degrau por parte) |
| Depen 2021 | assistência educacional da LEP | as 2 modalidades **+** ensino fundamental obrigatório **+** algo a mais (nota 4) |
| PF 2025 Agente | papel da PF **e** crime cibernético; Big Data **e** mineração | os dois lados de cada aspecto; só um = 1 |
| PF 2025 Escrivão | redação oficial × impessoalidade **e** legalidade | os 2 princípios; só um = 2 ou 3 de 5 |
| PCDF 2021 | ações individuais, coletivas e organizacionais | um âmbito = 2, dois = 3, os três = 4 |

**Lição:** antes de escrever, sublinhe cada "e" e cada substantivo do aspecto. Cada um vira uma frase sua, com a palavra do comando.

### 6.2 Plural no comando = quantidade mínima

Quando o aspecto pede "ações", "medidas", "sugestões" ou "contribuições", a banca conta:
- **PF 2018:** nota máxima só para "mais de uma" sugestão (ou atividade) **e discutida**. Uma só, ou várias só citadas, dava nota mediana.
- **PC PB 2021:** uma ação = 1, duas = 2, **três ou mais = 3**.

**Lição:** aspecto no plural pede pelo menos 2 itens, de preferência 3, cada um com uma frase de efeito ("…, o que reduz…").

### 6.3 O que separa o conceito 2 do 3

Nas réguas de 0 a 3 a escada é a mesma:
- **0** = não abordou (ou "tangenciou", na PF 2025: passar perto do assunto também zera);
- **1** = mencionou, mas não desenvolveu;
- **2** = desenvolveu de forma superficial, inconsistente ou **desconectada do texto como um todo**;
- **3** = desenvolveu de forma **articulada com o tema e com os demais aspectos**.

O que leva ao 3 é amarrar o aspecto ao tema, não escrever bonito. Por isso a última frase do parágrafo volta ao tema.

### 6.4 O conteúdo esperado é o óbvio da matéria, com o nome da lei

Os padrões citam o que cai na prova objetiva:
- art. 144 da CF;
- Lei Maria da Penha (medida protetiva levada ao juiz em 48 h);
- LEP, arts. 18 e 19 (o Depen pontuou as duas modalidades pelo nome);
- Lei Seca e CTB;
- SUSP.

Sempre vem a ressalva de que "não há resposta única" e de que outras medidas valem. **Lição:** lei pelo nome + o que ela manda vale mais que estatística. As 2 redações nota máxima não têm nenhum número.

### 6.5 Como são as redações nota máxima (PF 2018 e PRF 2019)

- **Introdução curta:** uma frase de contexto e outra que anuncia os 3 aspectos com as palavras do comando.
- **Um parágrafo por aspecto:** cada um abre repetindo o aspecto ("Primeiramente, é importante destacar o papel constitucional e social da PF…").
- **Itens concretos com nome:** 2 ou 3 por parágrafo (Operação Lava-Jato; documentos para os venezuelanos em Roraima; "Semana do Trânsito"; o que o CTB manda o condutor fazer).
- **Propostas discutidas:** cada proposta vem com a consequência ("o que agilizaria…", "o que reduziria os gastos…").
- **Vocabulário simples:** sem citação de filósofo nem dado estatístico.

É o mesmo esqueleto dele (Inicialmente / Em seguida / Por fim).

### 6.6 As notas reais da PC PE 2024

**Agente:** 1.447 redações corrigidas.
- Média **24,1** de 30; mediana **24,9**.
- **25% ≥ 27,1**; **10% ≥ 28,6**; 6% ≥ 29; só 2 tiraram 30.
- 3,5% ficaram abaixo de 15 (eliminados).

**Escrivão:** 1.056 redações. Média 23,4; mediana 24,9; 8% abaixo de 15.

**Leitura:** uma redação "correta" fica perto de 25. Para entrar no quarto de cima (27 ou mais), é preciso conceito máximo em todos os aspectos e poucos erros. Basta um aspecto um degrau abaixo (−3,3 num aspecto de 10) para cair para ~26. Cada erro custa ~0,2 numa redação de 30 linhas.

**Recurso vale a pena:**
- **Agente:** 30% subiram a nota do provisório para o definitivo (mediana +1,2; média +1,8); só 3 desceram.
- **Escrivão:** 16% subiram (mediana +0,4).

Recorrer de cada aspecto e de cada erro marcado no espelho é rotina.

### 6.7 Na IA do site (01/12/2026)

As regras 6.1 a 6.4 entraram no prompt de `corrigir-paragrafo` (EXAME), valendo para o parágrafo e para a redação inteira:
- **Cada parte conta:** parte sem resposta = no máximo 2.
- **Plural pede quantidade:** pelo menos 2 itens explicados para o 3; um só = 2.
- **"Exemplos" no plural:** pedem 2 exemplos.
- **Tangenciar:** dá 0 ou 1.
- **Número não é obrigatório.**

**Teste com Haiku medium (o nível Econômica), 8 casos, US$ 0,02:**
- Os modelos b11a (conclusão, 2º desenvolvimento e redação inteira) e b07a (conclusão) tiraram 3.
- As versões sem uma parte (sem o poder público; sem a repressão) e com 1 só exemplo tiraram 2.
- O modelo e1 do 1º desenvolvimento tirou 2: ele diz "grande dimensão" sem mostrar a dimensão.

**Conferência dos 136 parágrafos modelo (01/12, US$ 0,45 no total):**
- **1ª rodada, sem repertório:** 120 tiraram 3. Das 16 abaixo, 7 eram introduções cobradas por todas as partes de cada aspecto no anúncio.
- **Ajuste no prompt:** a lista de conferência não vale para a introdução; o anúncio pode resumir o aspecto.
- **2ª rodada, com o repertório que o site manda:** 13 das 16 voltaram ao 3.
- **Reescritos** os 3 que caíram nas duas rodadas:
  - b05a p2: o presídio federal ganhou nome, lugar e efeito;
  - b09b fim: cada desafio e cada caminho ganhou o efeito;
  - e1 p1: entraram a dimensão (84 mil em 2025, quase 3 mil em PE) e as causas, e saiu o mito das 24 horas, que já está na conclusão.
- **Português:**
  - b03b fim: vírgula depois de "Somente com regras claras";
  - e5 intro: "pagam 80% da conta" virou "respondem por 80% dos gastos";
  - e3 intro: os 40 g passaram a ser presunção de usuário.
- **3ª rodada:** os 6 alterados tiraram 3, sem erro.

**Histórico dele pela regra nova (01/12, 46 correções, cada uma no modelo que ele tinha usado — 29 Sonnet, 16 Haiku, 1 Opus — US$ 1,53):**

| | Antes | Depois |
| --- | --- | --- |
| Introduções (11) com conceito 3 | 4 | 7 |
| Desenvolvimentos (25) com conceito 3 | 15 | 9 |
| Conclusões (5) com conceito 3 | 4 | 5 |
| Nota média dos parágrafos (0–10) | 7,31 | 7,05 |
| Nota média das 5 redações (0–30) | 22,6 | 23,7 |

- A regra antiga dava a mais no desenvolvimento e a menos na introdução.
- Das 8 quedas, 5 vêm de "exemplos" ou "experiências" no plural respondidos com 1 exemplo real e um 2º vago ou ainda não implementado (b05a duas vezes, b08a, b09b, e a redação b05a). As outras 3 vêm de uma parte do aspecto sem explicação (e2, b03a, e5).
- As 4 subidas são introduções e uma conclusão que a regra antiga punia por detalhes do anúncio.
- Nas redações inteiras houve subidas de 1 conceito (b02a, e8) que podem ser variação da própria IA: o mesmo texto, corrigido de novo, pode mudar 1 conceito.

### 6.8 Quando o tema é inteligência artificial (pesquisa de 31/12/2026)

Padrões definitivos da Cebraspe que cobraram IA:

| Prova | O que pedia | O que o padrão aceita |
|---|---|---|
| TCE-RS 2025 | aplicações na justiça, impactos positivos e riscos | riscos: viés dos programadores, falta de transparência ("caixa-preta") e **troca do juízo humano por uma decisão automática** |
| Univesp 2025 | ética no uso da IA na ciência (régua 0–4) | nota máxima com **pelo menos duas implicações éticas**, desenvolvidas |
| TCE-AC 2024 | IA no controle institucional e social | zera quem fala da IA "de um modo mais abrangente e geral do que o solicitado" |
| PF 2025 Agente | IA e aprendizado de máquina na investigação | os dois, de forma consistente; superficial = 2 de 4 |

Na PC MA 2026 (padrão preliminar, a prova policial mais recente), o conceito 2 é "desenvolvimento textual limitado ou pouco articulado", e o 3 é "de forma adequada e articulada".

**Regras para corrigir:**
- **Só tire conceito por motivo que está na régua:** parte do comando sem resposta, desenvolvimento superficial ou texto solto do tema. Não tire por faltar um exemplo que o comando não pediu, mesmo que ele esteja no texto motivador: os padrões dizem que não há resposta única.
- **Duas notas:** o conteúdo é a média de dois examinadores (edital, 9.8.4.1.1). Num caso de fronteira, diga a nota com o conceito de cima e a nota com o de baixo.
- **Dúvida de vocabulário** que não atrapalha o sentido vira dica, não erro.

## Fontes

- [Edital nº 1 – PC PE 2026, abertura (Cebraspe)](https://cdn.cebraspe.org.br/concursos/PC_PE_26/arquivos/D70610824B6BDD9266B820E9F9E5A3527D9125712B300C4F3A4A49DB948553E2.html), item 9.
- [Padrão de resposta da prova discursiva, PC PE 2024, cargo 1 (Agente)](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRAO_PRELIMINAR_DE_RESPOSTAS_CARGO_1.PDF).
- [Padrão de resposta da prova discursiva, PC PE 2024, cargo 3 (Escrivão)](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRAO_PRELIMINAR_DE_RESPOSTAS_CARGO_3.PDF).
- [Prova de Redação — critérios de avaliação (Cebraspe, 2015)](https://cdn.cebraspe.org.br/arquivos/PAS/Guia/Prova_de_Redacao_do_PAS_V11.pdf), com os critérios de apresentação e microestrutura usados pela banca.
- Padrões definitivos usados na seção 6 (todos no CDN da Cebraspe, lista pela API `apis.cebraspe.org.br/cebraspe/eventos/<EVENTO>`):
  - [PF 2018 Agente](https://cdn.cebraspe.org.br/concursos/PF_18/arquivos/PF_18_PADRO_DE_RESPOSTAS_CARGO_12.PDF);
  - [PF 2021 demais cargos](https://cdn.cebraspe.org.br/concursos/PF_21/arquivos/PF_DISC_PADRO_DE_RESPOSTA_DEFINITIVO__DEMAIS_CARGOS.PDF);
  - PF 2025: [Agente](https://cdn.cebraspe.org.br/concursos/PF_25/arquivos/0CDC7006A4690BB16A65E4064E3E743A8D9286BDF53D68B7A4DFFB4D93BE2F80.pdf), [Escrivão](https://cdn.cebraspe.org.br/concursos/PF_25/arquivos/BED10DDD2DF199141E039D379B67D1684667657D930051363CA8D882BCB62BFD.pdf) e [Papiloscopista](https://cdn.cebraspe.org.br/concursos/PF_25/arquivos/D6636F8BFD248E2B2E6D70908EF1B69278611FDD9AFA4270C126426875D182D2.pdf);
  - [PRF 2021](https://cdn.cebraspe.org.br/concursos/prf_21/arquivos/PRF_21_PADRAO_DE_RESPOSTA_DEFINITIVO.PDF);
  - [PCDF 2021 Agente](https://cdn.cebraspe.org.br/concursos/PC_DF_20_AGENTE/arquivos/PC_DF_20_AGENTE_PADRO_DE_RESPOSTA_DEFINITIVO.PDF);
  - [PC AL 2021](https://cdn.cebraspe.org.br/concursos/PC_AL_21/arquivos/PC_AL_21_PADRO_DE_RESPOSTA_DEFINITIVO.PDF);
  - PC SE 2021, [cargo 1](https://cdn.cebraspe.org.br/concursos/PC_SE_21/arquivos/PC_SE_21_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_01.PDF) e [cargo 2](https://cdn.cebraspe.org.br/concursos/PC_SE_21/arquivos/PC_SE_21_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_02.PDF);
  - [Depen 2021](https://cdn.cebraspe.org.br/concursos/DEPEN_20/arquivos/DEPEN_20_PADRO_DE_RESPOSTA_DEFINITIVO_CARGOS_01_A_07.PDF);
  - [PM AL 2021](https://cdn.cebraspe.org.br/concursos/PM_AL_21/arquivos/PM_AL_21_PADRO_DE_RESPOSTA_DEFINITIVO.PDF);
  - [PC PB 2021](https://cdn.cebraspe.org.br/concursos/PC_PB_21/arquivos/PC_PB_21_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_03_E_14_A_17.PDF);
  - [Politec RO 2022 Agente](https://cdn.cebraspe.org.br/concursos/POLITEC_RO_22/arquivos/POLITEC_RO_22_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_DE_AGENTE.PDF);
  - PC PE 2024, [Agente](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_01.PDF) e [Escrivão](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_03.PDF).
- Padrões da seção 6.8: [TCE-RS 2025](https://cdn.cebraspe.org.br/concursos/TCE_RS_25/arquivos/96B526EC4BBE9FDBE478C24DCB23323CCF5FFDFCF3137633010D35ABEF9F1FB3.pdf), [TCE-AC 2024](https://cdn.cebraspe.org.br/concursos/TCE_AC_24/arquivos/PADRO_DEFINITIVO_DE_RESPOSTA___CARGOS_1_A_13.PDF), [Univesp 2025](https://cdn.cebraspe.org.br/concursos/UNIVESP_25_PSS/arquivos/UNVESP_25_PSS_PADR%C3%83O%20DEFINITIVO%20DE%20RESPOSTA_PROVA%20DISCURSIVA.pdf) e [PC MA 2026](https://cdn.cebraspe.org.br/concursos/PC_MA_26_INVESTIGADOR/arquivos/7A0A4D02B9F1116BBCC780889B68A9AB3AD36C21D775ABAC9449265EFB4A4912.pdf).
- Notas da PC PE 2024: [Edital nº 5 (provisório)](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/ED_5_2023_PC_PE_RES_FINAL_OBJ_PROV_DISC.PDF) e [Edital nº 6 (definitivo)](https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/ED_6_2023_PC_PE_RES_FINAL_DISC_CONV_PROVA_PRATICA.PDF). Estatística calculada a partir das listas, sem guardar nomes.
- Redações nota máxima publicadas pelo cursinho do aprovado: [PF 2018](https://blog.alfaconcursos.com.br/concurso-pf-redacao-nota-maxima/) e [PRF 2019](https://blog.alfaconcursos.com.br/concurso-prf-exemplo-redacao-nota-maxima/).
- Apoio, não oficial: [Estratégia — Redação PF e PRF](https://portal.estrategia.com/concursos/seguranca/redacao-pf-e-prf-como-fazer-uma-redacao-nota-maxima/), que estima a estrutura em cerca de 5% da nota, em linha com os 1,50 de 30 da PC PE 2024.
