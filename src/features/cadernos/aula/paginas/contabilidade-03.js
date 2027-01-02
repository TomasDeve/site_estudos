// Atos e fatos: duas perguntas (o patrimônio mudou? o patrimônio líquido mudou?) e um medidor do patrimônio líquido.
import { com, COR, dc, GR, lin, p, ret, txt } from "../motor.js";
import { calculo, cena, conta, cruz, duelo, figura, flecha, fluxo, grupo, lancamento, levar, lista, medidor, painel, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, ROXO = PL;
const MX = 1010, MY = 190, MW = 190, MH = 400;
const selo = (s, t, o = {}) => tag(s, 470, 656, t, { fs: 42, cor: ROXO, txtCor: "#fff", ...o });

export const cenas = [
  cena(0, (f) => {
    const t3 = f("e o que interessa"), q = f("você resolve"), a = f("o patrimônio mudou"), b = f("e o patrimônio líquido");
    return [
      grupo(0, q - 0.1, [[["contrato", 0], ["merc", 0.5], ["cracha", 1], ["luz", 1.5], ["din", 2], ["terreno", 2.5]].map(([ic, d], i) => figura(ic, 190 + (i % 3) * 450, 230 + Math.floor(i / 3) * 230, 92, 0.2 + d, { apaga: [0, 2].includes(i) ? f("nem tudo") : undefined })), tag("três tipos", 640, 620, t3, { fs: 48 })]),
      grupo(q, null, [titulo("Duas perguntas", q, { fs: 52 }), recado("1. O patrimônio mudou?", 640, 290, 900, a, { fs: 50, h: 130, cor: A }), recado("2. O patrimônio líquido mudou?", 640, 480, 900, b, { fs: 50, h: 130, cor: PL })]),
    ];
  }),
  cena(1, (f) => {
    const con = f("a loja assinou"), pg = f("alguém pagou"), en = f("alguém entregou"), ato = f("então é"), tam = f("o tamanho"), emp = f("ela contratou"), a2 = f("também é ato"), tr = f("ele trabalhou"), fa = f("isso já"), au = f("autorizar uma"), co = f("comprar é");
    return [
      titulo("1. O patrimônio mudou?", 0, { cor: "#8fb6ff" }),
      grupo(con, emp - 0.1, [figura("contrato", 300, 340, 140, con, { nome: "contrato de 1.000.000", fs: 34, pisca: tam }), texto("pagou?", 700, 260, pg, { fs: 38, a: "left" }), cruz(1010, 260, 24, f("não")), texto("entregou?", 700, 340, en, { fs: 38, a: "left" }), cruz(1010, 340, 24, f("não") + 0.2), tag("ATO", 860, 470, ato, { fs: 64, cor: "#fff" }), texto("o tamanho não importa", 860, 560, tam, { fs: 32, cor: COR.suave })]),
      grupo(emp, au - 0.1, [painel(60, 180, 560, 450, emp, { titulo: "CONTRATOU" }), figura("cracha", 340, 340, 120, emp + 0.2), tag("ATO", 340, 530, a2, { fs: 56, cor: "#fff" }), painel(660, 180, 560, 450, tr, { cor: A, titulo: "TRABALHOU O MÊS" }), figura("divida", 940, 340, 120, f("e agora"), { nome: "deve o salário", fs: 32 }), tag("FATO", 940, 560, fa, { fs: 56 })]),
      grupo(au, null, [texto("autorizar a compra", 400, 300, au, { fs: 44 }), flecha(650, 300, 790, 300, au + 0.5), tag("ATO", 920, 300, au + 0.8, { fs: 60, cor: "#fff" }), texto("comprar", 400, 480, co, { fs: 44 }), flecha(650, 480, 790, 480, co + 0.4), tag("FATO", 920, 480, co + 0.6, { fs: 60 })]),
    ];
  }),
  cena(2, (f) => {
    const med = f("este medidor"), c1 = f("a loja compra"), s1 = f("sai dinheiro"), p1 = f("o medidor nem"), pe = f("fato permutativo"), c2 = f("comprar a prazo"), e2 = f("entrou mercadoria"), p2 = f("ninguém ficou"), c3 = f("receber de"), v3 = f("o direito virou"), voc = f("você já"), c4 = f("e formar"), d4 = f("só que dentro");
    return [
      titulo("2. O patrimônio líquido mudou?", 0, { cor: "#d0bfff", y: 104 }), medidor(MX, MY, MW, MH, { v: 30, max: 60, parado: [p1, p2, v3 + 1.2, d4], de: med }),
      texto("compra 5.000 em mercadorias, à vista", 470, 176, c1, { fs: 33, ate: c2 - 0.1, max: 840 }), texto("compra a prazo", 470, 176, c2, { fs: 33, ate: c3 - 0.1 }), texto("recebe de um cliente", 470, 176, c3, { fs: 33, ate: c4 - 0.1 }), texto("forma uma reserva de lucros", 470, 176, c4, { fs: 33 }),
      fluxo({ cx: { g: "A", nome: "Caixa", ic: "din", x: 60, y: 260, v: 15 }, es: { g: "A", nome: "Estoques", ic: "merc", x: 60, y: 440, v: 20 }, fo: { g: "P", nome: "Fornecedores", ic: "divida", x: 620, y: 440, v: 10 }, cl: { g: "A", nome: "Clientes", ic: "receber", x: 620, y: 260, v: 8 } }, [{ t: s1, de: "cx", para: "es", v: 5, ic: "din", dur: 1.3 }, { t: e2, de: "fo", para: "es", v: 5, ic: "merc", dur: 1.4 }, { t: v3, de: "cl", para: "cx", v: 3, ic: "din", dur: 1.4 }], { entra: med + 0.3, W: 280, H: 112, ate: c4 - 0.1 }),
      fluxo({ lu: { g: "PL", nome: "Lucros", ic: "moeda", x: 60, y: 350, v: 9, mov: [[c4 + 1, -3]] }, re: { g: "PL", nome: "Reserva", ic: "cofre", x: 600, y: 350, v: 2, mov: [[c4 + 2.3, 3]] } }, [], { entra: c4, W: 290, H: 120 }),
      voa("moeda", 3, [200, 400], [680, 400], c4 + 0.9, { dur: 1.6 }), texto("sai de um, entra no outro: tudo dentro do PL", 470, 540, d4, { fs: 32, cor: "#d0bfff" }),
      selo("só troca: PERMUTATIVO", pe, { pisca: [p2, v3 + 1] }), texto("aqui você já marcou mudança, e não é", 470, 594, voc, { fs: 30, cor: "#ffa94d", ate: c4 - 0.1 }),
    ];
  }),
  cena(3, (f) => {
    const luz = f("chegou a"), nas = f("nasceu uma"), med = f("o medidor desce"), dim = f("modificativo diminutivo"), pg = f("no mês seguinte"), sai = f("sai dinheiro"), par = f("o medidor fica"), pe = f("permutativo"), es = f("esse par"), r = f("reconhecer a"), p2 = f("pagar depois");
    return [
      titulo("Chegou a conta de luz: 800", luz, { ate: pg - 0.1 }), titulo("No mês seguinte, paga a conta", pg, { ate: es - 0.1 }), titulo("Esse par cai muito", es),
      medidor(MX, MY, MW, MH, { v: 5, max: 8, mov: [[med, -0.8]], parado: [par] }), (t) => { const k = vis(t, med, med + 3.2); if (k > 0) com({ a: k }, () => txt("caiu 800", MX + MW / 2, MY + MH + 36, { fs: 30, fw: 900, cor: "#ff8787" })); },
      grupo(0, es - 0.1, [fluxo({ de: { g: "D", nome: "Despesa de luz", ic: "luz", x: 60, y: 250, v: 0 }, co: { g: "P", nome: "Conta a pagar", ic: "divida", x: 590, y: 250, v: 0 }, cx: { g: "A", nome: "Caixa", ic: "din", x: 590, y: 450, v: 15 } }, [{ t: nas, de: "co", para: "de", v: 0.8, ic: "luz", dur: 1.3 }, { t: sai, de: "cx", para: "co", v: 0.8, ic: "din", dur: 1.1, alto: 10 }], { W: 310, H: 116 })]),
      selo("MODIFICATIVO diminutivo", dim, { cor: COR.vermelho, ate: pg - 0.1 }), selo("PERMUTATIVO: a perda já foi contada", pe, { ate: es - 0.1, fs: 37 }),
      grupo(es, null, [figura("luz", 180, 290, 90, r), texto("reconhecer a despesa", 300, 260, r, { fs: 36, a: "left" }), tag("MODIFICATIVO", 300, 325, f("modificativo", 2), { fs: 38, a: "left", cor: COR.vermelho, txtCor: "#fff" }), figura("din", 180, 510, 90, p2), texto("pagar depois", 300, 480, p2, { fs: 36, a: "left" }), tag("PERMUTATIVO", 300, 545, f("permutativo", 2), { fs: 38, a: "left", cor: PL, txtCor: "#fff" })]),
    ];
  }),
  cena(4, (f) => {
    const se = f("a loja presta"), na = f("nasceu um direito"), so = f("o medidor sobe"), ma = f("modificativo aumentativo"), ap = f("agora o sócio"), nr = f("não é receita"), su = f("mas o medidor subiu"), mt = f("modificativo também"), pr = f("a prova vai"), qd = f("quem decide"), dv = f("e o dividendo"), nd = f("não é despesa"), de = f("mas o medidor desce");
    return [
      titulo("Serviço de 3.000, para receber depois", se, { ate: ap - 0.1, fs: 40 }), titulo("O sócio coloca dinheiro", ap, { ate: dv - 0.1 }), titulo("O dividendo é o contrário", dv),
      medidor(MX, MY, MW, MH, { v: 25, max: 60, mov: [[so, 3], [su, 20], [de, -10]] }),
      fluxo({ re: { g: "R", nome: "Receita", ic: "moeda", x: 60, y: 300 }, cl: { g: "A", nome: "Clientes", ic: "receber", x: 590, y: 300, v: 0 } }, [{ t: na, de: "re", para: "cl", v: 3, ic: "receber", dur: 1.2 }], { W: 310, H: 120, ate: ap - 0.1 }), selo("MODIFICATIVO aumentativo", ma, { cor: COR.verde, ate: ap - 0.1 }),
      fluxo({ cp: { g: "PL", nome: "Capital", ic: "socio", x: 60, y: 230, v: 30 }, cx: { g: "A", nome: "Caixa", ic: "din", x: 590, y: 230, v: 15 } }, [{ t: ap + 1, de: "cp", para: "cx", v: 20, ic: "din", dur: 1.5 }], { entra: ap, W: 310, H: 120, ate: dv - 0.1 }),
      texto("não é receita…", 250, 420, nr, { fs: 36, ate: dv - 0.1 }), texto("mas o medidor SUBIU", 640, 420, su, { fs: 36, fw: 900, cor: "#8ce99a", ate: dv - 0.1 }), recado("“é permutativo, porque não gera receita”", 470, 510, 800, pr, { fs: 32, cor: COR.vermelho, ate: dv - 0.1 }), cruz(850, 510, 24, f("não caia"), { ate: dv - 0.1 }), selo("quem decide é o MEDIDOR", qd, { ate: dv - 0.1, cor: COR.amarelo, txtCor: COR.tinta }), tag("modificativo", 470, 590, mt, { fs: 32, cor: COR.verde, txtCor: "#fff", ate: pr }),
      figura("maco", 300, 360, 130, dv, { nome: "dividendo", fs: 36 }), flecha(420, 360, 580, 360, dv + 0.5), figura("socio", 700, 360, 130, dv + 0.7, { nome: "para o dono", fs: 36 }), texto("não é despesa, mas o medidor DESCE", 470, 600, nd, { fs: 36, fw: 900 }),
    ];
  }),
  cena(5, (f) => {
    const dv = f("a loja devia"), pg = f("dez mil e quinhentos"), se = f("separe em"), tr = f("dez mil por"), ju = f("quinhentos de"), me = f("o medidor desceu"), mi = f("misto diminutivo");
    return [
      titulo("Duas coisas juntas", 0), texto("devia 10.000, pagou 10.500", 470, 172, dv, { fs: 36 }), medidor(MX, MY, MW, MH, { v: 4, max: 6, mov: [[me, -0.5]] }), (t) => { const k = vis(t, me); if (k > 0) com({ a: k }, () => txt("só 500", MX + MW / 2, MY + MH + 36, { fs: 32, fw: 900, cor: "#ff8787" })); },
      fluxo({ cx: { g: "A", nome: "Banco", ic: "banco", x: 60, y: 340, v: 30 }, fo: { g: "P", nome: "Dívida", ic: "divida", x: 590, y: 240, v: 10 }, ju: { g: "D", nome: "Juros", ic: "juros", x: 590, y: 450, v: 0 } }, [{ t: tr, de: "cx", para: "fo", v: 10, ic: "din", dur: 1.2 }, { t: ju, de: "cx", para: "ju", v: 0.5, ic: "din", dur: 1.2 }], { entra: dv, W: 300, H: 118 }),
      tag("troca", 740, 394, tr + 1.2, { fs: 30, cor: PL, txtCor: "#fff" }), tag("perda", 740, 602, ju + 1.2, { fs: 30, cor: COR.vermelho, txtCor: "#fff" }), selo("MISTO diminutivo", mi, { cor: COR.vermelho }), tag("10.500", 200, 510, pg, { fs: 38 }), texto("separe em duas partes", 220, 290, se, { fs: 28, cor: COR.suave }),
    ];
  }),
  cena(6, (f) => {
    const te = f("o terreno estava"), ve = f("e foi vendido"), tr = f("quarenta é"), ga = f("dez é"), me = f("o medidor subiu"), mi = f("misto aumentativo"), ce = f("e se vendesse"), ver = f("não é o verbo"), di = f("é a diferença");
    return [
      titulo("Terreno de 40.000, vendido por 50.000", te, { fs: 42 }), medidor(MX, MY, MW, MH, { v: 30, max: 60, mov: [[me, 10]], parado: [ce + 1.5] }),
      fluxo({ te: { g: "A", nome: "Terreno", ic: "terreno", x: 60, y: 210, v: 40 }, ga: { g: "R", nome: "Ganho", ic: "moeda", x: 60, y: 400, v: 0 }, bc: { g: "A", nome: "Banco", ic: "banco", x: 590, y: 305, v: 0 } }, [{ t: tr, de: "te", para: "bc", v: 40, ic: "din", dur: 1.2 }, { t: ga, de: "ga", para: "bc", v: 10, ic: "moeda", dur: 1.2 }], { entra: te, W: 300, H: 118 }),
      tag("vendeu por 50.000", 740, 260, ve, { fs: 30 }), tag("troca", 210, 362, tr, { fs: 30, cor: PL, txtCor: "#fff" }), tag("ganho", 210, 552, ga, { fs: 30, cor: COR.verde, txtCor: "#fff" }),
      selo("MISTO aumentativo", mi, { cor: COR.verde, ate: ce - 0.1 }), selo("por 40.000 certinho: PERMUTATIVO", ce, { fs: 37, ate: ver - 0.1 }), selo("quem decide não é o verbo: é a DIFERENÇA", ver, { fs: 35, cor: COR.amarelo, txtCor: COR.tinta, pisca: di }),
    ];
  }),
  cena(7, (f) => {
    const L1 = [f("pagou com desconto"), f("recebeu com juros"), f("vendeu com lucro")], L2 = [f("pagou com juros"), f("recebeu com desconto"), f("vendeu com prejuízo")], mu = f("são mistos"), m2 = f("são mistos", 2), pr = f("e na múltipla");
    return [
      titulo("A empresa saiu ganhando?", f("pergunte se")),
      duelo({ nome: "GANHOU", cor: COR.verde, ic: "moeda", de: L1[0], linhas: [[L1[0], "pagou com desconto"], [L1[1], "recebeu com juros"], [L1[2], "vendeu com lucro"]] }, { nome: "PERDEU", cor: COR.vermelho, ic: "calote", de: L2[0], linhas: [[L2[0], "pagou com juros"], [L2[1], "recebeu com desconto"], [L2[2], "vendeu com prejuízo"]] }, { h: 400, y: 160, fs: 34 }),
      tag("misto aumentativo", 335, 606, mu, { cor: COR.verde, txtCor: "#fff", fs: 36 }), tag("misto diminutivo", 945, 606, m2, { cor: COR.vermelho, txtCor: "#fff", fs: 36 }), texto("na múltipla escolha, procure o nome completo: MISTO", 640, 674, pr, { fs: 33, fw: 800, cor: COR.amarelo }),
    ];
  }),
  cena(8, (f) => {
    const a = f("na compra"), b = f("na conta"), c = f("na dívida"), pe = f("permutativo"), mo = f("modificativo"), mi = f("misto"), nu = f("por isso");
    return [
      titulo("Dá para ver no lançamento", 0, { y: 104 }),
      lancamento(40, 190, 386, [["D", "Estoque", "", f("estoque e")], ["C", "Caixa", "", f("estoque e") + 0.6]], { de: a, titulo: "compra à vista" }), tag("PERMUTATIVO", 233, 470, pe, { cor: PL, txtCor: "#fff", fs: 34 }), texto("só contas do\npatrimônio", 233, 560, f("só contas"), { fs: 30, w: 360 }),
      lancamento(447, 190, 386, [["D", "Despesa de luz", "", f("aparece uma")], ["C", "Conta a pagar", "", f("aparece uma") + 0.6]], { de: b, titulo: "conta de luz" }), tag("MODIFICATIVO", 640, 470, mo, { cor: COR.vermelho, txtCor: "#fff", fs: 34 }), texto("tem uma conta de\nresultado", 640, 560, f("aparece uma"), { fs: 30, w: 360 }),
      lancamento(854, 190, 386, [["D", "Fornecedores", "", f("fornecedores despesa")], ["D", "Despesa de juros", "", f("despesa de juros")], ["C", "Banco", "", f("e banco")]], { de: c, titulo: "dívida com juros" }), tag("MISTO", 1047, 470, mi, { cor: "#e0a800", txtCor: "#fff", fs: 34 }), texto("são três contas", 1047, 540, f("são três"), { fs: 30 }),
      tag("o misto nunca é de primeira fórmula", 640, 664, nu, { fs: 38 }),
    ];
  }),
  cena(9, (f) => {
    const q1 = f("o patrimônio mudou"), n1 = f("se não mudou"), s1 = f("se mudou"), q2 = f("o patrimônio líquido"), a = f("se não mudou", 2), b = f("mudou sem"), c = f("mudou com");
    return [
      tag("PARA LEVAR", 640, 104, 0.01 + f("para levar"), { fs: 38 }), recado("O patrimônio mudou?", 400, 210, 560, q1, { fs: 38, cor: A, h: 96 }),
      flecha(690, 210, 850, 210, n1, { esp: 7 }), texto("não", 765, 180, n1, { fs: 27 }), tag("ATO", 960, 210, f("é ato"), { fs: 46, cor: "#fff" }), flecha(400, 262, 400, 342, s1, { esp: 7 }), texto("sim: é FATO", 510, 300, f("é fato"), { fs: 29, fw: 900 }),
      recado("O patrimônio líquido mudou?", 400, 396, 660, q2, { fs: 38, cor: PL, h: 96 }),
      [[a, "não mudou", "PERMUTATIVO", PL, 220], [b, "mudou, sem troca", "MODIFICATIVO", COR.vermelho, 640], [c, "mudou, com troca", "MISTO", "#e0a800", 1060]].map(([q, s, n, cor, x]) => [flecha(400 + (x - 400) * 0.25, 452, x, 545, q, { esp: 6 }), tag(n, x, 585, q + 0.5, { cor, txtCor: "#fff", fs: 40 }), texto(s, x, 648, q, { fs: 30 })]),
    ];
  }),
];
