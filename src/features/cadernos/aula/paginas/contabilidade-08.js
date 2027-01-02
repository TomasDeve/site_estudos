// Compras, vendas e tributos: o caminho da mercadoria, do fornecedor até o cliente.
import { com, COR, GR, lin, mil, p, ret, txt, vaivem } from "../motor.js";
import { calculo, cena, coluna, conta, cruz, duelo, fatias, figura, flecha, gavetas, grupo, lancamento, levar, lista, loja, painel, prateleira, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;

export const cenas = [
  cena(0, (f) => {
    const a = f("ela sai"), b = f("passa pela"), c = f("e vai para"), q = [f("quanto ela"), f("por quanto"), f("e o que")], d = f("o que derruba");
    return [
      figura("predio", 170, 250, 130, 0.3, { nome: "fornecedor", fs: 31 }), loja(640, 245, 0.62, 0.5, { abre: 1 }), figura("casa", 1110, 250, 130, 0.7, { nome: "casa do cliente", fs: 31 }), flecha(290, 250, 480, 250, a), flecha(800, 250, 990, 250, c), voa("caminhao", null, [290, 250], [480, 250], a, { dur: 1.8, alto: 0, tam: 76 }), voa("merc", null, [800, 250], [990, 250], c, { dur: 1.5, alto: 0, tam: 70 }), (t) => { const k = p(t, b, 0.4); if (k) com({ a: k }, () => txt("prateleira", 640, 420, { fs: 31, fw: 800 })); },
      ["Quanto custou?", "Por quanto vendeu?", "O que sobrou?"].map((s, i) => recado(s, 220 + i * 420, 500, 390, q[i], { fs: 36, cor: [A, R, COR.amarelo][i] })), tag("o que derruba é esquecer um pedaço", 640, 636, d, { fs: 38 }),
    ];
  }),
  cena(1, (f) => {
    const c = f("a loja compra"), i = f("tem quatorze"), v = f("esse imposto"), ti = f("tire"), fr = f("o caminhão"), so = f("some"), cu = f("sessenta e oito"), vi = f("virou um");
    return [
      calculo(50, 110, 620, [[c, "preço da nota", 80], [i, "ICMS, que volta", "− 14.400", { cor: "#ff8787" }], [f("sobram"), "sobra", 65.6], [fr, "frete, para trazer", "+ 2.400", { cor: "#8ce99a" }], [cu, "custo do estoque", 68, { total: true }]], { de: c, fs: 36, H: 76 }),
      coluna(815, 640, 260, 5.4, [{ g: "A", nome: "Mercadoria", mov: [[c, 65.6], [so, 2.4]] }, { g: "P", nome: "ICMS", mov: [[c, 14.4], [ti, -14.4]] }], { de: c, fs: 26 }), voa("fisco", 14.4, [830, 240], [1100, 260], ti, { dur: 1.2 }), conta(955, 200, "A", "ICMS a recuperar", { w: 312, h: 120, ic: "receber", v: 0, mov: [[ti + 1, 14.4]], de: ti, fs: 24 }), tag("um direito: ATIVO", 1105, 370, vi, { cor: A, txtCor: "#fff", fs: 28 }),
      figura("caminhao", 1090, 520, 84, fr, { nome: "2.400", fs: 31 }), flecha(1016, 520, 955, 505, so, { cor: COR.verde }), texto("o que volta não é custo", 360, 560, f("o que volta"), { fs: 35, fw: 900, cor: COR.amarelo }), texto("sem ele, não chegava na prateleira", 360, 630, f("sem ele"), { fs: 31, cor: COR.suave }),
    ];
  }),
  cena(2, (f) => {
    const q = f("ele volta"), a = f("I C M S"), b = f("I P I"), c = f("na indústria"), d = f("PIS e"), l = f("leu a");
    return [
      titulo("Este imposto VOLTA?", q, { fs: 50, y: 104 }),
      gavetas(50, 290, 1180, 300, [{ nome: "VOLTA", cor: A, sub: "fora do custo" }, { nome: "NÃO VOLTA", cor: D, sub: "entra no custo" }], [{ t: a, vai: f("fora do custo", 2), nome: "ICMS, no comércio", ic: "sacola", em: 0 }, { t: b, vai: f("entra no custo"), nome: "IPI, para quem só revende", ic: "merc", em: 1 }, { t: c, vai: f("da matéria-prima volta") + 1.8, nome: "IPI da matéria-prima", ic: "predio", em: 0 }, { t: d, vai: f("também voltam") + 1.1, nome: "PIS e COFINS não cumulativos", ic: "fisco", em: 0 }], { mesa: [640, 210], H: 64, fs: 31, letra: 31 }),
      tag("leu RECUPERÁVEL? A questão já respondeu", 640, 650, l, { fs: 38 }),
    ];
  }),
  cena(3, (f) => {
    const a = f("vem para"), b = f("vai para"), x = f("é custo"), y = f("é despesa"), l1 = f("por isso"), l2 = f("o frete da venda");
    const linha = (yy, de, ic1, n1, ic2, n2, tq, s, cor, tl, sl) => [figura(ic1, 130, yy, 96, de, { nome: n1, disco: ic1 !== "casa" }), flecha(220, yy, 560, yy, de + 0.3, { dur: 1.2 }), voa("caminhao", null, [220, yy], [560, yy], de + 0.2, { dur: 1.9, alto: 0, tam: 88 }), figura(ic2, 660, yy, 96, de, { nome: n2, disco: ic2 !== "casa" }), tag(s, 990, yy - 24, tq, { cor, txtCor: "#fff", fs: 38 }), texto(sl, 990, yy + 46, tl, { fs: 32 })];
    return [titulo("Para onde o caminhão vai?", f("olhe para")), linha(260, a, "predio", "fornecedor", "merc", "minha prateleira", x, "CUSTO do estoque", A, l1, "diminui o lucro bruto"), linha(510, b, "sacola", "a loja", "casa", "casa do cliente", y, "DESPESA com vendas", D, l2, "só depois do lucro bruto")];
  }),
  cena(4, (f) => {
    const a = f("ela tinha"), b = f("e chegaram"), c = f("noventa mil"), d = f("no fim do"), e = f("então sessenta"), n = f("esse é"), fo = f("estoque inicial"), k = f("e as compras");
    return [
      prateleira(60, 540, 560, { mov: [[a, 6], [b, 12], [e, -13]], cabem: 18, porFila: 6 }), texto("cada caixa: 5.000", 340, 586, a, { fs: 27, cor: COR.suave }),
      calculo(690, 120, 530, [[a, "estoque inicial", 30], [b, "+ compras", 60], [c, "para vender", 90, { cor: "#8fb6ff" }], [d, "− estoque final", 25, { cor: "#ff8787" }], [e, "foi embora", 65, { total: true }]], { de: a, fs: 36, H: 76 }), texto("CMV", 340, 130, n, { fs: 64, fw: 900, cor: COR.amarelo }),
      tag("CMV = inicial + compras − final", 640, 636, fo, { fs: 42 }), texto("compras: sem o imposto que volta, e com o frete", 640, 692, k, { fs: 29 }),
    ];
  }),
  cena(5, (f) => {
    const v = f("a loja vendeu"), L = [["Quanto eu vendi?", f("quanto eu"), "Clientes", "Receita de vendas", 150, f("entra em"), f("e nasce"), "preço CHEIO", f("o preço cheio"), R], ["O que saiu da prateleira?", f("o que saiu"), "CMV, o custo", "Estoques", 68, f("e vira custo"), f("sai do estoque"), "preço de CUSTO", f("o preço de custo"), D], ["Quanto é do governo?", f("quanto é"), "ICMS sobre vendas", "ICMS a recolher", 27, f("diminui a"), f("e vira dívida"), "vira DÍVIDA", f("e vira dívida"), P]];
    return [titulo("Vendeu por 150.000 o que custou 68.000", v, { y: 104, fs: 40 }), L.map(([q, t0, d, c, val, td, tc, s, ts, cor], i) => { const y = 150 + i * 176; return [texto(`${i + 1}. ${q}`, 40, y + 68, t0, { fs: 34, fw: 900, a: "left", max: 420 }), lancamento(480, y, 500, [["D", d, val, td], ["C", c, val, tc]], { de: t0 + 0.3, fs: 30 }), tag(s, 1120, y + 68, ts, { cor, txtCor: "#fff", fs: 29 })]; })];
  }),
  cena(6, (f) => {
    const a = f("cento e cinquenta"), i = f("menos vinte"), l = f("cento e vinte"), c = f("menos sessenta"), b = f("cinquenta e cinco"), n = f("esse é");
    return [
      calculo(50, 150, 600, [[a, "receita bruta", 150], [i, "− ICMS da venda", 27, { cor: "#ff8787" }], [l, "receita líquida", 123, { cor: "#8ce99a" }], [c, "− custo (CMV)", 68, { cor: "#ffa94d" }], [b, "LUCRO BRUTO", 55, { total: true }]], { de: a, fs: 38, H: 86 }),
      fatias(820, 640, 230, 3.4, [[55, "Lucro bruto", R, b, true], [68, "Custo", D, c], [27, "ICMS", P, i]], { de: a, dx: 250 }), texto("150.000", 820, 96, a, { fs: 36, fw: 900 }), (t) => { const k = p(t, n, 0.4); if (k) ret(700, 640 - 55 * 3.4 - 6, 240, 55 * 3.4 + 10, { borda: COR.amarelo, esp: 7 * k, r: 12 }); },
    ];
  }),
  cena(7, (f) => {
    const s = f("são dois"), a = f("o da compra"), b = f("o da venda"), q = f("quem esquece"), n = f("e esse número"), an = f("antes de");
    return [
      texto("esta conta já caiu para você, e escapou", 640, 104, 0.3, { fs: 34, cor: "#ffa94d" }),
      grupo(s, an - 0.1, [painel(50, 150, 570, 280, a, { cor: A, titulo: "ICMS da COMPRA", fs: 31 }), figura("caminhao", 180, 310, 88, a), texto("sai do CUSTO", 420, 310, a + 0.7, { fs: 38, fw: 900 }), painel(660, 150, 570, 280, b, { cor: R, titulo: "ICMS da VENDA", fs: 31 }), figura("sacola", 790, 310, 88, b), texto("sai da RECEITA", 1030, 310, b + 0.7, { fs: 38, fw: 900 }), texto("esqueceu o da venda: 150 − 68", 400, 510, q, { fs: 34 }), tag("82.000", 820, 510, q + 1.3, { cor: COR.vermelho, txtCor: "#fff", fs: 46 }), cruz(970, 510, 30, q + 2), tag("o certo: 55.000", 640, 620, n + 1, { cor: COR.verde, txtCor: "#fff", fs: 42 })]),
      titulo("Antes de marcar, confira", an, { y: 190 }), lista(190, 250, 900, [[f("tirei o imposto da compra"), "Tirei o imposto da COMPRA?", { ok: true, cor: A, ic: "caminhao" }], [f("somei o"), "Somei o FRETE?", { ok: true, cor: COR.amarelo, ic: "merc" }], [f("tirei o imposto da venda"), "Tirei o imposto da VENDA?", { ok: true, cor: R, ic: "sacola" }]], { H: 118, fs: 40, foco: false }),
    ];
  }),
  cena(8, (f) => {
    const a = f("o que ela deve"), b = f("menos o que"), c = f("doze mil"), m = f("se o das"), s = f("a sobra");
    return [
      titulo("Quanto de ICMS ela paga?", 0), calculo(50, 180, 600, [[a, "ICMS das vendas", 27], [b, "− ICMS das compras", 14.4, { cor: "#8fb6ff" }], [c, "a pagar", 12.6, { total: true }]], { de: a, fs: 38, H: 90 }),
      coluna(820, 590, 210, 14, [{ g: "P", nome: "Deve", mov: [[a, 27], [b + 1.8, -14.4]] }], { de: a }), coluna(1090, 590, 210, 14, [{ g: "A", nome: "Já pagou", mov: [[b, 14.4], [b + 1.8, -14.4]] }], { de: b }), texto("um abate o outro", 955, 626, b + 1.8, { fs: 30, cor: COR.suave }),
      texto("o das compras é maior? Não paga nada", 350, 540, m, { fs: 32, max: 620 }), tag("a sobra fica no ATIVO", 350, 612, s, { cor: A, txtCor: "#fff", fs: 36 }),
    ];
  }),
  cena(9, (f) => {
    const c = f("um lote"), v = f("a loja vende"), t3 = f("mas ainda"), q4 = f("e quatro"), m = f("na mão"), vr = f("é o valor"), fi = f("fique com"), de = f("o estoque desce"), pe = f("e três mil"), ja = f("você já"), se = f("e se o"), lu = f("lucro só");
    return [
      titulo("Fique com o MENOR", 0), coluna(190, 600, 230, 7.2, [{ g: "A", nome: "Custo", mov: [[c, 50], [de, -3]] }], { de: c }), coluna(460, 600, 230, 7.2, [{ g: "N", nome: "Na mão", mov: [[m, 47]] }], { de: m }), tag("o menor", 460, 222, fi, { fs: 34, pisca: f("quarenta e sete é") }),
      calculo(640, 160, 590, [[v, "vende por", 54], [t3, "− para terminar", 3, { cor: "#ff8787" }], [q4, "− para vender", 4, { cor: "#ff8787" }], [m, "realizável líquido", 47, { total: true }]], { de: v, fs: 36, H: 70 }),
      tag("PERDA de 3.000", 930, 518, pe, { cor: D, txtCor: "#fff", fs: 42 }), texto("você já marcou o custo numa dessas", 930, 580, ja, { fs: 30, cor: "#ffa94d", ate: se - 0.1 }), texto("o realizável é maior? Não mexe", 930, 590, se, { fs: 33 }), texto("lucro, só quando vender", 930, 644, lu, { fs: 35, fw: 900, cor: COR.amarelo }),
    ];
  }),
  cena(10, (f) => levar(0.01 + f("para levar"), [[f("imposto que"), "Imposto que volta NÃO é custo", { cor: P, ic: "fisco" }], [f("frete que traz"), "Frete que TRAZ é custo", { cor: A, ic: "caminhao" }], [f("frete que leva"), "Frete que LEVA é despesa", { cor: D, ic: "casa" }], [f("na venda"), "Na venda: receita, custo e imposto", { cor: R, ic: "sacola" }], [f("e no"), "No estoque, fique com o menor", { cor: COR.amarelo, ic: "merc" }]])),
];
