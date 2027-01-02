// DRE, contada como uma escada que desce: a cada degrau alguém leva um pedaço, e no chão fica o lucro líquido.
import { com, COR, GR, icone, lin, mil, mistura, p, pulso, ret, txt, vaivem } from "../motor.js";
import { calculo, cena, cruz, duelo, figura, flecha, gavetas, grupo, levar, lista, painel, palavra, prateleira, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const R = GR.R.cor, D = GR.D.cor, A = GR.A.cor, PL = GR.PL.cor;
const DEG = [["Receita bruta", 200, R], ["Receita líquida", 160, R], ["Lucro bruto", 70, "#2b8a9e"], ["Antes do imposto", 35, "#2b6cb0"], ["Lucro líquido", 24, GR.L.cor]];
/** A escada inteira. quando = [segundo em que cada degrau acende]; ativo = qual está em foco. */
const escada = (x, y, w, h, quando, { ate, de = quando[0], foco, valores = true, fs = 27, menos = [], quebra } = {}) => (t) => {
  const k = vis(t, de, ate), n = DEG.length, dw = w / n, dh = h / n;
  if (k <= 0) return;
  com({ a: k }, () => DEG.forEach(([nome, v, cor], i) => {
    const a = p(t, quando[i] ?? 1e9, 0.5), X = x + i * dw, Y = y + i * dh;
    const H = y + h + (quebra ? 52 : 30) - Y;
    ret(X, Y, dw - 6, H, { cor: a > 0 ? cor : "#26304c", r: 8 });
    if (a < 1) ret(X, Y, dw - 6, H, { cor: `rgba(38,48,76,${1 - a})`, r: 8 });
    com({ a }, () => { const q = quebra ? fs * 1.2 : 0; txt(nome, X + dw / 2 - 3, Y + 26 + q / 2, { fs, fw: 900, ...(quebra ? { w: dw * 0.72 } : { max: dw - 18 }) }); if (valores) txt(mil(v), X + dw / 2 - 3, Y + 26 + q + fs * 1.3, { fs: fs * 1.15, fw: 900, max: dw - 16 }); });
    if (foco === i) ret(X - 5, Y - 5, dw + 4, y + h + 40 - Y, { borda: COR.amarelo, esp: 6 * (0.6 + 0.4 * Math.sin(t * 4)), r: 12 });
    const m = menos[i];
    if (m) { const b = p(t, m[0], 0.4); com({ a: b, x: X + dw * 0.5, y: Y - 34 - (1 - b) * 14 }, () => { ret(-dw * 0.47, -22, dw * 0.94, 44, { cor: m[2] ?? COR.vermelho, r: 22 }); txt(m[1], 0, 1, { fs: 24, fw: 800, max: dw * 0.94 - 18 }); }); }
  }));
};
/** Bolinha de dinheiro que fica no topo mostrando quanto restou. */
const resta = (x, y, mov, de, { ate, nome = "restam" } = {}) => (t) => { const k = vis(t, de, ate); if (k <= 0) return; com({ a: k, x, y }, () => { ret(-150, -50, 300, 100, { cor: "#0d1322", r: 20, borda: COR.amarelo, esp: 5 }); txt(nome, 0, -22, { fs: 24, cor: COR.suave }); txt(mil(Math.round(soma(t, mov))), 0, 18, { fs: 44, fw: 900, cor: COR.amarelo }); }); };
/** Barra que vai sendo cortada: pedaços = [[segundo, valor, nome, cor, ic]]. */
const barra = (x, y, w, h, total, pedacos, de, { ate, cor = R, nome } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    const u = w / total;
    let fim = x + w, v = total;
    ret(x, y, w, h, { borda: COR.linha, esp: 3, traco: [8, 8], r: 10 });
    pedacos.forEach(([ini, q, rot, c = COR.vermelho, ic], i) => {
      const s = p(t, ini, 0.8, vaivem), lw = Math.abs(q) * u;
      if (q > 0) { fim -= lw; const X = fim + 3, Y = y + s * (h + 26); if (s < 1 || true) com({ a: 1 }, () => { ret(X, Y, lw - 6, h, { cor: s > 0 ? c : cor, r: 8 }); if (s > 0.3 && lw > 60) { if (ic) icone(ic, X + lw / 2 - 3, Y + h * 0.36, Math.min(54, lw - 12, h * 0.5)); txt(mil(q), X + lw / 2 - 3, Y + h * (ic ? 0.78 : 0.5), { fs: 27, fw: 900, max: lw - 10 }); com({ a: p(t, ini + 0.4, 0.3) }, () => txt(rot, X + lw / 2 - 3, Y + h + 26 + (i % 2) * 34, { fs: 25, fw: 700, cor: COR.suave })); } }); v -= q * s; }
    });
    ret(x, y, fim - x, h, { cor, r: 10 });
    txt(`${nome ? nome + "  " : ""}${mil(Math.round(v))}`, (x + fim) / 2, y + h / 2, { fs: 38, fw: 900, max: fim - x - 20 });
  });
};

