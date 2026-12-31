// As propostas que mais podem cair na PC PE, da mais provável à menos provável. A meta
// dele (01/12/2026) é uma redação digitada por dia, em qualquer uma delas; a escolha de um
// tema por semana saiu (a tabela redacao_semanas ficou só como histórico).
//
// Critério da ordem (pesquisa de 05/11/2026):
// - a PC PE cobra "tema relevante e atual na área de segurança pública" e, em 2024, foi de
//   gestão: investimento (Agente) e integração de sistemas (Escrivão);
// - as provas policiais recentes da Cebraspe: investigação na era dos dados (PF 2025),
//   violência contra a mulher (PCDF 2021, PC AL 2021), racismo (PCDF 2021), polícia e
//   direitos (PF 2019 e 2021), regulação das redes (PCDF 2025), armas (PCDF 2013),
//   sistema prisional (SERES PE 2017);
// - o que está em alta em 2026: Lei Antifacção (15.358), EC 142 (PEC da Segurança, 3/12),
//   golpes digitais, falta de efetivo nas polícias civis (FBSP, ago. 2026).
// - 12/12/2026: entraram 4 temas novos (e11 a e14): papel da Polícia Civil, proibição das
//   bets (MP 1.394/2026), atendimento às vítimas e violência contra a pessoa idosa.
// - 17/12/2026: as bets (e12) foram para o fim, como "possível": a MP ainda tramita, e ele
//   acha pouco provável a banca escolher um tema que pode mudar até a prova.
// - 22/12/2026: entrou o e17, tema da PC MA (Cebraspe, 6/12/2026), com os aspectos da prova.
// - 31/12/2026: entrou o e18, proposta do 2º Simulado Missão, ao lado do e8 (mesmo assunto).

import { TEMAS, type TemaParagrafo } from "./paragrafos";

export type Chance = "muito alta" | "alta" | "média" | "possível";

export interface PropostaSemana {
  temaId: string;
  chance: Chance;
  /** Por que pode cair (1 ou 2 frases). */
  porque: string;
  /** Temas parecidos que o mesmo repertório resolve. */
  serveTambem: string[];
}

