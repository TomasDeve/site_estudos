// Depreciação: a vida de uma máquina, da compra até a venda.
import { bloco, com, COR, entre, GR, lin, mil, mistura, p, ret, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, coluna, conta, cruz, duelo, figura, flecha, grupo, lancamento, levar, lista, painel, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;
/** A máquina como um bloco de 100: 10 de residual embaixo e dez fatias de 9, que vão sendo gastas de cima para baixo. */
const vida = (x, base, w, px, { de, ate, corta, gasta = [], residual, W = 1 }) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    const q = p(t, corta, 0.6), r = p(t, residual ?? corta, 0.5);
    ret(x - w / 2, base - 10 * px, w, 10 * px - 2, { cor: r > 0 ? "#5c677d" : A, r: 6 });
    if (r) com({ a: r }, () => txt("residual 10.000", x, base - 5 * px, { fs: 25, fw: 900, max: w - 14 }));
    for (let i = 0; i < 10; i++) {
      const y = base - (10 + (i + 1) * 9) * px, n = 9 - i, g = gasta[n] == null ? 0 : p(t, gasta[n], 0.5);
      ret(x - w / 2, y, w, 9 * px - (q ? 3 : 0), { cor: A, r: q ? 5 : 0 });
      if (g) { ret(x - w / 2, y, w, 9 * px - 3, { cor: `rgba(20,27,45,${0.86 * g})`, r: 5, borda: COR.cinza, esp: 2, traco: [7, 6] }); }
      if (q) com({ a: q * (1 - g * 0.3) }, () => txt(g > 0.5 ? "gasto" : "9.000", x, y + 4.5 * px - 1, { fs: 24, fw: 800, cor: g > 0.5 ? COR.suave : "#fff" }));
    }
  });
};

