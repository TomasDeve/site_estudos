// Competência: um calendário, o fato em um mês e o dinheiro em outro.
import { com, COR, GR, lin, mil, p, ret, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, conta, cruz, duelo, figura, flecha, fluxo, grupo, lancamento, levar, medidor, painel, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;
const MESES = ["OUT", "NOV", "DEZ", "JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET"];
/** Calendário com o que aconteceu embaixo de cada mês: coisas = [[mês, segundo, ícone, nome]]; marcas = [[mês, segundo, texto, cor]]. */
const agenda = (x, y, w, nomes, de, coisas, marcas, { ate, h = 110, tam = 88, fs = 31, dy = 0 } = {}) => {
  const c = calendario(x, y, w, nomes, de, { ate, h, aceso: marcas.filter((m) => m[4]).map(([i, s, , cor]) => [i, s, null, cor]) });
  return [c.peca, coisas.map(([i, s, ic, nome]) => figura(ic, c.x(i), y + h + 30 + tam * 0.78, tam, s, { ate, nome, fs, max: c.w + 60 })), marcas.map(([i, s, m, cor]) => tag(m, c.x(i), y + h + 104 + tam * 1.56 + dy, s, { ate, cor, txtCor: "#fff", fs }))];
};

export const cenas = [
  cena(0, (f) => {
    const q = f("a receita é"), e = f("é de março", 2), co = f("essa é"), ol = f("ela olha"), pe = f("em toda");
    return [
      agenda(190, 110, 900, ["MAR", "ABR", "MAI", "JUN"], 0, [[0, f("a loja vendeu"), "caminhao", "entregou"], [3, f("e só recebeu"), "din", "recebeu"]], [[0, e, "RECEITA de março", R, 1]]),
      texto("a receita é de março,\nou de junho?", 640, 350, q, { fs: 36, w: 480, ate: e - 0.1, cor: COR.amarelo }), tag("COMPETÊNCIA", 760, 462, co, { fs: 40, cor: PL, txtCor: "#fff" }),
      texto("olha para o que aconteceu, e não para o dinheiro", 640, 552, ol, { fs: 34 }), recado("Quando foi que o fato aconteceu?", 640, 636, 860, pe, { fs: 42, pisca: f("quando foi") }),
    ];
  }),
  cena(1, (f) => [
    duelo({ nome: "COMPETÊNCIA", cor: PL, ic: "cal", de: f("a competência registra"), linhas: [[f("quando o fato"), "quando o FATO acontece", COR.amarelo], [f("se ele não"), "o dinheiro não importa"], [f("o balanço e"), "balanço e DRE"]] }, { nome: "CAIXA", cor: "#2b8a3e", ic: "din", de: f("o caixa registra"), linhas: [[f("quando o dinheiro"), "quando o DINHEIRO entra ou sai", COR.amarelo], [f("se é ele"), "o dinheiro é que manda"], [f("só a demonstração"), "só os fluxos de caixa"]] }, { y: 90, h: 440, fs: 35 }),
    texto("procure o dinheiro na frase", 640, 580, f("então procure"), { fs: 34, ate: f("por isso") - 0.1, cor: COR.suave }), tag("pode ter lucro, e estar sem dinheiro", 640, 590, f("por isso"), { fs: 40 }), texto("vendeu muito, e vendeu fiado", 640, 664, f("vendeu muito"), { fs: 33 }),
  ]),
  cena(2, (f) => {
    const a = f("o empregado"), b = f("a luz foi");
    return [
      agenda(360, 84, 860, ["MARÇO", "ABRIL"], a, [[0, f("o empregado trabalhou"), "cracha", "trabalhou"], [1, f("e recebeu"), "din", "recebeu"]], [], { h: 86, tam: 76, fs: 29 }), tag("DESPESA de março", 180, 130, f("de março"), { cor: D, txtCor: "#fff", fs: 32 }), texto("em abril, só saiu\no dinheiro", 180, 230, f("em abril", 2), { fs: 30, w: 320 }),
      (t) => { const k = vis(t, b - 0.2); if (k) lin([[60, 372], [1220, 372]], { cor: COR.linha, esp: 4 }); },
      agenda(360, 394, 860, ["MARÇO", "ABRIL"], b, [[0, b, "luz", "gastou a luz"], [1, f("e a conta venceu"), "nota", "a conta venceu"]], [], { h: 86, tam: 76, fs: 29 }), tag("DESPESA de março", 180, 440, f("também é despesa"), { cor: D, txtCor: "#fff", fs: 32 }),
    ];
  }),
  cena(3, (f) => [
    agenda(190, 110, 900, ["MARÇO", "ABRIL", "MAIO"], 0, [[0, f("a loja pagou"), "din", "pagou o curso"], [2, f("e o curso"), "curso", "o curso acontece"]], [[0, f("tem um direito"), "DIREITO: ativo", A], [2, f("a despesa só"), "DESPESA de maio", D, 1]], { tam: 104, fs: 34, dy: 14 }),
    texto("em março, não tem despesa", 640, 590, f("em março", 2), { fs: 36 }), texto("ela pode cobrar o curso", 340, 660, f("ela pode"), { fs: 31, cor: COR.suave }),
  ]),
  cena(4, (f) => [
    agenda(190, 96, 900, ["MARÇO", "ABRIL", "MAIO"], 0, [[0, f("o cliente pagou"), "din", "o cliente pagou"], [2, f("e a mercadoria"), "caminhao", "entrega"]], [[0, f("é passivo"), "PASSIVO: deve a entrega", P], [2, f("a receita é"), "RECEITA de maio", R, 1]], { tam: 100, fs: 33, dy: 12 }),
    grupo(f("e se aparecer"), null, [figura("nota", 300, 612, 80, f("e se aparecer")), texto("data da nota fiscal?", 560, 612, f("e se aparecer"), { fs: 34 }), cruz(770, 612, 26, f("não mude")), tag("quem manda é a ENTREGA", 1010, 612, f("quem manda"), { fs: 32 })]),
  ]),
  cena(5, (f) => {
    const pg = f("em primeiro de"), q = f("quanto disso"), div = f("mil e quinhentos por"), m = [f("outubro novembro"), f("novembro"), f("dezembro")], dp = f("três vezes"), ou = f("os outros"), tr = f("treze mil"), co = f("começou no"), er = f("e quem marca");
    const c = calendario(40, 176, 1200, MESES, pg + 1.5, { h: 92, aceso: m.map((s, i) => [i, s, null, D]) });
    return [
      titulo("Seguro: 18.000 por 12 meses", pg, { y: 104 }), texto("quanto é despesa até o fim do ano?", 640, 400, q, { fs: 38, ate: div - 0.1, cor: COR.amarelo }), c.peca,
      (t) => MESES.forEach((_, i) => { const k = p(t, div + i * 0.08, 0.4), g = i < 3 ? p(t, m[i], 0.4) : 0, v = i > 2 ? p(t, ou, 0.4) : 0; if (k) com({ a: k, y: (1 - k) * -40 + g * 14 }, () => { const X = c.x(i) - c.w / 2; ret(X, 292, c.w, 74, { cor: g ? D : v ? A : "#3b4a75", r: 9 }); txt("1.500", c.x(i), 330, { fs: 28, fw: 900, max: c.w - 8 }); }); }),
      tag("3 × 1.500 = 4.500", 232, 430, dp, { cor: D, txtCor: "#fff", fs: 36 }), texto("DESPESA do ano", 232, 490, f("essa é"), { fs: 33, fw: 900 }), tag("9 × 1.500 = 13.500", 790, 430, tr, { cor: A, txtCor: "#fff", fs: 36 }), texto("ATIVO: despesa antecipada", 790, 490, f("continuam no"), { fs: 33, fw: 900 }),
      texto("1º de outubro? Outubro conta inteiro", 640, 572, co, { fs: 35, cor: COR.amarelo }), texto("marcou 18.000: usou o regime de caixa", 620, 644, er, { fs: 35 }), cruz(1010, 644, 24, er + 1),
    ];
  }),
  cena(6, (f) => {
    const pg = f("a loja pagou"), s = f("o dinheiro sai"), at = f("os dois são"), np = f("o patrimônio líquido não"), m = f("a cada mês"), sim = f("aí sim"), er = f("e se ela");
    return [
      titulo("1. PAGUEI ANTES", f("o primeiro")), texto("12.000 por seis meses de aluguel", 480, 172, pg, { fs: 34 }), medidor(1010, 190, 190, 400, { v: 30, max: 60, mov: [[sim, -2]], parado: [np] }),
      fluxo({ ba: { g: "A", nome: "Banco", ic: "banco", x: 40, y: 250, w: 262, v: 40 }, ap: { g: "A", nome: "Aluguel a apropriar", ic: "aluguel", x: 320, y: 250, w: 364, v: 0 }, de: { g: "D", nome: "Despesa", ic: "calote", x: 702, y: 250, w: 262, v: 0, de: m } }, [{ t: s, de: "ba", para: "ap", v: 12, ic: "din", dur: 1.4 }, { t: m + 0.8, de: "ap", para: "de", v: 2, ic: "cal", dur: 1.4 }], { entra: pg, W: 280, H: 120 }),
      tag("os dois são ATIVO", 335, 430, at, { cor: A, txtCor: "#fff", fs: 34, ate: er - 0.1 }), texto("todo mês, 2.000 viram despesa", 480, 500, m, { fs: 34, ate: er - 0.1 }),
      recado("os 12.000 de uma vez na despesa?", 480, 480, 800, er, { fs: 36, cor: COR.vermelho }), texto("o lucro fica menor do que deveria", 480, 570, f("o lucro daquele"), { fs: 34 }), tag("SUBAVALIADO", 480, 644, f("a banca chama"), { cor: COR.vermelho, txtCor: "#fff", fs: 46 }),
    ];
  }),
  cena(7, (f) => {
    const m = f("salários de"), a = f("nasce a despesa"), b = f("sai o dinheiro"), d = f("débito na"), c = f("crédito em"), ab = f("em abril"), n = f("nenhuma despesa");
    return [
      titulo("2. USEI ANTES", f("usei e")), tag("MARÇO", 430, 180, m, { fs: 32, cor: "#fff" }), tag("ABRIL", 850, 180, ab, { fs: 32, cor: "#fff" }),
      fluxo({ de: { g: "D", nome: "Despesa de salários", ic: "cracha", x: 60, y: 230, v: 0 }, sp: { g: "P", nome: "Salários a pagar", ic: "divida", x: 480, y: 230, v: 0 }, ba: { g: "A", nome: "Banco", ic: "banco", x: 900, y: 230, v: 40 } }, [{ t: a, de: "sp", para: "de", v: 30, ic: "cracha", dur: 1.3 }, { t: b, de: "ba", para: "sp", v: 30, ic: "din", dur: 1.2 }], { entra: m, W: 320, H: 126 }),
      lancamento(60, 420, 560, [["D", "Despesa de salários", 30, d], ["C", "Salários a pagar", 30, c]], { de: d, titulo: "fim de março", fs: 31 }), lancamento(660, 420, 560, [["D", "Salários a pagar", 30, f("e some")], ["C", "Banco", 30, b]], { de: ab, titulo: "abril", fs: 31 }),
      tag("nenhuma despesa nova", 940, 654, n, { fs: 38 }),
    ];
  }),
  cena(8, (f) => {
    const l = f("a loja alugou"), e = f("entra dinheiro"), no = f("esse nome"), pa = f("e é passivo"), m = f("a cada mês"), o = f("de outubro"), s = f("é o seguro");
    return [
      titulo("3. RECEBI ANTES", f("recebi antes")), texto("30.000 adiantados, por seis meses de sala", 640, 172, l, { fs: 34 }),
      conta(60, 230, "A", "Banco", { w: 320, h: 126, ic: "banco", v: 10, de: l, mov: [[e, 30]] }), conta(480, 230, "P", "Receita a apropriar", { w: 320, h: 126, ic: "aluguel", v: 0, de: e - 0.2, mov: [[f("e nasce"), 30], [m, -5], [o, -10]], brilho: [no] }), conta(900, 230, "R", "Receita de aluguel", { w: 320, h: 126, ic: "moeda", v: 0, de: m - 0.3, mov: [[m + 1.3, 5], [o + 1.3, 10]] }),
      voa("din", 30, [640, 120], [110, 290], e - 0.9, { dur: 1 }), voa("cal", 5, [560, 290], [960, 290], m + 0.1, { dur: 1.3 }), voa("cal", 10, [560, 290], [960, 290], o + 0.1, { dur: 1.3 }),
      tag("tem RECEITA no nome, e é PASSIVO", 640, 440, no, { cor: P, txtCor: "#fff", fs: 42, pisca: pa }), texto("todo mês, 5.000 viram receita", 640, 520, m, { fs: 36 }), tag("outubro a dezembro: 15.000", 640, 590, o, { fs: 38 }), texto("é o seguro, visto do outro lado do balcão", 640, 664, s, { fs: 32, cor: COR.suave }),
    ];
  }),
  cena(9, (f) => {
    const s = f("serviço de"), a = f("nasce um direito"), m = f("em maio"), v = f("o direito vira"), n = f("receita nova");
    return [
      titulo("4. ENTREGUEI ANTES", f("entreguei e")), tag("MARÇO", 430, 190, s, { fs: 32, cor: "#fff" }), tag("MAIO", 850, 190, m, { fs: 32, cor: "#fff" }),
      fluxo({ re: { g: "R", nome: "Receita", ic: "moeda", x: 60, y: 250, v: 0 }, cl: { g: "A", nome: "Clientes", ic: "receber", x: 480, y: 250, v: 0 }, ba: { g: "A", nome: "Banco", ic: "banco", x: 900, y: 250, v: 10 } }, [{ t: a, de: "re", para: "cl", v: 5, ic: "receber", dur: 1.3 }, { t: v - 0.6, de: "cl", para: "ba", v: 5, ic: "din", dur: 1.4 }], { entra: s, W: 320, H: 126 }),
      texto("tudo em março", 430, 450, f("tudo em"), { fs: 38, fw: 900 }), texto("só vira dinheiro", 900, 450, v, { fs: 38, fw: 900 }), tag("receita nova: nenhuma", 640, 580, n, { fs: 46 }),
    ];
  }),
  cena(10, (f) => levar(0.01 + f("para levar"), [[f("ache o"), "Ache o mês do FATO, e esqueça o dinheiro", { cor: PL, ic: "cal" }], [f("pagou antes"), "Pagou antes: tem ATIVO", { cor: A, ic: "din" }], [f("recebeu antes"), "Recebeu antes: tem PASSIVO", { cor: P, ic: "divida" }], [f("e só conte"), "Conte só os meses que já passaram", { cor: COR.amarelo, ic: "relogio" }]])),
];