export const cenas = [
  cena(0, (f) => {
    const film = f("a D R E é"), esc = f("pense numa"), ven = f("vamos descer"), deg = f("a cada degrau");
    return [
      figura("foto", 360, 320, 130, f("o balanço é"), { ate: esc - 0.2, nome: "balanço", sub: "um dia", fs: 40 }), figura("filme", 920, 320, 130, film, { ate: esc - 0.2, nome: "DRE", sub: "o ano inteiro", fs: 40, cor: COR.amarelo }),
      texto("como a empresa chegou no lucro", 640, 600, f("ela conta"), { ate: esc - 0.2, fs: 40, fw: 900, cor: COR.amarelo }),
      escada(70, 190, 1140, 420, [f("lá em cima"), deg, deg + 0.5, deg + 1, f("o que chega")], { de: esc, valores: false }),
      titulo("A escada que desce", esc, { ate: ven - 0.1 }), titulo("A loja vendeu 200.000", ven),
      voa("din", "200.000", [185, 150], [185, 260], ven + 0.6, { dur: 0.8, alto: 30 }),
    ];
  }),
  cena(1, (f) => {
    const a = f("o cliente que"), b = f("o desconto dado"), c = f("e o imposto"), ded = f("são as deduções"), liq = f("sobram cento");
    return [
      titulo("RECEITA BRUTA: 200.000", f("receita bruta"), { ate: ded - 0.2 }), texto("uma parte nunca foi dela de verdade", 640, 168, f("só que uma"), { fs: 32, cor: COR.suave, ate: ded - 0.2 }),
      barra(60, 230, 1160, 120, 200, [[c, 32, "imposto da venda", COR.vermelho, "fisco"], [b, 3, "", COR.vermelho], [a, 5, "", COR.vermelho]], f("receita bruta") + 0.3),
      tag("devolução 5.000", 560, 440, a, { fs: 32, cor: "#ffc9c9" }), tag("desconto na venda 3.000", 560, 506, b, { fs: 32, cor: "#ffc9c9" }),
      titulo("DEDUÇÕES", ded, { cor: "#ff8787" }), texto("devoluções · abatimentos · descontos comerciais · tributos sobre vendas", 640, 172, f("devoluções abatimentos"), { fs: 31, max: 1200 }),
      tag("RECEITA LÍQUIDA = 160.000", 640, 630, liq, { cor: R, txtCor: "#fff", fs: 46 }),
    ];
  }),
  cena(2, (f) => {
    const tinha = f("tinha vinte"), comprou = f("comprou mais"), sobra = f("sobraram trinta"), sai = f("então saíram"), conta = f("cento e sessenta"), lb = f("é o lucro"), erro = f("o erro comum");
    return [
      titulo("O custo do que foi VENDIDO", f("agora sai")),
      texto("a questão quase nunca dá pronto: você monta", 640, 166, f("e a questão"), { fs: 31, cor: COR.suave }),
      prateleira(70, 560, 420, { de: tinha - 0.3, cabem: 12, porFila: 4, mov: [[tinha, 2], [comprou, 10], [sai - 0.3, -9]] }),
      calculo(560, 210, 660, [[tinha, "tinha na prateleira", 20], [comprou, "comprou", "+ 100.000"], [sobra, "sobrou", "− 30.000", { cor: "#ff8787" }], [sai, "saiu: custo do vendido", 90, { total: true }]], { fs: 32 }),
      grupo(conta, erro - 0.2, [texto("160.000 − 90.000 = 70.000", 890, 540, conta, { fs: 40, fw: 900 }), tag("LUCRO BRUTO = 70.000", 890, 620, lb, { cor: "#2b8a9e", txtCor: "#fff", fs: 42 })]),
      grupo(erro, null, [recado("Comprar não é vender. O que ficou na prateleira ainda não é custo.", 890, 590, 660, erro, { fs: 33, cor: COR.vermelho })]),
    ];
  }),
  cena(3, (f) => {
    const s = f("com vendas"), ad = f("administrativas"), fi = f("financeiras"), e = f("e entram"), ju = f("juros que"), ga = f("e o ganho"), eq = f("a equivalência"), c = f("setenta"), lair = f("é o lucro"), para = f("muita gente");
    return [
      titulo("As despesas saem, as outras receitas entram", f("agora saem"), { fs: 40 }),
      calculo(60, 170, 560, [[s, "com vendas", "− 15.000"], [ad, "administrativas", "− 20.000"], [fi, "financeiras", "− 6.000"]], { de: f("agora saem") + 0.3, titulo: "DESPESAS", fs: 34 }),
      calculo(660, 170, 560, [[ju, "juros que ganhou", "+ 2.000"], [ga, "ganho na venda do carro", "+ 4.000"], [eq, "equivalência patrimonial", "aqui também"]], { de: e, titulo: "OUTRAS RECEITAS", fs: 31 }),
      texto("70.000 − 41.000 + 6.000", 640, 490, c, { fs: 42, fw: 900 }), tag("ANTES DO IMPOSTO = 35.000", 640, 568, lair, { cor: "#2b6cb0", txtCor: "#fff", fs: 42 }),
      recado("muita gente para aqui e marca… ainda faltam dois degraus", 640, 656, 1060, para, { fs: 31, cor: COR.vermelho }),
    ];
  }),
  cena(4, (f) => {
    const ir = f("o imposto de"), pa = f("os empregados levam"), chao = f("chegou no"), foi = f("foi aqui"), faltou = f("faltou descer");
    return [
      escada(40, 200, 1200, 400, [0, 0, 0, 0, chao], { fs: 27, menos: [null, [0, "− deduções 40.000"], [0, "− custo 90.000"], [0, "− 41.000 + 6.000"], null] }),
      grupo(ir, null, [tag("− IR e CSLL 8.000", 1122, 420, ir, { cor: COR.vermelho, txtCor: "#fff", fs: 25 }), tag("− empregados 3.000", 1122, 474, pa, { cor: COR.vermelho, txtCor: "#fff", fs: 25 })]),
      titulo("Os dois últimos degraus", 0, { ate: chao }), titulo("No chão: 24.000 de lucro líquido", chao, { ate: foi - 0.2 }),
      titulo("Aqui a conta já escapou de você", foi, { fs: 40 }),
      (t) => { const k = vis(t, faltou, null); if (k > 0) com({ a: k }, () => { const q = 0.5 + 0.5 * Math.sin(t * 5); ret(994, 514, 246, 124, { borda: COR.amarelo, esp: 5 + 3 * q, r: 12 }); }); },
      texto("faltou descer um degrau", 640, 166, faltou, { fs: 34 }),
    ];
  }),
  cena(5, (f) => {
    const div = f("e os dez"), fora = f("ficam fora"), faz = f("o dividendo é"), res = f("com a reserva"), isca = f("é isca");
    return [
      escada(40, 210, 800, 370, [0, 0, 0, 0, 0], { fs: 25, quebra: true }), titulo("Fora da escada", fora),
      painel(880, 190, 350, 440, fora, { cor: PL, titulo: "DEPOIS DO LUCRO" }), figura("maco", 1055, 320, 86, div, { nome: "dividendo 10.000", fs: 29 }), figura("cofre", 1055, 510, 80, res, { nome: "reserva de lucros", fs: 29 }),
      flecha(812, 500, 872, 450, fora + 0.4, { esp: 7 }), texto("o que os donos fazem com o lucro", 440, 166, faz, { fs: 31, cor: COR.suave }),
      tag("no enunciado é ISCA: passe por cima", 640, 672, isca, { fs: 36 }),
    ];
  }),
  cena(6, (f) => {
    const e = f("a participação do"), ac = f("o dividendo do"), e2 = f("o empregado é"), a2 = f("o acionista é"), ord = f("e as participações"), L = ["debêntures", "empregados", "administradores", "e partes"];
    return [
      grupo(0, ord - 0.2, [titulo("A dupla que a banca adora", f("repare")), duelo({ nome: "EMPREGADO", cor: D, ic: "cracha", de: e, linhas: [[e + 0.8, "passa pela DRE"], [e2, "é de fora"], [f("o que ele leva"), "diminui o lucro", "#ffa94d"]] }, { nome: "ACIONISTA", cor: PL, ic: "socio", de: ac, linhas: [[f("não"), "não passa"], [a2, "é o dono"], [f("o que ele leva", 2), "é o próprio lucro repartido", "#d0bfff"]] })]),
      grupo(ord, null, [titulo("A ordem das participações", ord), ["Debêntures", "Empregados", "Administradores", "Partes beneficiárias"].map((n, i) => { const q = f(L[i]), x = 175 + i * 310, j = f("junte as"); return [(t) => { const k = p(t, q, 0.4); com({ a: k, x, y: 330 + (1 - k) * 30 }, () => { ret(-140, -110, 280, 220, { cor: COR.painel, r: 16, borda: COR.linha }); txt(n[0], 0, -20, { fs: 110 * (1 + 0.15 * pulso(t, j + 0.8 + i * 0.5, 0.7)), fw: 900, cor: t > j ? COR.amarelo : COR.texto }); txt(n, 0, 78, { fs: 28, fw: 700, max: 264 }); }); }]; }), tag("D · E · A · P", 640, 580, f("junte as") + 0.6, { fs: 64 })]),
    ];
  }),
  cena(7, (f) => {
    const porta = f("imagine uma"), v = f("o custo do"), e = f("o custo do", 2), prod = f("e cuidado"), chave = f("a palavra");
    const desenhaPorta = (de, ate) => (t) => { const k = vis(t, de, ate); if (k > 0) com({ a: k }, () => { ret(690, 180, 250, 430, { cor: "#a0682a", r: 10 }); ret(715, 205, 200, 400, { cor: "#0d1322", r: 4 }); ret(700, 130, 230, 62, { cor: COR.amarelo, r: 10 }); txt("DRE", 815, 162, { fs: 40, fw: 900, cor: COR.tinta }); lin([[60, 612], [1220, 612]], { cor: COR.suave, esp: 6 }); }); };
    const vai = (ic, nome, ini, passa, y) => (t) => { const k = p(t, ini, 0.4), m = p(t, ini + 0.6, 1, vaivem), x = mistura(200, passa ? 815 : 560, m) - (passa ? 0 : 60 * p(t, ini + 1.6, 0.5)); if (k > 0) com({ a: k, x, y }, () => { ret(-130, -44, 260, 88, { cor: "#fff", r: 12, borda: passa ? COR.verde : COR.vermelho, esp: 5 }); icone(ic, -88, 0, 62); txt(nome, 30, 1, { fs: 25, fw: 800, cor: COR.tinta, w: 170 }); }); };
    return [
      desenhaPorta(porta, null),
      vai("sacola", "custo do vendido", v, true, 290), visto(1010, 290, 30, v + 1.5), texto("passa", 1110, 290, v + 1.5, { fs: 38, fw: 900, cor: "#8ce99a" }),
      vai("merc", "custo do estoque", e, false, 410), cruz(640, 410, 26, e + 1.5), texto("ainda é ativo", 1085, 410, f("ele ainda"), { fs: 31, cor: "#ff8787" }),
      vai("maquina", "custo de produção", prod, false, 530), cruz(640, 530, 26, prod + 1.5), texto("produzir não\né vender", 1085, 530, f("produzir não"), { fs: 31, cor: "#ff8787", w: 250 }),
      tag("a palavra que abre a porta: VENDIDO", 640, 668, chave, { fs: 38 }),
    ];
  }),
  cena(8, (f) => {
    const eq = f("passa a equivalência"), rv = f("passa a reversão"), sep = f("a empresa tinha"), gan = f("e ganhou"), volta = f("então ela volta");
    return [
      painel(50, 90, 570, 590, eq, { cor: R, titulo: "EQUIVALÊNCIA PATRIMONIAL" }), figura("predio", 335, 230, 110, eq + 0.3, { nome: "a investida" }),
      flecha(260, 380, 190, 440, f("receita"), { cor: COR.verde }), tag("lucrou: receita", 190, 490, f("receita"), { cor: COR.verde, txtCor: "#fff", fs: 30 }), flecha(410, 380, 480, 540, f("despesa"), { cor: COR.vermelho }), tag("prejuízo: despesa", 430, 590, f("despesa"), { cor: COR.vermelho, txtCor: "#fff", fs: 30 }),
      painel(660, 90, 570, 590, rv, { cor: R, titulo: "REVERSÃO DE PROVISÃO" }), figura("martelo", 800, 230, 100, sep, { nome: "processo" }), figura("cofre", 1080, 230, 100, sep + 0.5, { nome: "separou 10.000", sub: "já era despesa" }),
      tag("ganhou a causa", 945, 430, gan, { fs: 36 }), flecha(945, 470, 945, 545, volta, { cor: COR.verde }), tag("volta como RECEITA", 945, 590, volta + 0.4, { cor: COR.verde, txtCor: "#fff", fs: 36 }),
    ];
  }),
  cena(9, (f) => {
    const ext = f("e tem uma");
    return [
      grupo(0, ext - 0.2, [titulo("Negócio com os donos NÃO passa pela DRE", f("e não passa"), { fs: 40 }),
        [["maco", "dividendo", "o dividendo"], ["acao", "recompra das próprias ações", "a recompra"], ["socio", "dinheiro do sócio", "o dinheiro que"], ["grafico", "ajuste de avaliação patrimonial", "o ajuste"]].map(([ic, n, q], i) => [figura(ic, 180 + i * 305, 260, 96, f(q)), texto(n, 180 + i * 305, 380, f(q), { fs: 29, w: 270 }), flecha(180 + i * 305, 430, 180 + i * 305, 530, i < 3 ? f("tudo isso") : f("também vai direto"), { cor: PL })]),
        painel(60, 550, 1160, 120, f("tudo isso"), { cor: PL }), texto("direto para o PATRIMÔNIO LÍQUIDO", 640, 610, f("tudo isso"), { fs: 44, fw: 900 })]),
      grupo(ext, null, [(t) => { const k = p(t, ext, 0.5); com({ a: k, x: 640, y: 330, s: 0.6 + 0.4 * k }, () => { ret(-330, -130, 660, 260, { cor: "#fff", r: 20, borda: COR.vermelho, esp: 16 }); txt("EXTRAORDINÁRIO", 0, 0, { fs: 62, fw: 900, cor: COR.tinta }); }); }, (t) => { const q = p(t, f("nenhum item"), 0.6); if (q) lin([[330, 440], [330 + 620 * q, 440 - 220 * q]], { cor: COR.vermelho, esp: 18 }); }, texto("nem na DRE, nem na nota explicativa", 640, 570, f("nem na"), { fs: 42, fw: 900, cor: COR.amarelo })]),
    ];
  }),
  cena(10, (f) => {
    const fab = f("na fábrica"), esc = f("no escritório"), luz = f("até a conta");
    return [
      titulo("Onde foi gasto?", f("pergunte onde")),
      duelo({ nome: "NA FÁBRICA: CUSTO", cor: "#a0682a", ic: "maquina", de: fab, linhas: [[f("matéria-prima"), "matéria-prima"], [f("salário do"), "salário do operário"], [f("energia da"), "energia da fábrica"]] }, { nome: "NO ESCRITÓRIO: DESPESA", cor: D, ic: "predio", de: esc, linhas: [[f("comissão"), "comissão"], [f("propaganda"), "propaganda"], [f("aluguel do"), "aluguel do escritório"]] }, { h: 430, y: 160 }),
      figura("luz", 640, 652, 54, luz), flecha(590, 652, 500, 652, f("na fábrica", 2), { esp: 6 }), tag("custo", 420, 652, f("na fábrica", 2), { cor: "#a0682a", txtCor: "#fff", fs: 36 }), flecha(690, 652, 780, 652, f("no escritório", 2), { esp: 6 }), tag("despesa", 880, 652, f("no escritório", 2), { cor: D, txtCor: "#fff", fs: 36 }),
    ];
  }),
  cena(11, (f) => {
    const q = [f("receita bruta"), f("receita líquida"), f("lucro bruto"), f("lucro antes"), f("lucro líquido")];
    return [
      titulo("PARA LEVAR: a escada inteira", f("para levar")),
      escada(40, 220, 1200, 360, q, { de: f("para levar"), menos: [null, [f("menos as"), "− deduções"], [f("menos o"), "− custo do vendido"], [f("menos as", 2), "− despesas + receitas"], [f("menos os"), "− tributos − partic."]] }),
      tag("só pare quando chegar no chão", 640, 672, f("só pare"), { fs: 40 }),
    ];
  }),
];
