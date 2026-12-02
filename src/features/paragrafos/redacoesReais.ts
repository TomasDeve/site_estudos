// Redações reais de provas policiais da Cebraspe com nota alta (90% ou mais), para estudo.
// A Cebraspe não publica as redações dos candidatos: estas foram mostradas pelos próprios
// aprovados (ou pelo cursinho deles). O texto fica no link da fonte; aqui só vai a análise
// (como cada parágrafo foi montado e por que a nota foi alta), escrita por nós.
// Pesquisa de 02/12/2026: nenhuma redação de polícia civil com nota publicada foi achada;
// por isso a seção também traz o que a banca esperava, pelos padrões de resposta oficiais.

export interface RedacaoReal {
  id: string;
  prova: string;
  tema: string;
  aspectos: string[];
  /** Como a nota aparece ("Nota máxima", "17,98 de 20"). */
  nota: string;
  /** Percentual da nota máxima, quando dá para calcular. */
  percentual?: number;
  /** Quem informou a nota e como (para ele saber o quanto confiar). */
  origemDaNota: string;
  /** O que cada parágrafo faz, na ordem. */
  paragrafos: string[];
  /** Por que tirou nota alta (o que vale copiar). */
  licoes: string[];
  fontes: { nome: string; url: string }[];
}

export const REDACOES_REAIS: RedacaoReal[] = [
  {
    id: "pf-2018-agente",
    prova: "PF 2018 · Agente",
    tema: "O papel da Polícia Federal no aprimoramento da democracia brasileira",
    aspectos: [
      "o papel constitucional e social da PF",
      "as contribuições que a PF já deu ao Estado democrático de direito",
      "sugestões de ações para o futuro",
    ],
    nota: "Nota máxima",
    percentual: 100,
    origemDaNota:
      "Informada pelo cursinho do aprovado (AlfaCon), que publicou a redação. Um vídeo de análise diz que foi a única nota máxima daquela prova.",
    paragrafos: [
      "Introdução: liga a PF à democracia e anuncia os 3 aspectos com as palavras do comando.",
      "Aspecto 1: o papel da PF pela Constituição (investigar crimes contra a ordem política e social e contra bens da União), amarrado aos direitos fundamentais.",
      "Aspecto 2: dois exemplos com nome: a Operação Lava Jato (transparência sobre a vida política) e a emissão de documentos para os imigrantes venezuelanos em Roraima (acesso à cidadania).",
      "Aspecto 3 e fecho: três sugestões (serviços de documentos pela internet, pesquisas de satisfação e investimento em sistemas), cada uma com o efeito, como agilidade e economia.",
    ],
    licoes: [
      "Só 4 parágrafos: o último responde ao aspecto 3 e já fecha o texto, como o seu \"Por fim\".",
      "Nenhum número: lei pelo nome (a Constituição) e exemplos com nome bastaram.",
      "Aspecto no plural (\"sugestões\") com 3 itens, e cada item diz o que melhora. O padrão oficial dava nota mediana para uma sugestão só ou para sugestões só listadas.",
    ],
    fontes: [
      { nome: "Redação e correção comentada (AlfaCon)", url: "https://blog.alfaconcursos.com.br/concurso-pf-veja-exemplo-de-redacao-nota-maxima/" },
      { nome: "Padrão de resposta oficial", url: "https://cdn.cebraspe.org.br/concursos/PF_18/arquivos/PF_18_PADRO_DE_RESPOSTAS_CARGO_12.PDF" },
      { nome: "Vídeo: análise das duas redações (Janaina Arruda)", url: "https://www.youtube.com/watch?v=wluj4tV0190" },
    ],
  },
  {
    id: "prf-2019",
    prova: "PRF 2019 (edital de 2018)",
    tema: "O combate às infrações de trânsito nas rodovias federais brasileiras",
    aspectos: [
      "medidas da PRF",
      "ações da sociedade e da administração pública",
      "ações individuais",
    ],
    nota: "Nota máxima",
    percentual: 100,
    origemDaNota:
      "Do mesmo aprovado da PF 2018, publicada pelo cursinho dele (AlfaCon). No vídeo de análise ele conta que a nota subiu até a máxima depois do recurso.",
    paragrafos: [
      "Introdução: o papel da PRF contra as infrações e o anúncio dos 3 aspectos.",
      "Aspecto 1 (PRF): campanhas educativas com nome (a Semana Nacional de Trânsito) e a fiscalização nas rodovias federais, com o efeito de cada uma.",
      "Aspecto 2 (sociedade e administração): o que o Código de Trânsito manda os órgãos de trânsito fazerem, mais sinalização, melhoria das vias e campanhas educativas.",
      "Aspecto 3 (indivíduo): o dever do motorista pelo Código de Trânsito (conferir o veículo antes de sair), manutenção, planejamento da viagem e respeito às regras.",
      "Conclusão: o trânsito seguro depende da PRF, da sociedade e de cada motorista juntos.",
    ],
    licoes: [
      "Cada parágrafo abre com o aspecto que responde. O corretor acha a resposta sem procurar.",
      "Os dois lados do aspecto 2 (sociedade e administração pública) aparecem, cada um com o seu item.",
      "Texto simples e letra legível. No vídeo de análise, a estrutura é chamada de \"cirúrgica\".",
    ],
    fontes: [
      { nome: "Redação e correção comentada (AlfaCon)", url: "https://blog.alfaconcursos.com.br/concurso-prf-exemplo-redacao-nota-maxima/" },
      { nome: "Padrão de resposta oficial", url: "https://cdn.cebraspe.org.br/concursos/PRF_18/arquivos/PRF_18___PADRO_DE_RESPOSTAS_DEFINITIVO.PDF" },
      { nome: "Vídeo: análise das duas redações (Janaina Arruda)", url: "https://www.youtube.com/watch?v=wluj4tV0190" },
    ],
  },
  {
    id: "prf-2021",
    prova: "PRF 2021",
    tema: "A inovação legislativa como instrumento para a redução dos acidentes de transporte terrestre",
    aspectos: [
      "o efeito do capítulo de crimes de trânsito do CTB sobre as mortes e as possíveis causas",
      "o efeito da Lei Seca sobre as mortes e as possíveis causas",
      "ações para reduzir os acidentes",
    ],
    nota: "17,98 de 20",
    percentual: 90,
    origemDaNota:
      "Informada pelo próprio candidato no vídeo em que mostra a redação. Ele diz que perdeu nota por um argumento que não batia com os textos e por erros de acento e grafia.",
    paragrafos: [
      "Introdução: os acidentes nas rodovias e o anúncio dos 3 aspectos.",
      "Aspecto 1: o Código de Trânsito (Lei 9.503/1997) e os crimes de trânsito, lendo o gráfico de mortes dos textos motivadores e dando as causas.",
      "Aspecto 2: a Lei Seca (Lei 11.705/2008), com o efeito sobre as mortes e as causas do que o gráfico mostra.",
      "Aspecto 3: ações concretas, como um sistema de dados integrado entre PRF, PM e agentes municipais para fiscalizar no lugar e na hora em que mais há acidentes.",
      "Conclusão: retoma a lei como ferramenta e fecha o texto.",
    ],
    licoes: [
      "Os aspectos pediam \"efeito e possíveis causas\": ele respondeu as duas partes de cada um.",
      "Usou o gráfico dos textos motivadores como dado. É permitido, desde que interpretado e não copiado.",
      "Mesmo com erros de português ficou com 90%: a nota vem primeiro de responder a cada parte do aspecto.",
    ],
    fontes: [
      { nome: "Vídeo do candidato: \"Minha redação (PRF 2021)\"", url: "https://www.youtube.com/watch?v=5noQhN0SQ6Y" },
      { nome: "Padrão de resposta oficial", url: "https://cdn.cebraspe.org.br/concursos/prf_21/arquivos/PRF_21_PADRAO_DE_RESPOSTA_DEFINITIVO.PDF" },
    ],
  },
];

