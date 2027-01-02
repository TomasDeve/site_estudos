// Contas: de que lado cada uma mora, quem troca de lado e os nomes que enganam.
import { caixinha, com, COR, dc, entre, GR, icone, lim, lin, mil, mistura, p, pulso, razonete, ret, tanque, txt, vaivem } from "../motor.js";
import { calculo, cena, coluna, conta, cruz, duelo, figura, flecha, fluxo, gavetas, grupo, levar, lista, painel, palavra, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, D = GR.D.cor, R = GR.R.cor;
/** As redutoras: a conta cheia, a que tira um pedaço e o que sobra. */
const tira = (x, base, px, g, nome, v, nomeR, r, { de, tR, tS, sobra, w = 220 }) => [
  coluna(x, base, w, px, [{ g, nome, mov: [[de, v]] }], { de }),
  (t) => { const k = p(t, tR, 0.7, vaivem); if (k > 0) com({ a: k }, () => { const h = r * px, y = base - v * px - 4; ret(x - w / 2, y, w, h, { cor: "rgba(20,27,45,.82)", r: 7, borda: "#fff", esp: 4, traco: [10, 8] }); if (h < 76) return txt(`${nomeR} − ${mil(r)}`, x, y + h / 2, { fs: 27, fw: 900, cor: "#ff8787", max: w - 16 }); txt(nomeR, x, y + h / 2 - 14, { fs: 25, fw: 800, max: w - 16 }); txt(`− ${mil(r)}`, x, y + h / 2 + 18, { fs: 28, fw: 900, cor: "#ff8787" }); }); },
  texto(sobra, x, base + 38, tS, { fs: 34, fw: 900, cor: COR.amarelo }),
];

export const cenas = [
  cena(0, (f) => {
    const e = f("o débito na"), d = f("o crédito na"), a = f("entraram doze"), b = f("e depois três"), c = f("saíram nove"), q = f("quinze de"), n = f("nove do"), s = f("sobraram seis"), dv = f("o saldo é"), ru = f("e devedor não"), cr = f("credor ele");
    const linha = (s2, t0) => (t) => { const k = p(t, t0, 0.45); return [s2, COR.texto, k, (1 - k) * -24]; };
    return [
      (t) => { const L = [linha("12.000", a)(t), linha("3.000", b)(t), ["= 15.000", COR.amarelo, p(t, q, 0.4)]], C = [linha("9.000", c)(t)]; razonete(60, 90, 680, 480, "CAIXA DA LOJA", { D: L, C }, { cor: A, fs: 38, saldo: ["D", "6.000", p(t, s, 0.4)] }); for (const [x, ini] of [[230, e], [570, d]]) { const k = entre(t, ini, ini + 2, 0.3); if (k) ret(x - 160, 158, 320, 60, { borda: `rgba(255,212,59,${k})`, esp: 6, r: 12 }); } },
      (t) => { const m = [[a, 12], [b, 3], [c, -9]], v = soma(t, m); tanque(860, 130, 280, 400, v, 17, A, { t, mexe: Math.max(...m.map(([i]) => entre(t, i, i + 1.6, 0.4)), 0), rotulo: v < 0.5 ? "" : mil(Math.round(v)) }); txt("dinheiro na gaveta", 1000, 100, { fs: 28, cor: COR.suave }); },
      voa("din", 12, [230, 300], [1000, 400], a + 0.1), voa("din", 3, [230, 350], [1000, 400], b + 0.1), voa("din", 9, [1000, 400], [570, 300], c + 0.1, { cor: "#ff922b" }),
      tag("SALDO DEVEDOR", 1000, 590, dv, { fs: 40 }), texto("devedor não quer dizer ruim", 400, 616, ru, { fs: 34, ate: cr - 0.1 }), texto("credor, o caixa nunca fica", 400, 616, cr, { fs: 36, fw: 900, cor: "#ff8787" }), texto("não dá para tirar o que não está lá", 400, 666, f("ninguém tira"), { fs: 29, cor: COR.suave }),
    ];
  }),
  cena(1, (f) => {
    const q = f("o dinheiro foi"), L = [["merc", "mercadoria", "ATIVO", A, "foi para a mercadoria", "ativo"], ["aluguel", "aluguel", "DESPESA", D, "foi para o aluguel", "despesa"]], K = [["banco", "do banco", "PASSIVO", P, "veio do banco", "passivo"], ["socio", "do sócio", "PATRIM. LÍQUIDO", PL, "veio do sócio", "patrimônio líquido"], ["sacola", "da venda", "RECEITA", R, "veio da venda", "receita"]], deb = f("quem recebe"), cre = f("quem manda"), cr = f("e a conta cresce"), c1 = f("o ativo cresce"), c2 = f("o passivo cresce");
    return [
      titulo("Não decore: pergunte", f("não decore"), { y: 100 }),
      painel(40, 150, 590, 500, q, { cor: COR.linha, titulo: "FOI PARA AQUI" }), painel(650, 150, 590, 500, f("ou veio"), { cor: COR.linha, titulo: "VEIO DAQUI" }),
      L.map(([ic, n, g, cor, a, b], i) => [figura(ic, 140, 275 + i * 120, 66, f(a), { }), texto(n, 205, 275 + i * 120, f(a), { fs: 31, a: "left" }), tag(g, 520, 275 + i * 120, f(a) + 0.9, { cor, txtCor: "#fff", fs: 27 })]),
      K.map(([ic, n, g, cor, a], i) => [figura(ic, 740, 265 + i * 106, 60, f(a)), texto(n, 800, 265 + i * 106, f(a), { fs: 31, a: "left" }), tag(g, 1095, 265 + i * 106, f(a) + 0.9, { cor, txtCor: "#fff", fs: 27 })]),
      (t) => { for (const [x, l, ini, s] of [[110, "D", deb, "ativo, custo e despesa"], [730, "C", cre, "passivo, PL e receita"]]) com({ a: p(t, ini, 0.4) }, () => { dc(l, x, 606, 26); txt(s, x + 50, 607, { fs: 31, fw: 900, a: "left" }); }); },
      tag("cresce do lado onde mora", 640, 682, cr, { fs: 30 }), flecha(560, 560, 560, 470, c1, { cor: COR.verde, esp: 14 }), flecha(1195, 636, 1195, 566, c2, { cor: COR.verde, esp: 14 }),
    ];
  }),
  cena(2, (f) => {
    const re = f("as redutoras"), c = f("o carro custou"), pd = f("e já perdeu"), ac = f("a depreciação acumulada"), cr = f("mas é credora"), fi = f("e ele fica"), am = f("a amortização"), pe = f("e as perdas"), ig = f("moram no ativo");
    return [
      titulo("REDUTORAS: moram no grupo, com o lado trocado", re, { fs: 40 }), texto("o trabalho delas é diminuir", 640, 166, f("porque o trabalho"), { fs: 32, cor: COR.suave }),
      tira(260, 590, 5.6, "A", "Carro", 60, "depreciação", 20, { de: c, tR: pd, tS: fi, sobra: "vale 40.000" }),
      painel(520, 220, 700, 180, ac, { cor: A }), figura("desg", 620, 310, 86, ac), texto("Depreciação acumulada", 940, 265, ac, { fs: 34, fw: 900 }), texto("mora no ATIVO, mas é CREDORA", 940, 325, cr, { fs: 31, cor: COR.amarelo }),
      painel(520, 430, 335, 190, am, { cor: A }), texto("amortização\nacumulada", 687, 500, am, { fs: 31, w: 310 }), painel(885, 430, 335, 190, pe, { cor: A }), texto("perdas estimadas\ncom clientes", 1052, 500, pe, { fs: 31, w: 310 }), [687, 1052].map((x) => tag("credora", x, 580, ig, { fs: 29 })),
    ];
  }),
  cena(3, (f) => {
    const a = f("a loja vai"), b = f("só que dois"), dv = f("essa conta"), h = f("hoje a dívida");
    return [
      titulo("JUROS A TRANSCORRER", 0), tira(340, 600, 32, "P", "Vai pagar", 12, "a transcorrer", 2, { de: a, tR: b, tS: h, sobra: "hoje: 10.000", w: 300 }),
      painel(640, 230, 560, 330, b, { cor: P }), figura("juros", 920, 330, 96, b + 0.3), texto("juros que ainda não aconteceram", 920, 440, f("que ainda não"), { fs: 31 }), tag("mora no PASSIVO, e é DEVEDORA", 920, 510, dv, { fs: 30 }),
    ];
  }),
  cena(4, (f) => {
    const tres = f("são três"), ca = f("o capital a"), pr = f("os prejuízos"), ac = f("e as ações"), pa = f("parece um bem"), np = f("são ações da"), di = f("o dinheiro voltou"), en = f("e o patrimônio líquido encolheu");
    return [
      titulo("No patrimônio líquido, três devedoras", tres, { fs: 42 }),
      [["socio", "Capital a integralizar", "prometeu e ainda\nnão colocou", ca], ["calote", "Prejuízos acumulados", "comem o PL", pr], ["acao", "Ações em tesouraria", "ela comprou de volta", ac]].map(([ic, n, s, q], i) => [painel(40 + i * 407, 170, 386, 290, q, { cor: PL, titulo: n, fs: 27 }), figura(ic, 233 + i * 407, 310, 80, q + 0.2), texto(s, 233 + i * 407, 415, q + 0.6, { fs: 28, w: 350 })]),
      figura("casa", 330, 570, 80, np, { nome: "a empresa", disco: false }), figura("socio", 860, 570, 80, np + 0.3, { nome: "o sócio" }), voa("din", null, [330, 560], [860, 560], di, { dur: 1.4, alto: 40 }), flecha(420, 560, 780, 560, di + 0.2, { dur: 1.3, traco: [14, 12] }), tag("o PL encolheu", 1080, 560, en, { cor: PL, txtCor: "#fff", fs: 36 }), texto("parece um bem, e não é", 600, 500, pa, { fs: 31, cor: COR.amarelo }),
    ];
  }),
  cena(5, (f) => {
    const L = [["Caixa", "A", "D", f("caixa devedora")], ["Fornecedores", "P", "C", f("fornecedores credora")], ["Capital social", "PL", "C", f("capital social")], ["Depreciação acumulada", "A", "C", f("depreciação acumulada"), f("troca"), f("credora", 3)], ["Ações em tesouraria", "PL", "D", f("ações em"), f("troca também"), f("devedora", 2)]], p1 = f("na primeira"), p2 = f("na segunda"), v = f("foi numa");
    return [
      titulo("Passe duas vezes na lista", f("passe duas"), { y: 104 }), tag("1ª: dê um grupo", 330, 168, p1, { fs: 31 }), tag("2ª: ache as redutoras e troque o lado", 860, 168, p2, { fs: 31 }),
      L.map(([n, g, q, t0, tr, fim], i) => (t) => { const k = p(t, t0, 0.4), y = 222 + i * 84; if (k <= 0) return; com({ a: k, x: (1 - k) * -30 }, () => { ret(120, y, 1040, 72, { cor: "#fff", r: 10, borda: GR[g].cor, esp: 5 }); txt(n, 150, y + 37, { fs: 33, fw: 900, a: "left", cor: COR.tinta }); ret(620, y + 14, 200, 44, { cor: GR[g].cor, r: 22 }); txt(g === "PL" ? "PL" : GR[g].nome, 720, y + 37, { fs: 25, fw: 900 }); const na = tr ? p(t, tr, 0.3) : 0, final = tr ? p(t, fim, 0.4) : p(t, t0 + 0.7, 0.3); if (tr) com({ a: na * (1 - final) }, () => txt("troca o lado ⇄", 980, y + 37, { fs: 29, fw: 900, cor: COR.vermelho })); com({ a: final }, () => { dc(q, 900, y + 36, 24); txt(q === "D" ? "devedora" : "credora", 940, y + 37, { fs: 31, fw: 900, a: "left", cor: COR.tinta }); }); }); }),
      texto("foi numa lista assim que você já tropeçou", 640, 672, v, { fs: 32, cor: "#ffa94d" }),
    ];
  }),
  cena(6, (f) => {
    const q = f("pergunte quem"), a = f("a loja pagou o"), a1 = f("ativo"), vo = f("você já marcou"), b = f("a loja adiantou"), b1 = f("ativo", 2), c = f("agora o cliente"), c1 = f("passivo"), r = f("a receita antecipada");
    const lin3 = (y, ic, s, de, sentido, tg, nome, cor, obs) => [figura("casa", 120, y, 74, de, { disco: false }), figura(ic, 560, y, 70, de + 0.3), flecha(sentido > 0 ? 190 : 490, y, sentido > 0 ? 490 : 190, y, de + 0.5, { esp: 9 }), texto(s, 340, y - 36, de + 0.3, { fs: 28, max: 300 }), tag(nome, 820, y, tg, { cor, txtCor: "#fff", fs: 40 }), obs && texto(obs[0], 930, y + (obs[2] ?? 0), obs[1], { fs: 27, a: "left", cor: COR.suave, max: 320 })];
    return [titulo("Quem PAGOU antes?", q), lin3(230, "escudo", "pagou o seguro do ano", a, 1, a1, "ATIVO", A), texto("despesa antecipada", 1090, 215, a + 1, { fs: 29, max: 300 }), texto("você já marcou resultado", 1090, 252, vo, { fs: 25, cor: "#ffa94d", max: 310 }), lin3(400, "predio", "adiantou ao fornecedor", b, 1, b1, "ATIVO", A), lin3(570, "sacola", "o cliente adiantou", c, -1, c1, "PASSIVO", P), texto("ficou devendo a entrega", 1100, 552, f("e ficou devendo"), { fs: 27, max: 310 }), texto("receita antecipada: igual", 1100, 592, r, { fs: 27, cor: COR.amarelo, max: 310 })];
  }),
  cena(7, (f) => {
    const a = f("recuperar é"), b = f("I C M S a recolher"), c = f("recolher é"), du = f("e as duplicatas"), ba = f("o banco adiantou"), se = f("mas se o"), em = f("é como um");
    return [
      duelo({ nome: "ICMS A RECUPERAR", cor: A, ic: "receber", de: 0, linhas: [[a, "direito meu"], [f("ativo"), "ATIVO", "#8fb6ff"]] }, { nome: "ICMS A RECOLHER", cor: P, ic: "fisco", de: b, linhas: [[c, "pagar ao governo"], [f("passivo"), "PASSIVO", "#ff9b9b"]] }, { y: 84, h: 320, fs: 34 }),
      grupo(du, null, [painel(50, 430, 1180, 260, du, { cor: P, titulo: "DUPLICATAS DESCONTADAS" }), figura("banco", 150, 590, 76, ba), flecha(220, 590, 360, 590, ba + 0.3), figura("casa", 430, 590, 76, ba + 0.4, { disco: false }), texto("se o cliente não pagar,\na loja paga", 690, 590, se, { fs: 30, w: 420 }), tag("empréstimo: PASSIVO", 1046, 590, em, { cor: P, txtCor: "#fff", fs: 28 })]),
    ];
  }),
  cena(8, (f) => {
    const a = f("a acumulada"), b = f("a despesa com"), l = f("lucros acumulados");
    return [
      titulo("BALANÇO ou RESULTADO?", 0),
      gavetas(60, 290, 1160, 360, [{ nome: "BALANÇO", cor: A, sub: "a foto" }, { nome: "DRE", cor: D, sub: "o ano" }], [{ t: a, vai: f("e mora no"), nome: "Depreciação acumulada", ic: "desg", em: 0 }, { t: b, vai: f("e mora na"), nome: "Despesa com depreciação", ic: "desg", em: 1 }, { t: l, vai: f("e mora no", 2), nome: "Lucros acumulados", ic: "moeda", em: 0 }], { mesa: [640, 210], H: 74, fs: 31 }),
      texto("soma de todos os anos", 340, 600, f("guarda a soma"), { fs: 29, cor: COR.suave, ate: l - 0.1 }), texto("só a deste ano", 940, 600, f("é só a"), { fs: 29, cor: COR.suave }), texto("tem lucro no nome, mas é PL", 340, 600, f("mas é patrimônio"), { fs: 30, cor: COR.amarelo }),
    ];
  }),
  cena(9, (f) => {
    const pl = f("no plano"), a = f("ele tem a"), b = f("a função"), c = f("e como ela"), el = f("o elenco é"), nov = f("como o elenco"), po = f("por isso"), j = f("essa já");
    return [
      painel(50, 90, 620, 440, pl, { cor: "#2b6cb0", titulo: "PLANO DE CONTAS" }), tag("a lista", 360, 210, a, { fs: 40, pisca: el }), tag("a função de cada uma", 360, 310, b, { fs: 40, cor: "#d8e6ff" }), tag("como ela funciona", 360, 410, c, { fs: 40, cor: "#d8e6ff" }),
      painel(720, 90, 510, 440, el, { cor: "#5c677d", titulo: "ELENCO: só a lista" }), ["1.1  Caixa", "1.2  Bancos", "1.3  Clientes", "2.1  Fornecedores"].map((s, i) => texto(s, 810, 190 + i * 54, f("com código") + i * 0.2, { fs: 33, a: "left" })), figura("filme", 810, 470, 46, nov), texto("tem os nomes,\nnão conta a história", 1030, 470, f("tem os nomes"), { fs: 27, w: 330 }),
      texto("“o plano é só um rol de contas”", 560, 606, po, { fs: 40, fw: 900 }), cruz(930, 606, 28, f("está errado")), texto("essa já tirou um ponto seu", 560, 664, j, { fs: 30, cor: "#ffa94d" }),
    ];
  }),
  cena(10, (f) => {
    const si = f("a conta sintética"), nr = f("e não recebe"), ba = f("bancos por"), an = f("a analítica"), bb = f("banco do brasil"), la = f("é nela");
    return [
      tag("SINTÉTICA", 250, 180, si, { fs: 42, cor: "#d8e6ff" }), texto("junta outras", 250, 246, si + 0.6, { fs: 31 }), texto("não recebe lançamento", 250, 290, nr, { fs: 29, cor: "#ff8787" }),
      figura("banco", 640, 220, 110, ba, { nome: "Bancos", fs: 34 }), [["Banco do Brasil", 420], ["Caixa Econ.", 860]].map(([n, x], i) => [flecha(640 + (x - 640) * 0.25, 378, x, 452, (i ? bb + 0.6 : bb) - 0.2, { esp: 6 }), painel(x - 190, 460, 380, 120, i ? bb + 0.6 : bb, { cor: A }), texto(n, x, 500, i ? bb + 0.6 : bb, { fs: 31, fw: 900 }), texto("conta movimento", x, 545, i ? bb + 0.6 : bb + 0.3, { fs: 27, cor: COR.suave })]),
      tag("ANALÍTICA", 1100, 250, an, { fs: 42 }), texto("a última, a do detalhe", 1100, 316, an + 0.5, { fs: 29, max: 330 }), voa("caneta", null, [1100, 380], [420, 520], la, { dur: 1.2 }), tag("é nela que se lança", 640, 650, la, { fs: 40 }),
    ];
  }),
  cena(11, (f) => levar(0.01 + f("para levar"), [[f("foi para"), "Foi para aqui: DEVEDORA", { cor: A, ic: "merc" }], [f("veio daqui"), "Veio daqui: CREDORA", { cor: P, ic: "banco" }], [f("redutora troca"), "Redutora: troca de lado", { cor: COR.amarelo, ic: "desg" }], [f("e no"), "Antecipado: quem pagou tem ativo, quem recebeu tem passivo", { cor: PL, ic: "cal" }]], { fs: 34 })),
];