export const cenas = [
  cena(0, (f) => {
    const c = f("a loja comprou"), dz = f("que vai trabalhar"), j = f("jogar o preço"), nj = f("não seria"), es = f("então o custo"), d = f("isso é"), v = f("vamos"), q = [["quanto custou", "quanto custou"], ["quanto já gastou", "quanto já"], ["quanto ainda vale", "quanto ainda"], ["por quanto foi vendida", "e por quanto"]];
    const cal = calendario(220, 560, 1020, Array.from({ length: 10 }, (_, i) => `${i + 1}º`), dz, { h: 76 });
    return [
      grupo(0, v - 0.1, [figura("maquina", 124, 250, 112, c, { nome: "10 anos", fs: 34 }), cal.peca, (t) => { const k = vis(t, j); if (k > 0) com({ a: k }, () => { for (let i = 0; i < 10; i++) { const s = p(t, es + i * 0.14, 0.8, vaivem), x = mistura(cal.x(0), cal.x(i), s), y = mistura(512 - i * 40, 512, s) - Math.sin(s * Math.PI) * 40; ret(x - cal.w / 2 + 4, y, cal.w - 8, 36, { cor: s > 0.5 ? COR.verde : D, r: 7 }); } }); }, cruz(430, 300, 46, nj, { ate: es - 0.1 }), texto("tudo no primeiro ano?", 720, 300, j + 1, { fs: 38, fw: 900, ate: es - 0.1 }), texto("espalhado pelos anos de uso", 760, 250, es, { fs: 38 }), tag("isso é DEPRECIAR", 760, 340, d, { fs: 50 })]),
      grupo(v, null, [titulo("A vida dela, em quatro perguntas", v), figura("maquina", 200, 420, 170, v), q.map(([s, t0], i) => recado(s, 790, 230 + i * 118, 760, f(t0), { fs: 42, cor: [A, D, COR.amarelo, R][i], h: 94 }))]),
    ];
  }),
  cena(1, (f) => {
    const a = f("preço noventa"), t3 = f("e o treinamento"), fo = f("fica fora"), pe = f("ele prepara"), de = f("é despesa"), im = f("e se tiver");
    return [
      calculo(50, 100, 600, [[a, "preço", 90], [f("frete"), "+ frete", 4], [f("instalação"), "+ instalação", 6], [f("custo cem"), "CUSTO", 100, { total: true }]], { de: a, fs: 40, H: 84 }), texto("foi preciso para ela ficar pronta", 350, 500, f("tudo isso"), { fs: 33, cor: "#8ce99a" }),
      figura("maquina", 950, 190, 120, 0.2), painel(700, 320, 530, 240, t3, { cor: D, titulo: "TREINAMENTO: 3.000" }), figura("curso", 800, 455, 76, t3), texto("prepara as pessoas,\nnão a máquina", 1040, 430, pe, { fs: 30, w: 360 }), tag("DESPESA", 1040, 512, de, { cor: D, txtCor: "#fff", fs: 34 }), cruz(800, 455, 46, fo), recado("imposto que dá para recuperar? Também sai do custo", 640, 640, 1140, im, { fs: 35 }),
    ];
  }),
  cena(2, (f) => {
    const r = f("a loja ainda"), vr = f("é o valor"), ga = f("esse pedaço"), se = f("então separe"), c = f("cem menos"), no = f("noventa mil"), pa = f("nove mil por"), me = f("por mês"), er = f("quem esquece");
    return [
      vida(960, 660, 330, 5.5, { de: 0, corta: f("por dez anos"), residual: vr }), calculo(50, 120, 640, [[c, "custo", 100], [f("menos dez"), "− valor residual", 10, { cor: "#b8c0d9" }], [no, "vai ser gasto", 90], [pa, "÷ 10 anos", 9, { total: true }], [me, "por mês", "750", { cor: "#8ce99a" }]], { de: se, fs: 38, H: 76, titulo: "separe ANTES de dividir" }),
      texto("no fim, ela ainda será vendida por 10.000", 370, 200, r, { fs: 32, ate: se - 0.1 }), tag("VALOR RESIDUAL", 370, 290, vr, { fs: 46, cor: "#dfe5f5", ate: se - 0.1 }), texto("esse pedaço não vai ser gasto", 370, 370, ga, { fs: 33, ate: se - 0.1 }), texto("esqueceu o residual: 10.000 por ano", 350, 640, er, { fs: 32 }), cruz(660, 640, 24, er + 1.5),
    ];
  }),
  cena(3, (f) => {
    const pr = f("ficou pronta"), cp = f("não é o dia"), lg = f("nem o dia"), ab = f("ela ficou pronta em"), co = f("de abril"), n9 = f("são nove"), x = f("nove vezes"), er = f("quem não");
    const c = calendario(40, 318, 1200, ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"], 0, { h: 96, aceso: Array.from({ length: 9 }, (_, i) => [i + 3, co + i * 0.22, null, COR.verde]) });
    return [
      c.peca, figura("nota", c.x(1), 184, 64, cp, { nome: "compra" }), cruz(c.x(1), 184, 38, cp + 0.8), figura("maquina", c.x(3), 176, 82, pr, { nome: "PRONTA", fs: 30, cor: COR.verde, pisca: ab }), figura("luz", c.x(5), 184, 64, lg, { nome: "ligaram" }), cruz(c.x(5), 184, 38, lg + 0.8),
      (t) => { for (let i = 0; i < 9; i++) { const k = p(t, n9 + i * 0.12, 0.3); if (k) com({ a: k }, () => { ret(c.x(i + 3) - c.w / 2, 432, c.w, 54, { cor: A, r: 8 }); txt("750", c.x(i + 3), 460, { fs: 28, fw: 900 }); }); } },
      tag("9 meses × 750 = 6.750", 640, 562, x, { fs: 46 }), texto("usou o ano cheio: 9.000", 620, 642, er, { fs: 36 }), cruz(880, 642, 26, er + 1.6),
    ];
  }),
  cena(4, (f) => {
    const q = f("quatro vezes"), c = f("cem menos"), vc = f("é o valor"), fi = f("quando ele"), nz = f("não desce");
    return [
      titulo("4 anos depois", 0, { y: 104 }), vida(960, 660, 330, 5.2, { de: 0, corta: 0, gasta: [0, 1, 2, 3].map((i) => q + i * 0.5).concat([0, 1, 2, 3, 4, 5].map((i) => fi + i * 0.25)) }),
      calculo(50, 170, 640, [[c, "custo", 100], [q, "− depreciação acumulada", 36, { cor: "#ffc078" }], [f("sessenta e quatro"), "VALOR CONTÁBIL", 64, { total: true, cor: COR.amarelo }]], { de: q, fs: 37, H: 94 }), texto("4 anos × 9.000 = 36.000", 370, 530, q + 1, { fs: 34 }), tag("parou no residual: não vai a zero", 370, 626, fi + 1.6, { fs: 35, pisca: nz }),
    ];
  }),
  cena(5, (f) => {
    const d = f("débito em"), c = f("crédito em"), b = f("e o banco"), nm = f("nem se"), l = f("o lucro"), ac = f("a acumulada"), re = f("é uma"), np = f("não procure");
    return [
      conta(40, 110, "D", "Despesa com depreciação", { w: 430, h: 130, ic: "desg", v: 0, mov: [[d, 0.75]], de: 0, fs: 27 }), conta(490, 110, "A", "Depreciação acumulada", { w: 410, h: 130, ic: "desg", v: 36, red: true, mov: [[c, 0.75]], de: 0, fs: 27 }), conta(920, 110, "A", "Banco", { w: 320, h: 130, ic: "banco", v: 50, de: b, fs: 27, brilho: [nm] }), tag("nem se mexeu", 1080, 280, nm, { fs: 32, cor: "#fff" }),
      lancamento(60, 320, 760, [["D", "Despesa com depreciação", "750", d], ["C", "Depreciação acumulada", "750", c]], { de: d, fs: 34, titulo: "todo mês" }), texto("o lucro diminui,\ne nenhum real saiu", 1050, 396, l, { fs: 36, fw: 900, w: 400, cor: COR.amarelo }),
      tag("mora no ATIVO, com saldo CREDOR", 440, 572, ac, { cor: A, txtCor: "#fff", fs: 38 }), tag("é uma REDUTORA", 1000, 572, re, { fs: 38 }), texto("não procure no passivo", 640, 656, np, { fs: 34, cor: "#ff8787", fw: 900 }),
    ];
  }),
  cena(6, (f) => {
    const v = f("agora a"), c = f("ela valia"), g = f("ganho de"), nc = f("não compare"), po = f("trinta e seis"), ja = f("você já"), s = f("é sempre");
    return [
      titulo("Vendeu por 70.000: ganhou ou perdeu?", v, { fs: 42 }), coluna(180, 620, 230, 4.2, [{ g: "A", nome: "Valia", mov: [[c, 64]] }], { de: c }), coluna(440, 620, 230, 4.2, [{ g: "R", nome: "Vendeu", mov: [[v + 1.5, 70]] }], { de: v }),
      (t) => { const k = p(t, g, 0.5); if (k) com({ a: k }, () => lin([[60, 620 - 64 * 4.2], [560, 620 - 64 * 4.2]], { cor: COR.amarelo, esp: 5, traco: [14, 10] })); }, tag("GANHO de 6.000", 440, 260, g, { cor: COR.verde, txtCor: "#fff", fs: 40 }),
      coluna(740, 620, 230, 4.2, [{ g: "N", nome: "Comprou", mov: [[nc, 100]] }], { de: nc }), cruz(740, 300, 62, nc + 1.2), texto("36.000 já tinham\nvirado despesa", 1070, 270, po, { fs: 34, w: 380 }), texto("você já errou uma dessas", 1070, 400, ja, { fs: 30, cor: "#ffa94d" }), tag("compare com o", 1070, 490, s, { fs: 34 }), tag("VALOR CONTÁBIL", 1070, 556, s + 0.3, { fs: 42 }), texto("valor contábil", 180, 658, c, { fs: 29, cor: COR.suave }),
    ];
  }),
  cena(7, (f) => {
    const m = f("sai o custo"), d = f("sai a depreciação"), b = f("entram setenta"), g = f("e o que falta"), s = f("seis no"), t6 = f("cento e seis"), se = f("se ela"), pe = f("perda de"), va = f("e isso vai");
    return [
      lancamento(40, 100, 690, [["D", "Depreciação acumulada", 36, d], ["D", "Banco", 70, b], ["C", "Máquina", 100, m], ["C", "Ganho na venda", 6, s]], { de: f("no lançamento"), fs: 35, titulo: "a máquina some por inteiro" }),
      coluna(890, 520, 210, 3.2, [{ g: "A", nome: "Deprec.", mov: [[d, 36]] }, { g: "A", nome: "Banco", mov: [[b, 70]] }], { de: m, fs: 27 }), coluna(1130, 520, 210, 3.2, [{ g: "A", nome: "Máquina", mov: [[m, 100]] }, { g: "R", nome: "", rot: null, mov: [[s, 6]] }], { de: m, fs: 27 }), texto("débito", 890, 552, m, { fs: 29, cor: COR.suave }), texto("crédito", 1130, 552, m, { fs: 29, cor: COR.suave }), tag("106.000 = 106.000", 1010, 100, t6, { fs: 34 }), texto("ganho 6.000", 1130, 160, s, { fs: 27, fw: 800, cor: "#8ce99a" }),
      texto("falta 6 no crédito: é o ganho", 385, 450, g, { fs: 33, cor: COR.amarelo }), texto("se vendesse por 60.000, faltariam 4.000 no débito", 480, 606, se, { fs: 32 }), tag("PERDA", 980, 606, pe, { cor: COR.vermelho, txtCor: "#fff", fs: 36 }), tag("vai para OUTRAS receitas ou OUTRAS despesas", 640, 668, va, { fs: 33 }),
    ];
  }),
  cena(8, (f) => {
    const C = [["DEPRECIA", "dá para tocar", A, f("o que dá"), [["maquina", "máquina", "como máquina"], ["carro", "carro", "carro"], ["predio", "prédio", "e prédio"]], f("deprecia")], ["AMORTIZA", "não dá para tocar", PL, f("o que não"), [["pc", "programa", "programa"], ["marca", "patente", "patente"], ["contrato", "direito de uso", "direito de"]], f("amortiza")], ["SOFRE EXAUSTÃO", "vem da natureza e acaba", "#2b8a3e", f("e o que vem"), [["mina", "mina", "mina"], ["arvore", "floresta", "e floresta"]], f("sofre")]];
    return [titulo("O nome muda com o bem", 0, { y: 104 }), C.map(([n, s, cor, t0, its, tn], i) => { const x = 40 + i * 407; return [painel(x, 150, 386, 530, t0, { cor }), texto(s, x + 193, 196, t0, { fs: 30, fw: 800, max: 360 }), its.map(([ic, nome, q], j) => [figura(ic, x + 90, 290 + j * 110, 62, f(q)), texto(nome, x + 158, 290 + j * 110, f(q), { fs: 32, a: "left" })]), tag(n, x + 193, 628, tn, { cor, txtCor: "#fff", fs: 36 })]; })];
  }),
  cena(9, (f) => {
    const g = f("o goodwill"), v = f("é o valor"), n = f("ele não tem"), t0 = f("todo ano"), a = f("ainda vale"), s = f("se vale"), m = f("num simulado"), ig = f("com o intangível");
    return [
      tag("GOODWILL", 640, 116, g, { fs: 56 }), figura("predio", 170, 290, 110, v), texto("o valor a mais pago por uma empresa\nque promete dar lucro", 760, 250, v, { fs: 36, w: 900 }), tag("sem prazo: NÃO AMORTIZA", 760, 350, n, { cor: COR.vermelho, txtCor: "#fff", fs: 42 }), texto("intangível sem prazo: igual", 760, 418, ig, { fs: 31, cor: COR.suave }),
      figura("lupa", 170, 540, 100, t0, { nome: "teste todo ano", fs: 31 }), recado("Ainda vale tudo isso?", 560, 540, 480, a, { fs: 38 }), flecha(815, 540, 910, 540, s), tag("vale menos: PERDA", 1085, 540, s + 0.3, { cor: D, txtCor: "#fff", fs: 32 }), texto("num simulado, você marcou que amortizava", 760, 650, m, { fs: 32, cor: "#ffa94d" }),
    ];
  }),
  cena(10, (f) => {
    const L = [["carro", "Veículos e computadores", "5 anos", "20%", f("veículos e")], ["maquina", "Máquinas e móveis", "10 anos", "10%", f("máquinas e")], ["predio", "Prédios", "25 anos", "4%", f("prédios")], ["terreno", "Terreno", "não deprecia", "", f("e terreno")]], v = f("vendeu o"), s = f("separe os");
    return [
      titulo("As vidas úteis", 0, { y: 104 }), L.map(([ic, n, a, q, t0], i) => { const y = 156 + i * 112, pc = f(["vinte por", "dez por", "quatro por", "porque não"][i]); return [painel(80, y, 1120, 98, t0, { cor: i === 3 ? COR.vermelho : A }), figura(ic, 150, y + 49, 54, t0), texto(n, 220, y + 50, t0, { fs: 36, fw: 800, a: "left" }), texto(a, i === 3 ? 940 : 840, y + 50, t0 + 0.8, { fs: 38, fw: 900, cor: i === 3 ? "#ff8787" : COR.amarelo }), q && tag(`${q} ao ano`, 1070, y + 50, pc, { fs: 30 })]; }),
      tag("vendeu prédio com terreno? Separe os dois", 640, 656, v, { fs: 38, pisca: s }),
    ];
  }),
  cena(11, (f) => {
    const c = f("continua depreciando"), te = f("o tempo"), m = f("manutenção"), d = f("ela só para"), a = f("quando o bem"), b = f("ou quando");
    return [
      figura("maquina", 200, 210, 130, 0.3, { nome: "parada no galpão", fs: 31 }), tag("CONTINUA depreciando", 740, 160, c, { fs: 46 }), texto("o tempo também desgasta", 740, 236, te, { fs: 34 }), texto("manutenção também não para a conta", 740, 290, m, { fs: 34 }),
      texto("antes do fim, só para em DOIS casos", 640, 392, d, { fs: 38, fw: 900, cor: COR.amarelo }), painel(60, 440, 560, 220, a, { cor: P, titulo: "1. SAIU DA EMPRESA" }), figura("caminhao", 340, 570, 84, a), painel(660, 440, 560, 220, b, { cor: P, titulo: "2. MANTIDO PARA VENDA" }), figura("sacola", 940, 570, 84, b),
    ];
  }),
  cena(12, (f) => levar(0.01 + f("para levar"), [[f("tire o"), "Tire o residual ANTES de dividir", { cor: COR.amarelo, ic: "cal" }], [f("conte os"), "Conte os meses desde que ficou PRONTA", { cor: COR.verde, ic: "maquina" }], [f("e na"), "Na venda, compare com o VALOR CONTÁBIL", { cor: R, ic: "moeda" }]], { H: 130, fs: 40 })),
];
