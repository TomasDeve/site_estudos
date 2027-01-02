// Patrimônio: de onde veio o dinheiro de tudo o que a empresa tem.
import { balanca, com, COR, GR, icone, lim, lin, mil, mistura, p, pulso, ret, txt, vaivem } from "../motor.js";
import { calculo, cena, coluna, conta, cruz, duelo, figura, flecha, fluxo, gavetas, grupo, levar, lista, loja, painel, palavra, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor;
/** Dois montes lado a lado: ativo de um lado, passivo + PL do outro, com o sinal no meio. */
const lados = (x, base, px, at, pa, pl, { de = 0, ate, sinal, w = 230, fs = 30 } = {}) => [
  coluna(x - 180, base, w, px, [].concat(at).map((i) => ({ g: "A", ...i })), { de, ate, fs }),
  coluna(x + 180, base, w, px, [{ g: "PL", nome: "PL", ...pl }, { g: "P", nome: "Passivo", ...pa }], { de, ate, fs }),
  sinal != null && texto("=", x, base - 130, sinal, { ate, fs: 80, fw: 900, cor: COR.amarelo }),
  (t) => { const k = vis(t, de, ate); if (k > 0) com({ a: k }, () => lin([[x - 320, base + 4], [x + 320, base + 4]], { cor: COR.suave, esp: 6 })); },
];

export const cenas = [
  cena(0, (f) => {
    const cx = f("ela tem dinheiro"), me = f("mercadoria na"), ca = f("e um carro"), de = f("e esse dinheiro"), dev = f("uma parte"), don = f("o resto é"), pr = f("essa é"), um = f("de um lado"), ou = f("do outro");
    return [
      grupo(0, pr - 0.1, [loja(230, 330, 0.7, 0, { abre: 0.6 }), figura("din", 530, 190, 76, cx, { nome: "caixa" }), figura("merc", 530, 370, 76, me, { nome: "mercadoria" }), figura("carro", 530, 550, 76, ca, { nome: "carro" }), flecha(790, 370, 640, 370, de, { esp: 11 }), texto("de onde veio?", 720, 320, de, { fs: 30, cor: COR.amarelo }), painel(820, 120, 400, 240, dev, { cor: P, titulo: "ELA DEVE" }), figura("banco", 920, 255, 74, dev + 0.2), texto("dinheiro\ndos outros", 1100, 255, f("é dinheiro dos"), { fs: 32, w: 230 }), painel(820, 400, 400, 240, don, { cor: PL, titulo: "DOS DONOS" }), figura("socio", 920, 535, 74, don + 0.2), texto("o resto", 1100, 535, don + 0.3, { fs: 32 })]),
      grupo(pr, null, [titulo("A ideia mais importante", pr), painel(80, 200, 520, 380, um, { cor: A, titulo: "O QUE TEM" }), figura("din", 200, 400, 74, um + 0.2), figura("merc", 340, 400, 74, um + 0.3), figura("carro", 480, 400, 74, um + 0.4), texto("=", 640, 390, ou, { fs: 90, fw: 900, cor: COR.amarelo }), painel(680, 200, 520, 380, ou, { cor: PL, titulo: "DE ONDE VEIO" }), figura("banco", 840, 390, 90, ou + 0.3, { nome: "dos outros" }), figura("socio", 1050, 390, 90, ou + 0.6, { nome: "dos donos" })]),
    ];
  }),
  cena(1, (f) => {
    const a = f("caixa de"), b = f("estoque de"), c = f("e o carro"), tot = f("oitenta mil"), dev = f("ela deve"), q = f("o que falta"), pl = f("é o patrimônio"), eq = f("ativo é igual"), ap = f("o ativo também"), pq = f("porque é onde"), or = f("o outro lado");
    return [
      lados(640, 600, 5, [{ nome: "Carro", mov: [[c, 40]] }, { nome: "Estoque", mov: [[b, 30]] }, { nome: "Caixa", mov: [[a, 10]] }], { mov: [[dev, 50]], nome: "Passivo" }, { mov: [[q + 1.2, 30]], nome: "PL" }, { sinal: eq, w: 250 }),
      texto("80.000", 460, 168, tot, { fs: 42, fw: 900 }), texto("80.000", 820, 168, q + 1.9, { fs: 42, fw: 900 }),
      titulo("ATIVO = PASSIVO + PATRIMÔNIO LÍQUIDO", eq, { y: 104, fs: 42 }),
      figura("merc", 150, 300, 80, ap, { nome: "APLICAÇÃO", fs: 30, cor: A }), texto("onde o dinheiro\nfoi parar", 150, 460, pq, { fs: 28, w: 280 }), figura("banco", 1130, 300, 80, or, { nome: "ORIGEM", fs: 30, cor: PL }), texto("de onde\nele veio", 1130, 460, f("porque é de"), { fs: 28, w: 280 }),
      texto("50.000 de dívida", 820, 650, dev, { fs: 30, cor: "#ff8787", ate: eq - 0.1 }), texto("quanto é dos donos?", 1100, 540, f("quanto é dos"), { fs: 30, ate: pl, cor: COR.amarelo }),
    ];
  }),
  cena(2, (f) => {
    const um = f("a loja compra"), u1 = f("o ativo sobe"), u2 = f("e o passivo sobe"), dois = f("agora ela"), d1 = f("os dois lados"), tres = f("e se comprar"), t1 = f("o estoque sobe"), ou = f("o outro lado"), gu = f("guarde esta");
    return [
      titulo("A igualdade nunca quebra", 0, { y: 100 }),
      texto("compra 10.000 em mercadorias, a prazo", 640, 158, um, { fs: 34, ate: dois - 0.1 }), texto("paga 5.000 da dívida", 640, 158, dois, { fs: 34, ate: tres - 0.1 }), texto("compra 5.000 em mercadorias, à vista", 640, 158, tres, { fs: 34 }),
      lados(640, 620, 4.3, [{ nome: "Carro", mov: [[-9, 40]] }, { nome: "Estoque", mov: [[-9, 30], [u1, 10], [t1, 5]] }, { nome: "Caixa", mov: [[-9, 10], [d1, -5], [t1 + 0.7, -5]] }], { mov: [[-9, 50], [u2, 10], [d1, -5]], nome: "Passivo" }, { mov: [[-9, 30]], nome: "PL" }, { sinal: 0, w: 270 }),
      [[u1, 90, "▲ 10.000", COR.verde], [d1, 90, "▼ 5.000", COR.vermelho]].map(([q, x, s, cor]) => tag(s, 170, 400, q, { ate: q + 4, cor, txtCor: "#fff", fs: 34 })), [[u2, "▲ 10.000", COR.verde], [d1, "▼ 5.000", COR.vermelho]].map(([q, s, cor]) => tag(s, 1110, 400, q, { ate: q + 4, cor, txtCor: "#fff", fs: 34 })),
      tag("estoque ▲ 5.000", 160, 350, t1, { cor: COR.verde, txtCor: "#fff", fs: 29 }), tag("caixa ▼ 5.000", 160, 420, f("e o caixa"), { cor: COR.vermelho, txtCor: "#fff", fs: 29 }), tag("nem sentiu", 1110, 400, ou, { cor: "#fff", fs: 32 }),
      tag("débito no ativo nem sempre tem o crédito do outro lado", 640, 676, f("um débito no"), { fs: 33 }),
    ];
  }),
  cena(3, (f) => {
    const tA = f("o ativo dá"), tP = f("noventa mil"), fal = f("faltam dez");
    return [
      gavetas(60, 200, 1160, 380, [{ nome: "ATIVO", cor: A, sub: "bens e direitos" }, { nome: "PASSIVO", cor: P, sub: "obrigações" }], [
        { t: f("dinheiro dez"), vai: f("é um bem"), nome: "Dinheiro", ic: "din", v: 10, em: 0 }, { t: f("clientes que"), vai: f("é um direito"), nome: "Clientes", ic: "receber", v: 25, em: 0 }, { t: f("máquina cinquenta"), vai: f("é um bem", 2), nome: "Máquina", ic: "maquina", v: 50, em: 0 }, { t: f("só que ela"), vai: f("diminui"), nome: "Depreciação", ic: "desg", v: "− 5.000", em: 0 },
        { t: f("fornecedores trinta"), vai: f("obrigação"), nome: "Fornecedores", ic: "divida", v: 30, em: 1 }, { t: f("empréstimo para"), vai: f("também é obrigação"), nome: "Empréstimo (anos)", ic: "banco", v: 60, em: 1 }], { mesa: [640, 130], H: 64 }),
      texto("80.000", 340, 620, tA, { fs: 46, fw: 900, cor: "#8fb6ff" }), texto("90.000", 940, 620, tP, { fs: 46, fw: 900, cor: "#ff9b9b" }), tag("faltam 10.000", 640, 622, fal, { cor: COR.vermelho, txtCor: "#fff", fs: 40 }),
      texto("dívida longe também é dívida", 940, 500, f("dívida longe"), { fs: 30, cor: COR.suave }),
    ];
  }),
  cena(4, (f) => {
    const neg = f("o patrimônio líquido ficou"), tudo = f("a empresa pode"), cob = f("o cobertor"), nome = f("por isso"), como = f("e como ela"), pre = f("os prejuízos"), dz = f("dizer que");
    return [
      titulo("PASSIVO A DESCOBERTO", nome, { fs: 54, cor: "#ff8787" }),
      coluna(330, 590, 240, 4, [{ g: "P", nome: "Deve", mov: [[0, 90]] }]), coluna(640, 590, 240, 4, [{ g: "A", nome: "Tem", mov: [[0, 80]] }], { hl: tudo }),
      (t) => { const k = p(t, cob, 0.9, vaivem); if (k) com({ a: lim(k * 2) }, () => { ret(190, 590 - 80 * 4 * k - 10, 280, 80 * 4 * k + 14, { cor: "rgba(77,171,247,.62)", r: 14, borda: "#d0ebff", esp: 4 }); txt("o cobertor", 330, 560, { fs: 28, fw: 900 }); }); },
      tag("descoberto: 10.000", 330, 205, cob + 0.8, { cor: COR.vermelho, txtCor: "#fff", fs: 31 }), texto("PL = −10.000", 485, 650, neg, { fs: 38, fw: 900, cor: "#d0bfff" }),
      painel(830, 190, 400, 260, como, { cor: PL, titulo: "COMO CHEGA NISSO" }), figura("calote", 920, 330, 76, pre), texto("prejuízos comem\no capital e\nas reservas", 1090, 335, pre + 0.3, { fs: 28, w: 250 }),
      recado("“PL com saldo devedor” é a mesma coisa", 1030, 560, 400, dz, { fs: 32 }),
    ];
  }),
  cena(5, (f) => {
    const a = f("o ativo é maior"), b = f("os dois são"), c = f("o ativo é menor");
    const q = (x, de, va, vp, nome, sub, cor) => [painel(x, 150, 380, 520, de, { cor, titulo: nome }), coluna(x + 110, 560, 130, 3, [{ g: "A", nome: "A", rot: null, mov: [[de + 0.2, va]] }], { de }), coluna(x + 265, 560, 130, 3, [{ g: "P", nome: "P", rot: null, mov: [[de + 0.2, vp]] }], { de }), texto(sub, x + 190, 620, de + 0.8, { fs: 28, max: 360 })];
    return [titulo("As três situações", 0, { y: 104 }), q(40, a, 100, 60, "POSITIVA", "superavitária", COR.verde), q(450, b, 80, 80, "NULA", "iguais", GR.N.cor), q(860, c, 60, 100, "NEGATIVA", "deficitária: passivo a descoberto", COR.vermelho)];
  }),
  cena(6, (f) => {
    const a = f("ativo de"), pl = f("e patrimônio"), q = f("qual é"), d = f("se falta"), r = f("quinhentos e"), er = f("quem esquece");
    return [
      titulo("Cuidado com o sinal", 0), coluna(330, 600, 250, 0.74, [{ g: "A", nome: "Ativo", mov: [[a, 500]] }]), coluna(660, 600, 250, 0.74, [{ g: "P", nome: "Passivo", mov: [[r, 520]] }]),
      tag("PL = −20.000", 1000, 230, pl, { cor: PL, txtCor: "#fff", fs: 40 }), texto("passivo?", 660, 420, q, { fs: 44, fw: 900, cor: COR.amarelo, ate: r - 0.1 }), texto("a dívida é MAIOR\nque o ativo", 1000, 315, d, { fs: 32, w: 400 }),
      tag("520.000", 1000, 415, r, { fs: 48, cor: COR.verde, txtCor: "#fff" }), texto("480.000", 1000, 530, er, { fs: 46, fw: 900, cor: "#ff8787" }), cruz(1130, 530, 26, er + 1), texto("esqueceu o sinal", 1000, 584, er, { fs: 29, cor: COR.suave }),
    ];
  }),
  cena(7, (f) => {
    const a = f("ativo bens"), p1 = f("passivo obrigações"), pl = f("patrimônio líquido"), cp = f("e capital próprio"), so = f("o social é"), pr = f("o próprio é"), cap = f("o capital mais");
    return [
      grupo(0, cp - 0.1, [titulo("O apelido no lugar do nome", 0), [["ATIVO", A, a, "bens e direitos", ["aplicação de recursos", f("o apelido é")]], ["PASSIVO", P, p1, "obrigações", ["capital de terceiros", f("capital de")], ["passivo exigível", f("ou passivo")]], ["PATRIMÔNIO LÍQUIDO", PL, pl, "a sobra", ["capital próprio", f("capital próprio")], ["situação líquida", f("ou situação")]]].map(([n, cor, q, s, ...ap], i) => [painel(40 + i * 407, 180, 386, 420, q, { cor, titulo: n }), texto(s, 233 + i * 407, 285, q + 0.3, { fs: 32 }), ap.map(([x, tq], j) => tag(x, 233 + i * 407, 390 + j * 90, tq, { fs: 31 }))])]),
      grupo(cp, null, [titulo("Capital próprio não é capital social", cp), painel(70, 180, 480, 430, so, { cor: GR.N.cor, titulo: "SOCIAL" }), figura("socio", 310, 350, 120, so + 0.2), texto("só o que os donos colocaram", 310, 510, so + 0.3, { fs: 32, w: 420 }), painel(600, 180, 620, 430, pr, { cor: PL, titulo: "PRÓPRIO: tudo o que é deles" }), calculo(640, 270, 540, [[cap, "capital social", "+"], [f("mais as"), "reservas", "+"], [f("menos os"), "prejuízos", "−", { cor: "#ff8787" }]], { fs: 38, H: 78 })]),
    ];
  }),
  cena(8, (f) => {
    const c = f("o conjunto de"), d = f("o patrimônio líquido é");
    return [
      titulo("A troca mais repetida", 0),
      duelo({ nome: "PATRIMÔNIO", cor: A, ic: "cofre", de: c, linhas: [[c + 0.5, "bens + direitos + obrigações"], [c + 1.2, "o CONJUNTO", COR.amarelo]] }, { nome: "PATRIMÔNIO LÍQUIDO", cor: PL, ic: "socio", de: d, linhas: [[d + 0.5, "bens + direitos − obrigações"], [f("só a diferença"), "a DIFERENÇA", COR.amarelo]] }, { fs: 36, h: 420 }),
    ];
  }),
  cena(9, (f) => {
    const L = [["din", "dinheiro", "NUMERÁRIO", "dinheiro é"], ["merc", "mercadoria", "DE VENDA", "mercadoria é"], ["carro", "carro e máquinas", "DE USO", "o carro e"], ["aluguel", "imóvel alugado", "DE RENDA", "o imóvel"], ["marca", "marca", "INTANGÍVEL", "e a marca"]], m = f("e o mesmo"), u = f("a empresa trabalha"), al = f("alugou");
    return [
      titulo("Os tipos de bem", 0, { y: 102 }), L.map(([ic, n, s, q], i) => { const x = 140 + i * 250, a = f(q); return [figura(ic, x, 230, 92, a, { nome: n, fs: 28, max: 240 }), tag(s, x, 380, a + 0.5, { fs: 30 })]; }),
      figura("predio", 640, 560, 100, m), flecha(550, 560, 420, 560, u), texto("trabalha nele", 260, 520, u, { fs: 30 }), tag("DE USO", 260, 580, f("é de uso"), { fs: 36 }), flecha(730, 560, 860, 560, al), texto("alugou", 1010, 520, al, { fs: 30 }), tag("DE RENDA", 1010, 580, f("é de renda"), { fs: 36 }),
    ];
  }),
  cena(10, (f) => levar(0.01 + f("para levar"), [[f("o que a empresa"), "O que ela tem = dinheiro dos outros + dos donos", { cor: A, ic: "din" }], [f("por isso"), "Os dois lados são sempre iguais", { cor: COR.amarelo, ic: "banco" }], [f("conjunto é"), "Conjunto: patrimônio · Diferença: PL", { cor: PL, ic: "cofre" }], [f("e passivo"), "Passivo a descoberto: deve mais do que tem", { cor: P, ic: "divida" }]])),
];
