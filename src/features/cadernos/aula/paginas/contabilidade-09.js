// Folha e provisões: um salário de 4.000 visto de três bolsos, e o que se guarda para perdas.
import { com, COR, GR, lin, mil, p, pulso, ret, tanque, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, coluna, conta, cruz, duelo, fatias, figura, flecha, grupo, lancamento, levar, lista, painel, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;

export const cenas = [
  cena(0, (f) => {
    const q = [["Quanto cai na\nconta dele?", "socio", A, "1.900", f("quanto cai")], ["Para quem a loja\nfica devendo?", "divida", P, "2.400", f("para quem")], ["Quanto custou\no mês?", "cracha", D, "5.120", f("e quanto")]], r = f("com três"), b = f("a banca vive");
    return [
      figura("cracha", 490, 180, 104, 0.3), texto("salário: 4.000", 600, 180, 1.2, { fs: 46, fw: 900, a: "left" }),
      q.map(([s, ic, cor, v, t0], i) => { const x = 40 + i * 407; return [painel(x, 300, 386, 290, t0, { cor }), figura(ic, x + 70, 366, 62, t0, { cor }), texto(s, x + 250, 366, t0, { fs: 30, fw: 800, w: 256 }), texto(v, x + 193, 510, r + i * 0.5, { fs: 64, fw: 900, cor: COR.amarelo })]; }),
      tag("a banca vive misturando as três", 640, 652, b, { fs: 38 }),
    ];
  }),
  cena(1, (f) => {
    const a = f("quatro mil"), b = f("ele já tinha"), c = f("o I N S S"), d = f("o imposto de"), e = f("faltam mil");
    return [
      calculo(50, 130, 590, [[a, "salário bruto", 4], [b, "− adiantamento", 1.6, { cor: "#8fb6ff" }], [c, "− INSS dele", 0.4, { cor: "#ff8787" }], [d, "− imposto de renda", 0.1, { cor: "#ff8787" }], [e, "salário líquido", 1.9, { total: true }]], { de: a, fs: 38, H: 82, titulo: "o bolso do empregado" }),
      fatias(810, 640, 240, 122, [[1.9, "Líquido", "#2b8a3e", e, true], [0.1, "IR", P, d], [0.4, "INSS", P, c], [1.6, "Já pegou", A, b]], { de: a, dx: 210, cheio: "#5c677d" }), texto("4.000", 810, 118, a, { fs: 38, fw: 900 }),
      tag("salário líquido a pagar", 345, 660, f("é o salário"), { fs: 36 }),
    ];
  }),
  cena(2, (f) => {
    const a = f("mil e novecentos"), b = f("e os quinhentos"), n = f("a loja não"), r = f("ela repassa"), c = f("são dois mil"), d = f("o adiantamento");
    return [
      titulo("Quanto a loja DEVE?", 0), coluna(250, 600, 300, 150, [{ g: "P", nome: "Salário", mov: [[a, 1.9]] }, { g: "P", nome: "Governo", mov: [[b, 0.5]] }], { de: a }), texto("2.400 de PASSIVO", 250, 640, c, { fs: 36, fw: 900, cor: "#ff9b9b" }),
      flecha(430, 482, 600, 482, a + 0.3), figura("socio", 680, 482, 80, a, { nome: "1.900 para ele", fs: 31 }), flecha(430, 276, 600, 256, r), figura("fisco", 680, 250, 80, b, { nome: "500 para o governo", fs: 31 }),
      texto("a loja não fica com eles:\nsó repassa", 1030, 275, n, { fs: 33, w: 420 }), painel(840, 420, 400, 220, d, { cor: A, titulo: "ADIANTAMENTO: 1.600" }), texto("já foi pago", 1040, 530, f("porque já"), { fs: 34 }), texto("não entra", 1040, 590, d + 0.8, { fs: 34, fw: 900, cor: "#ff8787" }),
    ];
  }),
  cena(3, (f) => {
    const a = f("quatro mil"), b = f("I N S S patronal"), c = f("F G T S"), d = f("despesa do mês"), e = f("os quinhentos"), g = f("não some"), i = f("o trabalho custou");
    return [
      titulo("Quanto CUSTOU o mês?", 0), calculo(50, 180, 590, [[a, "salário bruto, inteiro", 4], [b, "+ INSS patronal", 0.8, { cor: "#ffc078" }], [c, "+ FGTS", 0.32, { cor: "#ffc078" }], [d, "despesa do mês", 5.12, { total: true }]], { de: a, fs: 37, H: 70 }),
      coluna(930, 600, 300, 76, [{ g: "D", nome: "Salário", mov: [[a, 4]] }, { g: "D", nome: "INSS patronal", mov: [[b, 0.8]] }, { g: "D", nome: "FGTS", mov: [[c, 0.32]] }], { de: a, fs: 27 }), texto("FGTS 320", 1100, 222, c, { fs: 27, fw: 800, a: "left" }), texto("do bolso\nda loja", 1160, 285, f("e por cima"), { fs: 29, cor: "#ffc078", w: 160 }),
      texto("não importa para quem foi", 345, 530, i, { fs: 32, cor: COR.suave, ate: e - 0.1 }), recado("os 500 dele já estão dentro dos 4.000", 345, 556, 590, e, { fs: 31 }), texto("não some de novo", 345, 654, g, { fs: 38, fw: 900, cor: "#ff8787" }),
    ];
  }),
  cena(4, (f) => [
    duelo({ nome: "BOLSO DO EMPREGADO", cor: A, ic: "socio", de: f("do bolso do"), linhas: [[f("o I N S S dele"), "INSS dele"], [f("o imposto de"), "imposto de renda"], [f("e a contribuição"), "contribuição do sindicato"]] }, { nome: "BOLSO DA LOJA", cor: D, ic: "sacola", de: f("do bolso da"), linhas: [[f("sai o I N S S patronal"), "INSS patronal"], [f("e o F G T S"), "FGTS"]] }, { y: 90, h: 440, fs: 37 }),
    tag("a loja segura e repassa", 335, 584, f("a loja só"), { fs: 34, cor: "#d8e6ff" }), texto("FGTS não é desconto", 945, 580, f("o F G T S não"), { fs: 36, fw: 900, cor: COR.amarelo }), texto("é depósito que a empresa faz", 945, 634, f("é um depósito"), { fs: 32 }),
  ]),
  cena(5, (f) => {
    const a = f("cinquenta de despesa"), b = f("o adiantamento sai"), nm = f("a despesa nem"), ja = f("essa já"), c = f("sete mil"), dd = f("a dívida só"), e = f("quatorze mil"), tot = f("despesa total"), et = [f("primeiro lançamento"), f("os empregados"), f("depois os"), f("e por último")];
    return [
      (t) => ["1. bruto", "2. adiantamento", "3. descontos", "4. encargos"].forEach((s, i) => { const k = p(t, et[i], 0.4), at = k && (i === 3 || t < et[i + 1]); com({ a: 0.35 + 0.65 * k }, () => { ret(40 + i * 303, 84, 290, 56, { cor: at ? COR.amarelo : COR.painel, r: 28, borda: COR.linha }); txt(s, 185 + i * 303, 113, { fs: 31, fw: 900, cor: at ? COR.tinta : COR.texto }); }); }),
      conta(60, 260, "D", "Despesa", { w: 320, h: 130, ic: "cracha", v: 0, mov: [[a, 50], [e, 14]], brilho: [nm], fs: 28 }), conta(480, 260, "P", "Salários a pagar", { w: 320, h: 130, ic: "divida", v: 0, mov: [[a + 1.4, 50], [b + 1.2, -15], [c, -7]], fs: 28 }), conta(900, 185, "A", "Adiantamento", { w: 320, h: 124, ic: "din", v: 15, mov: [[b, -15]], de: et[1], fs: 28 }), conta(900, 350, "P", "A recolher", { w: 320, h: 124, ic: "fisco", v: 0, mov: [[c + 1.2, 7], [e + 1.2, 14]], de: et[2], fs: 28 }),
      voa("din", 15, [960, 245], [560, 320], b + 0.1, { dur: 1.2 }), voa("divida", 7, [560, 320], [960, 410], c + 0.1, { dur: 1.3 }),
      texto("a despesa nem se mexe: continua em 50.000", 640, 540, nm, { fs: 36, fw: 900, ate: et[2] - 0.1 }), texto("essa já te pegou", 640, 600, ja, { fs: 33, cor: "#ffa94d", ate: et[2] - 0.1 }), texto("a dívida só muda de dono", 640, 560, dd, { fs: 38, fw: 900, ate: et[3] - 0.1 }), texto("a mais: 14.000 de despesa e de dívida", 640, 540, e, { fs: 36 }), tag("DESPESA TOTAL: 64.000", 640, 620, tot, { cor: D, txtCor: "#fff", fs: 46 }),
    ];
  }),
  cena(6, (f) => {
    const s = f("um salário"), d = f("o décimo terceiro dividido"), d2 = f("dá trezentos"), fe = f("nas férias"), t3 = f("mais mil"), q = f("quatro mil e oitocentos"), q2 = f("por doze quatrocentos"), j = f("em junho"), m = f("mil e oitocentos"), ps = f("é passivo");
    const c = calendario(40, 470, 1200, ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"], d2, { h: 84, aceso: [0, 1, 2, 3, 4, 5].map((i) => [i, j + i * 0.28, null, P]) });
    return [
      texto("férias e 13º nascem um pouquinho por mês", 640, 100, 0.2, { fs: 36, fw: 900, cor: COR.amarelo }),
      calculo(50, 140, 570, [[s, "salário", 3.6], [d, "dividido por 12", ""], [d2, "por mês", 0.3, { total: true }]], { de: s, fs: 35, H: 66, titulo: "13º SALÁRIO" }), calculo(660, 140, 570, [[fe + 1, "salário", 3.6], [t3, "+ um terço", 1.2], [q, "total", 4.8], [q2, "por mês (÷ 12)", 0.4, { total: true }]], { de: fe, fs: 35, H: 56, titulo: "FÉRIAS" }),
      c.peca, [0, 1, 2, 3, 4, 5].map((i) => tag("300", c.x(i), 582, j + 0.3 + i * 0.28, { fs: 27, cor: "#ffdede" })), tag("6 × 300 = 1.800 de PASSIVO", 330, 650, m, { cor: P, txtCor: "#fff", fs: 36 }), texto("mesmo que só pague em dezembro", 940, 650, f("mesmo que"), { fs: 33 }),
    ];
  }),
  cena(7, (f) => {
    const q = f("ela vai"), de = f("então depende"), pa = f("provável e possível"), b = f("é aí que");
    return [
      grupo(0, de - 0.1, [figura("socio", 300, 330, 120, 0.3, { nome: "ex-empregado", fs: 32 }), flecha(420, 330, 540, 330, 1), figura("martelo", 640, 330, 120, 1.2, { nome: "justiça", fs: 32 }), flecha(740, 330, 860, 330, 1.8), figura("casa", 980, 330, 120, 2, { nome: "loja", fs: 32, disco: false }), texto("ela vai perder? Ninguém tem certeza", 640, 580, q, { fs: 42, fw: 900, cor: COR.amarelo })]),
      titulo("Depende da CHANCE", de, { y: 104 }),
      lista(110, 150, 1060, [[f("provável registra"), "PROVÁVEL: registra no balanço", { ic: "relatorio", cor: COR.vermelho, sub: "é a PROVISÃO" }], [f("possível só"), "POSSÍVEL: só na nota explicativa", { ic: "nota", cor: COR.amarelo, sub: "é o PASSIVO CONTINGENTE" }], [f("remota não"), "REMOTA: não faz nada", { ic: "lixo", cor: COR.verde, sub: "chance muito pequena" }]], { H: 140, fs: 40, foco: false }),
      tag("provável × possível: é aí que a banca troca", 640, 636, pa, { fs: 38, pisca: b }),
    ];
  }),
  cena(8, (f) => {
    const q = f("quinze mil de"), e = f("e quinze"), d = f("provisão é");
    return [
      titulo("Três coisas JUNTAS", f("precisa de")), lista(50, 160, 620, [[f("uma obrigação"), "Obrigação presente", { ic: "divida", cor: P, sub: "que veio do passado", ok: true }], [f("uma saída"), "Saída de dinheiro PROVÁVEL", { ic: "din", cor: COR.vermelho, ok: true }], [f("e um valor"), "Valor que dê para ESTIMAR", { ic: "cal", cor: COR.amarelo, ok: true }]], { H: 112, fs: 33, foco: false }),
      lancamento(710, 200, 520, [["D", "Despesa com provisão", 15, q], ["C", "Provisão (passivo)", 15, e]], { de: f("aqui tem"), fs: 31, titulo: "tem as três: registra" }), figura("martelo", 970, 440, 80, f("aqui tem")),
      recado("PROVISÃO: passivo de PRAZO ou de VALOR incertos", 640, 608, 1120, d, { fs: 41, pisca: f("prazo ou") }),
    ];
  }),
  cena(9, (f) => {
    const a = f("os clientes devem"), b = f("dez mil"), c = f("já existe"), d = f("seis mil"), e = f("a armadilha"), g = f("e essa conta"), h = f("ela diminui"), s = f("sobram cento");
    const tk = (t) => { const k = vis(t, b); if (k <= 0) return; com({ a: k }, () => { const v = 4 * p(t, c, 0.7, vaivem) + 6 * p(t, d, 0.9, vaivem); tanque(700, 180, 210, 340, v, 11.5, "#e8590c", { t, mexe: pulso(t, c, 1) + pulso(t, d, 1), rotulo: v > 1 ? mil(Math.round(v)) : "" }); const y = 514 - (10 / 11.5) * 328; lin([[676, y], [934, y]], { cor: COR.amarelo, esp: 6, traco: [14, 10] }); txt("precisa: 10.000", 805, 150, { fs: 27, fw: 900, cor: COR.amarelo }); txt("estimativa de perda", 805, 548, { fs: 27, cor: COR.suave }); }); };
    return [
      calculo(50, 150, 600, [[a, "clientes devem", 200], [b, "espera perder 5%", 10], [c, "já estimado", 4, { cor: "#8fb6ff" }], [d, "lança só o que falta", 6, { total: true }]], { de: a, fs: 36, H: 82 }), tk,
      texto("armadilha: lançar os 10.000 inteiros", 350, 560, e, { fs: 32, cor: "#ff8787" }), conta(950, 190, "A", "Clientes", { w: 300, h: 120, ic: "receber", v: 200, de: h - 0.2, fs: 28 }), conta(950, 350, "A", "Perda estimada", { w: 300, h: 120, ic: "calote", v: 10, red: true, de: h + 0.5, fs: 28 }), tag("190.000", 1100, 520, s, { fs: 44 }),
      tag("não é passivo: diminui o ATIVO", 640, 644, g, { cor: A, txtCor: "#fff", fs: 42 }),
    ];
  }),
  cena(10, (f) => {
    const q = f("um cliente quebra"), ja = f("a despesa já"), dv = f("ele devia"), a = f("sai de clientes"), b = f("e sai da"), ig = f("e o líquido"), n = f("nenhuma despesa");
    return [
      titulo("O cliente quebrou: 1.500", q), texto("a despesa já foi lançada lá atrás: use o que estava guardado", 640, 176, ja, { fs: 33, cor: COR.suave }),
      conta(50, 290, "A", "Clientes", { w: 340, h: 140, ic: "receber", v: 200, mov: [[a, -1.5]], de: ja, fs: 29 }), texto("−", 425, 360, ja, { fs: 64, fw: 900 }), conta(460, 290, "A", "Perda estimada", { w: 360, h: 140, ic: "calote", v: 10, red: true, mov: [[b, -1.5]], de: ja, fs: 29 }), texto("=", 855, 360, ja, { fs: 64, fw: 900 }), conta(890, 290, "A", "Líquido", { w: 340, h: 140, ic: "moeda", v: 190, de: ja, fs: 29, brilho: [ig] }),
      tag("continua igual", 1060, 490, ig, { fs: 36 }), texto("os dois descem juntos", 430, 490, f("os dois"), { fs: 36 }), tag("nenhuma despesa nova", 640, 610, n, { fs: 46 }), figura("calote", 1160, 130, 62, dv),
    ];
  }),
  cena(11, (f) => levar(0.01 + f("para levar"), [[f("a despesa é"), "Despesa = salário bruto + encargos da empresa", { cor: D, ic: "cracha" }], [f("desconto só"), "Desconto só muda para quem se deve", { cor: P, ic: "fisco" }], [f("provisão é"), "Provisão: provável, prazo ou valor incertos", { cor: COR.amarelo, ic: "martelo" }], [f("e a perda"), "Perda estimada diminui o ATIVO", { cor: A, ic: "calote" }]])),
];