export interface PadraoPolicial {
  prova: string;
  tema: string;
  /** O que a banca esperava em cada aspecto, resumido do padrão oficial. */
  esperado: string[];
  url: string;
}

/** O que a banca esperava nas polícias civis (padrões de resposta definitivos da Cebraspe). */
export const PADROES_POLICIAS_CIVIS: PadraoPolicial[] = [
  {
    prova: "PC PE 2024 · Agente",
    tema: "O investimento em segurança pública no Brasil",
    esperado: [
      "A realidade e as demandas da área, com investimento não só na repressão, mas também na prevenção.",
      "Um exemplo de investimento já adotado e eficaz, como o reconhecimento facial para achar foragidos ou um sistema integrado de dados criminais.",
      "Soluções para os entraves do investimento, sugeridas por você ou já propostas.",
    ],
    url: "https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_01.PDF",
  },
  {
    prova: "PC PE 2024 · Escrivão",
    tema: "Sistemas integrados de informações em segurança pública",
    esperado: [
      "Os entraves à troca de dados entre os órgãos, inclusive entre estados: não consultar dados de outro estado, estados que não repassam informação, bancos que não se comunicam.",
      "Um modelo de sistema integrado já adotado no Brasil, como o SUSP, ou um sistema estadual.",
      "Como o sistema integrado ajuda a combater o crime.",
    ],
    url: "https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_03.PDF",
  },
  {
    prova: "PCDF 2021 · Agente",
    tema: "O racismo recreativo",
    esperado: [
      "As características dessa prática.",
      "As consequências no ambiente de trabalho.",
      "Ações individuais, da sociedade e das organizações para acabar com ela: um âmbito só valia 2, os três valiam a nota máxima.",
    ],
    url: "https://cdn.cebraspe.org.br/concursos/PC_DF_20_AGENTE/arquivos/PC_DF_20_AGENTE_PADRO_DE_RESPOSTA_DEFINITIVO.PDF",
  },
  {
    prova: "PC AL 2021 · Agente e Escrivão",
    tema: "A polícia civil e o combate à violência doméstica",
    esperado: [
      "O conceito de violência doméstica, com exemplos e causas sociais ou culturais: cada parte que faltava descia um degrau.",
      "A relação entre a atuação da polícia civil e o enfrentamento dessa violência.",
      "Uma ação para melhorar essa atuação.",
    ],
    url: "https://cdn.cebraspe.org.br/concursos/PC_AL_21/arquivos/PC_AL_21_PADRO_DE_RESPOSTA_DEFINITIVO.PDF",
  },
  {
    prova: "PC PB 2021",
    tema: "O uso de tecnologias modernas na atividade policial",
    esperado: [
      "O uso de tecnologias modernas e inovadoras na atividade policial.",
      "No aspecto que pedia ações, uma valia 1, duas valiam 2 e três ou mais valiam a nota máxima.",
    ],
    url: "https://cdn.cebraspe.org.br/concursos/PC_PB_21/arquivos/PC_PB_21_PADRO_DE_RESPOSTA_DEFINITIVO_CARGO_03_E_14_A_17.PDF",
  },
];