export const PROPOSTAS_SEMANA: PropostaSemana[] = [
  {
    temaId: "b05a",
    chance: "muito alta",
    porque:
      "É o tema mais quente de 2026: a Lei Antifacção (Lei 15.358/2026) vale desde março, e a Emenda Constitucional 142, de dezembro, endurece as regras contra as facções.",
    serveTambem: ["crime organizado", "milícias", "tráfico de drogas", "domínio de territórios", "presídios"],
  },
  {
    temaId: "e5",
    chance: "muito alta",
    porque:
      "A PEC da Segurança virou a Emenda Constitucional 142 em 3/12/2026 e levou o SUSP para a Constituição. É tema de gestão, como os dois da PC PE 2024 (investimento e integração).",
    serveTambem: ["SUSP", "integração entre as polícias", "financiamento da segurança", "guardas e polícias municipais", "segurança, dever de todos"],
  },
  {
    temaId: "b07a",
    chance: "muito alta",
    porque: "O estelionato é o crime que mais cresce no país, e a PF 2025 cobrou investigação na era dos dados.",
    serveTambem: ["crimes cibernéticos", "roubo de celulares", "golpes contra idosos", "fraudes bancárias e Pix", "investigação digital"],
  },
  {
    temaId: "e11",
    chance: "alta",
    porque:
      "A Cebraspe gosta de pedir o papel do próprio órgão (PF 2018 e PF 2025), e a Lei Orgânica Nacional das Polícias Civis (Lei 14.735/2023) é recente. É o tema mais ligado ao cargo de Agente.",
    serveTambem: ["polícia judiciária", "inquérito policial", "investigação criminal", "impunidade", "valorização das polícias civis"],
  },
  {
    temaId: "b02a",
    chance: "alta",
    porque:
      "É o trabalho do Agente de Polícia Civil: investigar. Só 1 em cada 3 homicídios é esclarecido, e a banca gosta de ligar o tema ao cargo.",
    serveTambem: ["impunidade", "perícia e provas", "homicídios", "desaparecimento de pessoas", "proteção a testemunhas"],
  },
  {
    temaId: "e8",
    chance: "alta",
    porque:
      "A PF 2025 cobrou dados e tecnologia na investigação, e o padrão de resposta da PC PE 2024 aceitou o reconhecimento facial como exemplo.",
    serveTambem: ["reconhecimento facial", "big data", "câmeras corporais", "proteção de dados (LGPD)", "integração de sistemas"],
  },
  {
    temaId: "e18",
    chance: "alta",
    porque:
      "Proposta do 2º Simulado Missão. É o tema da IA visto por inteiro, e não só na investigação: a PF 2025 cobrou dados e tecnologia, e o marco legal da IA segue em debate no Congresso, com a votação adiada para 2027.",
    serveTambem: ["reconhecimento facial", "ética e discriminação", "proteção de dados (LGPD)", "capacitação dos agentes", "controle da atividade policial"],
  },
  {
    temaId: "b06a",
    chance: "alta",
    porque:
      "A Cebraspe repete o tema em provas policiais (PCDF 2021 e PC AL 2021), e o pacote antifeminicídio de 2024 aumentou as penas.",
    serveTambem: ["violência doméstica", "Lei Maria da Penha", "violência sexual", "atendimento à vítima", "delegacias da mulher"],
  },
  {
    temaId: "b12b",
    chance: "alta",
    porque:
      "O FBSP mostrou em agosto de 2026 que as polícias civis têm só 55% do efetivo previsto em lei. É tema de gestão ligado à própria carreira.",
    serveTambem: ["falta de efetivo", "concursos e formação", "condições de trabalho", "saúde mental do policial", "investimento"],
  },
  {
    temaId: "e17",
    chance: "média",
    porque:
      "Caiu na PC MA em 6/12/2026: mesma banca e cargo de investigador. Repetir igual é menos provável, mas a Cebraspe já usou o mesmo assunto em duas polícias no mesmo ano (violência contra a mulher, em 2021).",
    serveTambem: ["produção de provas", "cadeia de custódia", "uso da força", "tecnologia na investigação", "controle da atividade policial"],
  },
  {
    temaId: "e13",
    chance: "média",
    porque:
      "Liga o tema ao trabalho do Agente, que recebe a vítima na delegacia. A Cebraspe repete a violência contra a mulher em provas policiais, e a Emenda Constitucional 142 pôs os direitos da vítima na Constituição.",
    serveTambem: ["atendimento nas delegacias", "violência contra a mulher", "depoimento especial de crianças", "subnotificação", "direitos humanos"],
  },
  {
    temaId: "b09a",
    chance: "média",
    porque:
      "A Cebraspe gosta de \"polícia e direitos fundamentais\" (PF 2019 e PF 2021), e as câmeras corporais e a letalidade policial seguem em debate.",
    serveTambem: ["câmeras corporais", "direitos humanos", "racismo e abordagem policial", "confiança na polícia", "polícia comunitária"],
  },
  {
    temaId: "b10a",
    chance: "média",
    porque:
      "As facções nasceram nos presídios, e a Emenda Constitucional 142 criou o Sistema de Políticas Penais. A Cebraspe já cobrou o sistema prisional em PE (SERES 2017).",
    serveTambem: ["reincidência", "ressocialização", "egressos", "facções nos presídios", "Polícia Penal"],
  },
  {
    temaId: "e6",
    chance: "média",
    porque:
      "A Operação Carbono Oculto (2025) e a Lei Antifacção puseram o dinheiro do crime no centro: tomar os bens e usá-los na segurança.",
    serveTambem: ["asfixia financeira", "confisco de bens", "fintechs", "financiamento da segurança", "crime organizado"],
  },
  {
    temaId: "b07b",
    chance: "média",
    porque:
      "O ECA Digital (Lei 15.211/2025) vale desde março de 2026 e obriga as plataformas a proteger crianças e adolescentes.",
    serveTambem: ["violência sexual contra crianças", "ECA", "aliciamento on-line", "escolas", "plataformas digitais"],
  },
  {
    temaId: "b11a",
    chance: "média",
    porque:
      "A banca valoriza a prevenção, os jovens são as maiores vítimas da violência, e o 2º edital da PC PE incluiu o Estatuto da Juventude.",
    serveTambem: ["prevenção", "violência nas escolas", "drogas", "desigualdade social", "Estatuto da Juventude"],
  },
  {
    temaId: "e14",
    chance: "média",
    porque:
      "O país envelhece rápido (Censo 2022), os golpes contra aposentados cresceram, e a fraude no INSS (Operação Sem Desconto, 2025) pôs o tema no noticiário.",
    serveTambem: ["golpes contra idosos", "fraudes no INSS", "violência doméstica", "Estatuto da Pessoa Idosa", "abandono de incapaz"],
  },
  {
    temaId: "b12a",
    chance: "média",
    porque:
      "O adoecimento e o suicídio de policiais aparecem sempre nas listas de temas, e uma lei de 2023 criou um programa nacional para cuidar disso.",
    serveTambem: ["valorização profissional", "condições de trabalho", "letalidade policial", "suicídio"],
  },
  {
    temaId: "e10",
    chance: "possível",
    porque:
      "A Cebraspe cobrou desinformação e regulação das redes na PCDF 2025. Na PC PE entraria pelo lado da segurança: golpes, ameaças e ataques a escolas.",
    serveTambem: ["fake news e deepfakes", "redes sociais", "discurso de ódio", "ataques a escolas", "golpes digitais"],
  },
  {
    temaId: "b05b",
    chance: "possível",
    porque: "O controle de armas já caiu na Cebraspe (PCDF 2013), e os decretos de 2023 mudaram as regras para os CACs.",
    serveTambem: ["Estatuto do Desarmamento", "homicídios", "CACs", "facções", "rastreamento de armas"],
  },
  {
    temaId: "e12",
    chance: "possível",
    porque:
      "A MP 1.394/2026, que proibiu as bets, ainda depende do Congresso (prazo até 4/3/2027), e tema com lei em tramitação é arriscado para a banca. Fica de reserva, pelo lado da lavagem de dinheiro e do mercado clandestino.",
    serveTambem: ["jogos de azar e jogo do bicho", "lavagem de dinheiro", "endividamento e saúde mental", "publicidade e influenciadores", "crime organizado"],
  },
];

export function temaDaProposta(p: PropostaSemana): TemaParagrafo {
  return TEMAS.find((t) => t.id === p.temaId)!;
}

/** Posição (1 em diante) do tema na ordem de chance; null se não está na lista. */
export function posicaoDoTema(temaId: string): number | null {
  const i = PROPOSTAS_SEMANA.findIndex((p) => p.temaId === temaId);
  return i < 0 ? null : i + 1;
}
