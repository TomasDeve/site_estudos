// Põe nas questões reais do caderno de Informática as figuras ORIGINAIS da prova (recortes do PDF oficial),
// no lugar das descrições entre colchetes. Rodar no html do caderno antes de figuras.mjs.
// Uso: node tools/caderno-site/originais-informatica.mjs <entrada.html> <saida.html>
// Provas (cdn.cebraspe.org.br/concursos): PC_PE_23 954PC_PE001 p. 8 (Q37) · PC_RO_22 733_PCROAGENTE_001 p. 2
// (Q42 e Q43) · SEDUC_PI_25_PROFESSOR, cargo 9, p. 3 (Q25). Os data-b que ficam não mudam: grifos no lugar.
import { readFileSync, writeFileSync } from "node:fs";

const PASTA = "/cadernos/informatica/";
const img = (arq, w, h, alt) => `<img src="${PASTA}${arq}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
const quadro = (...itens) =>
  `<figure class="tela" data-nt=""><div class="tela-l">${itens
    .map(([larg, rot, i]) => `<div class="tela-i" style="--w:${larg}px">${rot ? `<span class="tela-r">${rot}</span>` : ""}${i}</div>`)
    .join("")}</div></figure>`;
const icone = (arq, w, h, alt) => `<img class="fig-ico" data-nt="" src="${PASTA}${arq}.webp" width="${w}" height="${h}" alt="${alt}">`;
const faixa = `<div class="txt">${quadro([760, "", img("prova-pcro22-faixa", 1067, 127, "Faixa de opções do Word com a guia Página Inicial aberta")])}</div>`;

const TROCAS = [
  [
    `<p data-b="392">[Na prova vinham duas figuras: a planilha 1 tinha dados nas células de A1 a B7 (duas colunas e sete linhas); a planilha 2 mostrava os mesmos dados deitados, em duas linhas e sete colunas.]</p>`,
    quadro(
      [215, "planilha 1", img("prova-pcpe24-q37-planilha1", 352, 403, "Planilha 1: nomes de José a Juliana em A1 a A7 e números em B1 a B7")],
      [600, "planilha 2", img("prova-pcpe24-q37-planilha2", 981, 122, "Planilha 2: os mesmos nomes numa linha e os números na linha de baixo")]
    ),
  ],
  [
    `inserir tabela por meio de um atalho de teclado (na prova, as teclas vinham como figuras).`,
    `inserir tabela com o comando ${icone("prova-pcpe24-q37-teclas", 442, 90, "Ctrl + Alt + T")}.`,
  ],
  [
    `<p data-b="834">[Na prova, a questão mostrava o botão Sumário da guia Inserir do Word na Web.]</p>`,
    quadro([560, "", img("prova-seducpi26-q25", 813, 288, "Guia Inserir do Word na Web com o botão Sumário destacado")]),
  ],
  [`a opção Sumário do menu Inserir permite a criação de`, `a opção Sumário do menu Inserir, ilustrada acima, permite a criação de`],
  [
    `<div class="en"><p data-b="1085">No MS Word, o botão [ícone: quadrado dividido em quatro partes por linhas pontilhadas, com a borda de baixo em traço contínuo] indica`,
    `${faixa}<div class="en"><p data-b="1085">No MS Word, o botão ${icone("prova-pcro22-q42", 173, 113, "ícone: quadrado dividido em quatro por linhas pontilhadas, com a borda de baixo contínua")} indica`,
  ],
  [`Na prova o ícone vinha em figura: um quadrado dividido em quatro`, `O desenho é um quadrado dividido em quatro`],
  [
    `<div class="en"><p data-b="1185">No MS Word, o botão [ícone: letras “ab” com uma caneta inclinada sobre elas e uma barra amarela embaixo] da barra`,
    `${faixa}<div class="en"><p data-b="1185">No MS Word, o botão ${icone("prova-pcro22-q43", 172, 112, "ícone: letras ab com uma caneta e uma barra embaixo")} da barra`,
  ],
];

export function porOriginais(html) {
  for (const [de, para] of TROCAS) {
    if (html.includes(para)) continue; // já trocado
    if (html.split(de).length !== 2) throw new Error("trecho não encontrado (ou repetido): " + de.slice(0, 80));
    html = html.replace(de, () => para);
  }
  return html;
}

const [entrada, saida] = process.argv.slice(2);
if (entrada && saida) {
  writeFileSync(saida, porOriginais(readFileSync(entrada, "utf8")));
  console.log("ok:", TROCAS.length, "trocas");
}
