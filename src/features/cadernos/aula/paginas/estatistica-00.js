// Resumo geral do caderno de Estatística: a matéria inteira numa aula só, um trecho por página. Cada trecho termina com o
// quadro completo na tela, para dar tempo de olhar (ou de pausar) antes do próximo. Os números são os dos exemplos do caderno.
import { bola, com, COR, icone, larg, lim, lin, mistura, p, ret, txt, vaivem } from "../motor.js";
import { calculo, cena, cruz, duelo, figura, flecha, grupo, lista, painel, tag, texto, titulo, vis, visto } from "../pecas.js";

const AZ = "#3b82f6", VM = "#e03131", VD = "#2f9e44", LR = "#e8590c", RX = "#9c6ade", CZ = "#5c677d", AM = COR.amarelo, CL = "#8fb6ff", RS = "#ff9b9b", LM = "#8ce99a";

/** Desenho livre, com hora de entrar e de sair. */
const des = (de, ate, fn) => (t) => { const k = vis(t, de, ate); if (k > 0) com({ a: k }, () => fn(t)); };
/** Texto com o traço da raiz por cima do que vem depois do √. */
const esc = (s, x, y, fs, cor) => { txt(s, x, y, { fs, fw: 900, cor }); const i = s.indexOf("√"); if (i >= 0) { const w = larg(s, fs, 900), a = x - w / 2 + larg(s.slice(0, i + 1), fs, 900); lin([[a - fs * 0.05, y - fs * 0.43], [x + w / 2 + 2, y - fs * 0.43]], { cor: cor ?? COR.texto, esp: Math.max(2, fs * 0.06) }); } };
const larguraDe = (q, fs) => (q.d ? Math.max(larg(q.n, fs * 0.84, 900), larg(q.d, fs * 0.84, 900)) + fs * 0.45 : larg(q.s ?? q, fs, 900));
/** Conta em linha, centralizada em x. Cada parte é um texto, { s, em, cor } ou uma fração { n, d, em, cor } (em = segundo em que aparece). */
const formula = (partes, x, y, de, { fs = 46, ate, cor } = {}) => (t) => {
  const k = vis(t, de, ate); if (k <= 0) return;
  const g = fs * 0.3, ws = partes.map((q) => larguraDe(q, fs)); let px = x - (ws.reduce((s, w) => s + w, 0) + g * (partes.length - 1)) / 2;
  partes.forEach((q, i) => {
    const cx = px + ws[i] / 2, c = q.cor ?? cor, a = k * (q.em == null ? 1 : p(t, q.em, 0.4)); px += ws[i] + g;
    com({ a }, () => { if (!q.d) return esc(q.s ?? q, cx, y, fs, c); esc(q.n, cx, y - fs * 0.56, fs * 0.84, c); lin([[cx - ws[i] / 2 + 3, y], [cx + ws[i] / 2 - 3, y]], { cor: c ?? COR.texto, esp: 4 }); esc(q.d, cx, y + fs * 0.62, fs * 0.84, c); });
  });
};
const pessoa = (x, y, s, cor) => { bola(x, y - s * 0.3, s * 0.21, cor); ret(x - s * 0.3, y - s * 0.04, s * 0.6, s * 0.44, { cor, r: s * 0.22 }); };
/** Grade de pessoas ou de bolinhas: cor(i, t) pinta cada uma. */
const grade = (x, y, cols, n, passo, cor, { gente = true, tam = passo * 0.82 } = {}) => (t) => { for (let i = 0; i < n; i++) { const c = cor(i, t), X = x + (i % cols) * passo, Y = y + Math.floor(i / cols) * passo; if (c) (gente ? pessoa : (a, b, s, k) => bola(a, b, s / 2, k))(X, Y, tam, c); } };
/** Curva desenhada da esquerda para a direita; f recebe 0..1 e devolve a altura, 0..1. */
const curva = (f, x, base, w, h, de, { ate, cor = AM, traco, esp = 6, cheio = true, dur = 0.9 } = {}) => des(de, ate, (t) => {
  const k = p(t, de, dur, vaivem), pts = []; for (let i = 0; i <= 90 * k; i++) pts.push([x + (i / 90) * w, base - f(i / 90) * h]);
  if (pts.length < 2) return; if (cheio) lin([[x, base], ...pts, [pts.at(-1)[0], base]], { esp: 0, cheio: `${cor}33`, fecha: true }); lin(pts, { cor, esp, traco });
});
const chao = (x, y, w, de, ate) => des(de, ate, () => lin([[x, y], [x + w, y]], { cor: COR.suave, esp: 4 }));
/** Número num cartão. */
const carta = (s, x, y, { cor = COR.linha, w = 84, h = 92, fs = 46, tinta = COR.texto, fundo = COR.painel } = {}) => { ret(x - w / 2, y - h / 2, w, h, { cor: fundo, borda: cor, esp: 5, r: 14 }); txt(s, x, y + 2, { fs, fw: 900, cor: tinta }); };
/** Régua de números: devolve a posição de cada valor. */
const regua = (x, y, w, a, b) => { const em = (v) => x + ((v - a) / (b - a)) * w; em.pinta = (de, marcas, { ate, fs = 26 } = {}) => des(de, ate, () => { lin([[x, y], [x + w, y]], { cor: COR.suave, esp: 4 }); marcas.forEach((m) => { lin([[em(m), y - 8], [em(m), y + 8]], { cor: COR.suave, esp: 4 }); txt(`${m}`, em(m), y + 30, { fs, cor: COR.suave }); }); }); return em; };
const normal = (c, s) => (u) => Math.exp(-((u - c) ** 2) / (2 * s * s));
const cauda = (u) => (u <= 0 ? 0 : (u / 0.22) ** 1.6 * Math.exp(1.6 * (1 - u / 0.22)));
/** Dois conjuntos: dist = distância entre os centros. */
const conjuntos = (x, y, r, dist, de, { ate, a = AZ, b = LR } = {}) => des(de, ate, (t) => { const d = (dist / 2) * p(t, de, 0.7); bola(x - d, y, r, `${a}66`, a, 6); bola(x + d, y, r, `${b}66`, b, 6); });

export const cenas = [
  // as três perguntas
  cena(0, (f) => {
    const g = f("são três"), a = f("como são"), b = f("qual é a chance"), c = f("e quantas pessoas");
    const col = (i, de, nome, s, cor) => [painel(40 + i * 410, 160, 380, 460, de, { titulo: nome, cor, fs: 29 }), texto(s, 230 + i * 410, 548, de + 0.2, { fs: 35, fw: 900, w: 350 })];
    return [
      grupo(0, g - 0.1, [figura("grafico", 640, 300, 150, 0.2), texto("ESTATÍSTICA", 640, 500, 0.3, { fs: 88, fw: 900, cor: AM }), texto("a matéria inteira, de uma vez", 640, 590, f("inteira"), { fs: 42 })]),
      titulo("Três perguntas", g), col(0, a, "DESCRITIVA", "Como são os dados?", AZ), col(1, b, "PROBABILIDADE", "Qual é a chance?", RX), col(2, c, "AMOSTRAGEM", "Quantas pessoas eu preciso ouvir?", VD),
      des(a + 0.2, null, (t) => [3, 5, 6, 7, 9].forEach((v, i) => { const h = v * 20 * p(t, a + 0.2 + i * 0.12, 0.5); ret(112 + i * 50, 440 - h, 38, h, { cor: AZ, r: 6 }); })), chao(95, 442, 270, a + 0.2),
      des(b + 0.2, null, (t) => com({ x: 640, y: 350, r: (1 - p(t, b + 0.2, 0.9)) * 2.4 }, () => { ret(-80, -80, 160, 160, { cor: "#fff", borda: RX, esp: 7, r: 26 }); [[-40, -40], [40, -40], [0, 0], [-40, 40], [40, 40]].forEach(([x, y]) => bola(x, y, 15, COR.tinta)); })),
      des(c + 0.2, null, (t) => grade(1050 - 125, 275, 6, 24, 50, (i) => ([2, 9, 13, 22].includes(i) && t > c + 0.9 ? AM : CZ))(t)),
    ];
  }),
  // 1. conceitos e variáveis
  cena(1, (f) => {
    const am = f("amostra é"), ce = f("e censo"), pa = f("o número que"), es = f("o que vem da amostra"), va = f("variável de categoria"), no = f("sem ordem"), ba = f("o bairro"), or = f("com ordem"), pt = f("a patente"), nu = f("variável de número"), di = f("vem de contar"), co = f("vem de medir"), ac = f("a nominal só"), ao = f("a ordinal aceita"), me = f("média só"), ez = f("nas escalas"), zg = f("zero grau"), zq = f("zero quilo"), S = [3, 8, 14, 17, 21, 26, 32, 39];
    const tipo = (x, y, de, nome, s, cor) => [painel(x, y, 550, 262, de, { titulo: nome, sub: s, cor, fs: 29 })];
    const aceita = (i, de, nome, ok) => [painel(60, 180 + i * 160, 1160, 142, de), texto(nome, 250, 251 + i * 160, de, { fs: 40, fw: 900 }), ok.map((q, j) => (q ? visto : cruz)(590 + j * 250, 251 + i * 160, 32, de + 0.3 + j * 0.3))];
    return [
      grupo(0, va - 0.1, [
        painel(40, 82, 640, 400, 0.1, { titulo: "POPULAÇÃO", sub: "todos", cor: AZ, fs: 30 }), des(0.2, null, (t) => grade(92, 190, 10, 40, 59, (i) => (S.includes(i) && t > am ? AM : t > ce ? CL : CZ))(t)),
        painel(720, 82, 520, 400, am, { titulo: "AMOSTRA", sub: "uma parte", cor: LR, fs: 30 }), flecha(650, 290, 712, 290, am, { dur: 0.4 }), des(am + 0.4, null, grade(860, 240, 4, 8, 80, () => AM)),
        tag("censo = observar todos", 360, 452, ce, { fs: 29 }),
        painel(40, 502, 640, 180, pa, { cor: AZ }), texto("PARÂMETRO", 220, 592, pa, { fs: 40, fw: 900, cor: CL }), texto("μ   σ   p", 520, 590, pa + 0.5, { fs: 62, fw: 900 }),
        painel(720, 502, 520, 180, es, { cor: LR }), texto("ESTATÍSTICA", 872, 592, es, { fs: 36, fw: 900, cor: "#ffb58a" }), texto("x̄   s   p̂", 1120, 590, es + 0.5, { fs: 62, fw: 900 }),
      ]),
      grupo(va, ac - 0.1, [
        painel(40, 78, 590, 616, va, { titulo: "QUALITATIVA · categoria", cor: AZ, fs: 31 }), painel(650, 78, 590, 616, nu, { titulo: "QUANTITATIVA · número", cor: VD, fs: 31 }),
        tipo(60, 146, no, "NOMINAL", "sem ordem", CZ), ["Centro", "Norte", "Sul", "CPF"].map((s, i) => tag(s, 142 + i * 128, 310, ba + i * 0.25, { fs: 28, cor: [AZ, LR, VD, AM][i], txtCor: i === 3 ? COR.tinta : "#fff" })),
        tipo(60, 420, or, "ORDINAL", "com ordem", CZ), ["soldado", "cabo", "sargento"].map((s, i) => tag(s, 160 + i * 175, 632 - i * 62, pt + i * 0.3, { fs: 29, cor: AZ, txtCor: "#fff" })),
        tipo(670, 146, di, "DISCRETA", "vem de contar", CZ), des(di + 0.5, null, (t) => [1, 2, 3].forEach((n, i) => { if (t > di + 0.5 + i * 0.35) { for (let j = 0; j < n; j++) pessoa(770 + i * 175 + (j - (n - 1) / 2) * 42, 284, 50, LM); txt(`${n}`, 770 + i * 175, 352, { fs: 38, fw: 900 }); } })),
        tipo(670, 420, co, "CONTÍNUA", "vem de medir", CZ), des(co + 0.4, null, (t) => { for (let i = 0; i <= 20; i++) lin([[715 + i * 23, 640], [715 + i * 23, i % 5 ? 622 : 606]], { cor: COR.suave, esp: 4 }); const x = 715 + 460 * (0.3 + 0.32 * p(t, co + 0.5, 1.6, vaivem)); lin([[x, 648], [x, 590]], { cor: AM, esp: 7 }); txt(`${(70 + ((x - 715) / 460) * 10).toFixed(1).replace(".", ",")} kg`, x, 560, { fs: 40, fw: 900, cor: AM }); }),
      ]),
      grupo(ac, ez - 0.1, [["MODA", "MEDIANA", "MÉDIA"].map((s, i) => tag(s, 590 + i * 250, 124, ac + 0.1, { fs: 32 })), aceita(0, ac, "NOMINAL", [1, 0, 0]), aceita(1, ao, "ORDINAL", [1, 1, 0]), aceita(2, me, "NÚMERO", [1, 1, 1])]),
      grupo(ez, null, [
        titulo("O que o zero quer dizer?", ez),
        painel(50, 170, 570, 510, zg, { titulo: "INTERVALAR", cor: LR, fs: 33 }), des(zg + 0.2, null, () => { ret(300, 260, 46, 210, { cor: "#fff", r: 23 }); bola(323, 480, 42, VM); ret(312, 390, 22, 90, { cor: VM, r: 10 }); lin([[356, 390], [384, 390]], { cor: COR.texto, esp: 5 }); txt("0 °C", 440, 392, { fs: 44, fw: 900 }); }), texto("o zero ainda é temperatura", 335, 592, zg + 0.5, { fs: 36, fw: 800 }),
        painel(660, 170, 570, 510, zq, { titulo: "RAZÃO", cor: VD, fs: 33 }), des(zq + 0.2, null, () => { ret(805, 300, 280, 26, { cor: "#fff", r: 12 }); ret(925, 326, 40, 44, { cor: "#dbe3f7", r: 4 }); ret(825, 370, 240, 120, { cor: VD, r: 22 }); txt("0,0 kg", 945, 431, { fs: 50, fw: 900 }); }), texto("o zero é nada", 945, 592, zq + 0.5, { fs: 38, fw: 800 }),
      ]),
    ];
  }),
  // 2. tabelas e gráficos
  cena(2, (f) => {
    const dq = f("dez em"), ac = f("a acumulada vai"), ul = f("a última"), nm = f("no máximo"), tz = f("treze plantões"), ex = f("exatamente"), de7 = f("dezessete menos"), pm = f("ponto médio"), sm = f("some os dois"), qg = f("agora qual"), L = [[0, 5, 5], [1, 8, 13], [2, 4, 17], [3, 3, 20]];
    const G = [[f("barras comparam"), "BARRAS", "comparam categorias"], [f("pizza mostra"), "PIZZA", "partes do todo"], [f("linha mostra"), "LINHA", "o tempo passando"], [f("histograma tem"), "HISTOGRAMA", "números em classes"], [f("dispersão mostra"), "DISPERSÃO", "relação entre duas"], [f("e o boxplot"), "BOXPLOT", "mediana, quartis, outliers"]], cores = [AZ, RX, VD, LR, "#0b9bb5", VM];
    const mini = [
      (t, k) => [70, 130, 95, 45].forEach((h, i) => ret(-120 + i * 64, 70 - h * k, 44, h * k, { cor: [AZ, LR, VD, AM][i], r: 5 })),
      (t, k) => { let a = -1.57; [[0.5, AZ], [0.3, LR], [0.2, AM]].forEach(([v, c]) => { const n = 24, pts = [[0, 4]]; for (let i = 0; i <= n; i++) { const q = a + v * 6.283 * k * (i / n); pts.push([Math.cos(q) * 70, 4 + Math.sin(q) * 70]); } a += v * 6.283 * k; lin(pts, { esp: 3, cor: COR.painel, cheio: c, fecha: true }); }); },
      (t, k) => { const P = [[-130, 40], [-78, 5], [-26, 25], [26, -30], [78, -12], [130, -58]].slice(0, Math.max(1, Math.ceil(6 * k))); lin(P, { cor: VD, esp: 7 }); P.forEach(([x, y]) => bola(x, y, 9, "#fff")); },
      (t, k) => [25, 70, 128, 96, 52, 20].forEach((h, i) => ret(-138 + i * 46, 70 - h * k, 45, h * k, { cor: LR, borda: "#ffd8b8", esp: 2, r: 0 })),
      (t, k) => [[-120, 50], [-95, 28], [-70, 42], [-45, 8], [-15, 20], [5, -8], [35, 2], [60, -30], [90, -22], [120, -52]].slice(0, Math.ceil(10 * k)).forEach(([x, y]) => bola(x, y, 10, "#3bc9db")),
      (t, k) => { lin([[-130 * k, 0], [110 * k, 0]], { cor: "#fff", esp: 5 }); ret(-50, -42, 110 * k, 84, { cor: VM, borda: "#fff", esp: 4, r: 4 }); lin([[-10, -42], [-10, 42]], { cor: "#fff", esp: 6 }); if (k > 0.9) bola(145, 0, 9, AM); },
    ];
    return [
      grupo(0, qg - 0.1, [
        painel(40, 78, 400, 370, 0.1, { titulo: "FREQUÊNCIA RELATIVA", cor: AZ, fs: 28 }), des(0.3, null, (t) => grade(85, 160, 10, 40, 35, (i) => (i < 10 && t > dq ? AM : CZ), { gente: false, tam: 26 })(t)), formula([{ n: "10", d: "40" }, { s: "= 25%", em: f("vinte e cinco") }], 240, 376, dq, { fs: 50, cor: AM }),
        painel(460, 78, 400, 612, ac, { titulo: "ACUMULADA", cor: VD, fs: 28 }), ["valor", "f", "F"].map((s, j) => texto(s, 530 + j * 130, 162, ac, { fs: 30, cor: COR.suave })),
        L.map(([v, q, F], i) => des(ac + 0.2, null, (t) => { const Y = 232 + i * 92, on = (i === 1 && t > nm && t < ex) || (t > de7 && (i === 1 || i === 2)) || (i === 3 && t > ul && t < nm); ret(478, Y - 38, 364, 76, { cor: on ? "#4a4420" : COR.fundo, borda: on ? AM : COR.linha, esp: 3, r: 10 }); txt(`${v}`, 530, Y, { fs: 38 }); txt(`${q}`, 660, Y, { fs: 38, cor: COR.suave }); com({ a: p(t, ac + 0.5 + i * 0.5, 0.4) }, () => txt(`${F}`, 790, Y, { fs: 42, fw: 900, cor: LM })); })),
        texto("a última é o total", 660, 636, ul, { fs: 31, fw: 800, cor: LM }),
        painel(880, 78, 360, 292, nm, { titulo: "no máximo 1", cor: CZ, fs: 30 }), texto("use a acumulada", 1060, 182, nm + 0.4, { fs: 32 }), texto("13 plantões", 1060, 282, tz, { fs: 50, fw: 900, cor: AM }),
        painel(880, 390, 360, 300, ex, { titulo: "exatamente 2", cor: CZ, fs: 30 }), texto("17 − 13", 1060, 502, de7, { fs: 46, fw: 900 }), texto("= 4", 1060, 602, f("quatro"), { fs: 62, fw: 900, cor: AM }),
        painel(40, 466, 400, 224, pm, { titulo: "PONTO MÉDIO · 18 ⊢ 25", cor: LR, fs: 28 }), formula([{ n: "18 + 25", d: "2" }, { s: "= 21,5", em: f("e divida"), cor: AM }], 240, 608, sm, { fs: 46 }),
      ]),
      grupo(qg, null, G.map(([a, nome, s], i) => { const x = 40 + (i % 3) * 410, y = 78 + Math.floor(i / 3) * 312; return [painel(x, y, 380, 296, a, { titulo: nome, cor: cores[i], fs: 29 }), des(a + 0.1, null, (t) => com({ x: x + 190, y: y + 150 }, () => mini[i](t, p(t, a + 0.1, 0.8)))), texto(s, x + 190, y + 262, a + 0.3, { fs: 29, fw: 800, max: 360 })]; }).concat(titulo("Qual gráfico usar?", qg, { ate: G[0][0] - 0.1, y: 360, fs: 64 }))),
    ];
  }),
  // 3. medidas de posição
  cena(3, (f) => {
    const tr = f("três cinco"), so = f("somam trinta"), di = f("trinta dividido"), vo = f("e vale"), tb = f("em tabela"), md = f("a mediana é"), or = f("mas primeiro"), im = f("quantidade ímpar"), pr = f("quantidade par"), mo = f("a moda é"), ch = f("chegou"), px = f("ele puxa"), ns = f("a mediana e a moda"), qt = f("os quartis"), q1 = f("abaixo do primeiro"), q2 = f("o segundo"), q3 = f("abaixo do terceiro"), va = f("e a variação"), nv = f("o novo"), oi = f("de oitenta"), vt = f("vinte dividido"), qd = f("queda"), B = [3, 5, 6, 7, 9], des5 = [9, 3, 7, 5, 6], em = regua(90, 270, 1100, 0, 30);
    return [
      grupo(0, tb - 0.1, [
        titulo("Média = soma ÷ quantidade", 0.1, { y: 104 }),
        des(tr - 0.2, null, (t) => { const k = p(t, di + 0.2, 1.2, vaivem); B.forEach((v, i) => { const a = p(t, tr + i * 0.35, 0.4), q = mistura(v, 6, k), h = q * 36; com({ a }, () => { ret(120 + i * 112, 560 - h, 88, h, { cor: AZ, r: 8 }); txt(k > 0.98 ? "6" : k > 0.02 ? "" : `${v}`, 164 + i * 112, 560 - h - 28, { fs: 42, fw: 900 }); }); }); if (k > 0) com({ a: k }, () => lin([[95, 560 - 216], [680, 560 - 216]], { cor: AM, esp: 5, traco: [14, 10] })); }), chao(95, 562, 585, tr - 0.2),
        painel(740, 180, 490, 140, so), texto("soma = 30", 985, 250, so, { fs: 50, fw: 900 }),
        painel(740, 340, 490, 170, di), formula([{ n: "30", d: "5" }, { s: "= 6", cor: AM, em: f("seis", 2) }], 985, 425, di, { fs: 58 }),
        painel(740, 530, 490, 150, vo), texto("a volta", 985, 568, vo, { fs: 30, cor: COR.suave }), texto("6 × 5 = 30", 985, 630, vo + 0.5, { fs: 50, fw: 900, cor: LM }), texto("3, 5, 6, 7 e 9", 388, 622, tr, { fs: 36, cor: COR.suave }),
      ]),
      grupo(tb, md - 0.1, [titulo("Em tabela: valor × frequência", tb, { y: 104 }), calculo(190, 160, 520, [[tb, "0 × 5", "0"], [tb + 0.5, "1 × 8", "8"], [tb + 1, "2 × 4", "8"], [tb + 1.5, "3 × 3", "9"], [tb + 2, "soma", "25", { total: true }]], { fs: 42, H: 90 }), formula([{ n: "25", d: "20" }, { s: "= 1,25", cor: AM }], 970, 390, tb + 2.5, { fs: 66 })]),
      grupo(md, ch - 0.1, [
        titulo("Mediana = o valor do meio", md, { y: 104 }),
        des(md + 0.3, null, (t) => { const k = p(t, or + 0.2, 1.1, vaivem); des5.forEach((v, i) => { const x = mistura(150 + i * 110, 150 + B.indexOf(v) * 110, k), on = v === 6 && t > im; com({ x, y: 232 - Math.sin(k * Math.PI) * 26 * (i % 2 ? 1 : -1), s: on ? 1.12 : 1 }, () => carta(`${v}`, 0, 0, on ? { cor: AM, fundo: "#4a4420", tinta: AM } : {})); }); }), texto("primeiro, em ordem", 850, 205, or, { fs: 36, fw: 800, cor: LM }), texto("ímpar: o do meio = 6", 850, 262, im, { fs: 38, fw: 900, cor: AM }),
        [2, 3, 5, 6, 8, 10, 12, 15].map((v, i) => des(pr + i * 0.06, null, (t) => { const on = (v === 6 || v === 8) && t > pr + 1.1; carta(`${v}`, 150 + i * 98, 410, on ? { cor: AM, fundo: "#4a4420", tinta: AM } : {}); })), texto("par: média dos dois", 1065, 382, pr + 1, { fs: 32, fw: 800, max: 330 }), texto("(6 + 8) ÷ 2 = 7", 1065, 434, pr + 1.5, { fs: 38, fw: 900, cor: AM }),
        painel(60, 510, 1160, 176, mo), texto("MODA", 190, 598, mo, { fs: 46, fw: 900, cor: AM }), [2, 3, 3, 3, 5].map((v, i) => des(mo + 0.3 + i * 0.08, null, () => carta(`${v}`, 380 + i * 98, 598, v === 3 ? { cor: LM, tinta: LM } : {}))), texto("o que mais aparece = 3", 1015, 598, mo + 0.8, { fs: 34, fw: 800, max: 370 }),
      ]),
      grupo(ch, va - 0.1, [
        em.pinta(ch, [0, 10, 20, 30]), des(ch, null, (t) => { const k = p(t, ch + 0.4, 1.1, vaivem); [3, 5, 6, 7].forEach((v) => bola(em(v), 246, 15, CL)); bola(em(mistura(9, 29, k)), 246, 17, VM, "#fff", 4); txt("valor extremo", em(mistura(9, 29, k)) - 40 * k, 200, { fs: 30, fw: 800, cor: RS }); }),
        des(ch + 0.2, null, (t) => { const m = em(mistura(6, 10, p(t, px + 0.1, 1, vaivem))); lin([[m, 262], [m, 120]], { cor: AM, esp: 6 }); txt(t > px + 1 ? "média: foi de 6 para 10" : "média", m + 14, 122, { fs: 36, fw: 900, cor: AM, a: "left" }); lin([[em(6), 280], [em(6), 356]], { cor: LM, esp: 6 }); txt(t > ns ? "mediana: continua no 6" : "mediana", em(6) + 14, 342, { fs: 34, fw: 900, cor: LM, a: "left" }); }),
        des(qt, null, (t) => { ["25%", "25%", "25%", "25%"].forEach((s, i) => { const on = (i === 0 && t > q1 && t < q2) || (i < 3 && t > q3); ret(90 + i * 275, 500, 271, 90, { cor: on ? "#7a6a12" : [AZ, "#2f6fd6", "#2f6fd6", AZ][i], r: 8 }); txt(s, 225 + i * 275, 546, { fs: 40, fw: 900 }); }); }),
        texto("Quartis: quatro partes iguais", 640, 424, qt, { fs: 36, fw: 900 }),
        [[q1, "Q1", "25% abaixo"], [q2, "Q2", "= mediana"], [q3, "Q3", "75% abaixo"]].map(([a, s, r], i) => [flecha(365 + i * 275, 628, 365 + i * 275, 594, a, { dur: 0.3 }), texto(`${s} ${r}`, 365 + i * 275, 656, a, { fs: 32, fw: 900, cor: AM })]),
      ]),
      grupo(va, null, [
        titulo("Variação percentual", va, { y: 104 }), formula([{ n: "novo − antigo", d: "antigo" }], 850, 240, nv, { fs: 56 }),
        des(oi, null, (t) => { ret(150, 600 - 400 * p(t, oi, 0.5), 150, 400 * p(t, oi, 0.5), { cor: CZ, r: 10 }); txt("80", 225, 400, { fs: 60, fw: 900 }); const k = p(t, oi + 0.7, 0.6); ret(350, 600 - 300 * k, 150, 300 * k, { cor: AZ, r: 10 }); com({ a: k }, () => { txt("60", 425, 450, { fs: 60, fw: 900 }); ret(350, 200, 150, 96, { borda: VM, esp: 5, r: 10, traco: [12, 9] }); txt("−20", 425, 249, { fs: 44, fw: 900, cor: RS }); }); }), texto("antigo", 225, 640, oi, { fs: 32, cor: COR.suave }), texto("novo", 425, 640, oi + 0.7, { fs: 32, cor: COR.suave }),
        formula([{ n: "−20", d: "80" }, { s: "= −25%", cor: AM, em: qd }], 850, 430, vt, { fs: 62 }), tag("divide sempre pelo antigo", 850, 590, qd + 0.6, { fs: 36 }),
      ]),
    ];
  }),
  // 4. medidas de dispersão
  cena(4, (f) => {
    const am = f("amplitude é"), vr = f("a variância sai"), a1 = f("ache a média"), a2 = f("veja a distância"), a3 = f("eleve cada"), vi = f("vinte"), a4 = f("agora divida"), po = f("se for população"), ao = f("se for amostra"), dp = f("o desvio padrão é"), cv = f("o coeficiente"), ze = f("o escore"), zn = f("nove menos seis"), iq = f("e o intervalo"), sk = f("somou o"), ml = f("multiplicou"), va2 = f("e a variância muda"), V5 = [3, 5, 6, 7, 9], e1 = regua(120, 300, 460, 0, 10), e2 = regua(700, 300, 460, 0, 10), e3 = regua(290, 560, 700, 0, 12);
    const junto = [5, 5.6, 6, 6.4, 7];
    const tres = (x, de, k, linhas) => linhas.map(([s, cor], i) => texto(s, x, 500 + i * 62, de + 0.9 + i * 0.35, { fs: 38, fw: 900, cor }));
    return [
      grupo(0, vr - 0.1, [
        painel(50, 90, 570, 300, 0.2, { titulo: "POUCA DISPERSÃO", cor: VD, fs: 30 }), e1.pinta(0.3, [0, 6, 10]), des(0.5, null, () => junto.forEach((v) => bola(e1(v), 270, 16, LM))),
        painel(660, 90, 570, 300, 0.5, { titulo: "MUITA DISPERSÃO", cor: LR, fs: 30 }), e2.pinta(0.6, [0, 6, 10]), des(0.9, null, () => V5.forEach((v) => bola(e2(v), 270, 16, "#ffb58a"))),
        painel(50, 420, 1180, 260, am, { titulo: "AMPLITUDE = maior − menor", cor: CZ, fs: 32 }), V5.map((v, i) => des(am + 0.2, null, (t) => { const on = i === 0 || i === 4; carta(`${v}`, 180 + i * 110, 580, on ? { cor: AM, tinta: AM } : { cor: COR.linha, tinta: t > f("ela só olha") ? CZ : COR.texto }); })), texto("9 − 3 = 6", 960, 580, am + 0.8, { fs: 62, fw: 900, cor: AM }),
      ]),
      grupo(vr, dp - 0.1, [
        titulo("Variância em quatro passos", vr, { ate: a1 + 99, y: 104 }),
        ["valor", "distância", "ao quadrado"].map((s, i) => texto(s, 150, 220 + i * 110, [a1, a2, a3][i], { fs: 32, fw: 800, cor: COR.suave, max: 220 })),
        V5.map((v, i) => [des(a1 - 0.3, null, () => carta(`${v}`, 330 + i * 120, 220)), texto(`${Math.abs(v - 6)}`, 330 + i * 120, 332, a2 + 1.4 + i * 0.5, { fs: 52, fw: 900, cor: CL }), texto(`${(v - 6) ** 2}`, 330 + i * 120, 442, a3 + 1.6 + i * 0.5, { fs: 52, fw: 900, cor: LM })]),
        painel(940, 166, 290, 110, a1), texto("média 6", 1085, 222, a1 + 0.4, { fs: 46, fw: 900, cor: AM }), painel(940, 388, 290, 110, vi), texto("soma 20", 1085, 444, vi, { fs: 46, fw: 900, cor: AM }),
        painel(50, 524, 580, 166, po, { cor: AZ }), texto("POPULAÇÃO", 200, 608, po, { fs: 34, fw: 900, cor: CL }), formula([{ n: "20", d: "5" }, { s: "= 4", cor: AM }], 470, 606, po + 0.8, { fs: 54 }),
        painel(650, 524, 580, 166, ao, { cor: LR }), texto("AMOSTRA\n(n − 1)", 795, 608, ao, { fs: 34, fw: 900, cor: "#ffb58a", w: 240 }), formula([{ n: "20", d: "4" }, { s: "= 5", cor: AM }], 1070, 606, ao + 0.8, { fs: 54 }), tag("agora, divida", 640, 510, a4, { ate: po, fs: 32 }),
      ]),
      grupo(dp, sk - 0.1, [
        painel(40, 78, 590, 300, dp, { titulo: "DESVIO PADRÃO", cor: AZ, fs: 31 }), texto("a raiz da variância", 335, 172, dp + 0.3, { fs: 32 }), formula(["√4", { s: "= 2", cor: AM, em: f("raiz de quatro") + 0.8 }], 335, 254, f("raiz de quatro"), { fs: 72 }), texto("na unidade dos dados", 335, 338, f("e ele volta"), { fs: 30, cor: LM }),
        painel(650, 78, 590, 300, cv, { titulo: "COEFICIENTE DE VARIAÇÃO", cor: RX, fs: 31 }), formula([{ n: "desvio padrão", d: "média" }], 945, 196, cv + 0.6, { fs: 42 }), texto("sem unidade: serve para comparar", 945, 290, f("ele não tem"), { fs: 30, cor: LM }), texto("o maior varia mais, em proporção", 945, 340, f("o maior varia"), { fs: 30, fw: 900, cor: AM }),
        painel(40, 394, 590, 300, ze, { titulo: "ESCORE PADRONIZADO (z)", cor: VD, fs: 31 }), texto("a quantos desvios da média", 335, 488, ze + 0.6, { fs: 32 }), formula([{ n: "9 − 6", d: "2" }, { s: "= 1,5", cor: AM, em: f("um e meio") }], 335, 596, zn, { fs: 56 }),
        painel(650, 394, 590, 300, iq, { titulo: "INTERVALO INTERQUARTIL", cor: LR, fs: 31 }), texto("Q3 − Q1", 945, 540, iq + 1.2, { fs: 72, fw: 900, cor: AM }), texto("não sofre com extremos", 945, 638, f("ele não sofre"), { fs: 32, cor: LM }),
      ]),
      grupo(sk, null, [
        painel(40, 78, 590, 616, sk, { titulo: "SOMOU EM TODOS", cor: AZ, fs: 32 }), painel(650, 78, 590, 616, ml, { titulo: "MULTIPLICOU TODOS", cor: LR, fs: 32 }),
        [[90, sk, (v, k) => 90 + v * 26 + 180 * k], [690, ml, (v, k) => 690 + v * 26 * (1 + k)]].map(([x, de, pos]) => des(de + 0.2, null, (t) => { lin([[x, 330], [x + 500, 330]], { cor: COR.suave, esp: 4 }); const k = p(t, de + 0.8, 1, vaivem); V5.forEach((v) => { bola(pos(v, 0), 230, 13, CZ); bola(pos(v, k), 300, 15, AM); }); })), texto("antes", 560, 196, sk + 0.3, { fs: 26, cor: COR.suave }), texto("antes", 1168, 196, ml + 0.3, { fs: 26, cor: COR.suave }),
        tres(335, sk, 0, [["a média muda", AM], ["o desvio não muda", LM], ["a variância não muda", LM]]), texto("a média muda", 945, 500, ml + 0.9, { fs: 38, fw: 900, cor: AM }), texto("o desvio muda junto", 945, 562, ml + 1.3, { fs: 38, fw: 900, cor: AM }), texto("a variância muda ao quadrado", 945, 624, va2, { fs: 36, fw: 900, cor: RS }),
      ]),
    ];
  }),
  // 5. boxplot, assimetria e curtose
  cena(5, (f) => {
    const li = f("a linha de"), ou = f("outlier é"), ce = f("a cerca fica"), qu = f("quartis de"), io = f("o intervalo é"), um = f("uma vez e meia", 2), ca = f("as cercas são"), as = f("na assimetria"), di = f("cauda à direita"), es = f("cauda à esquerda"), si = f("caudas iguais"), cu = f("curtose é"), le = f("pontuda"), me = f("igual à normal"), pl = f("achatada"), e = regua(90, 420, 1100, 0, 110);
    const forma = (i, de, nome, cor, fn, marcas, rod) => { const x = 40 + i * 410; return [painel(x, 150, 380, 540, de, { titulo: nome, cor, fs: 32 }), chao(x + 20, 430, 340, de), curva(fn, x + 20, 428, 340, 190, de + 0.1, { cor }), marcas.map(([u, s, c], j) => des(de + 0.8 + j * 0.35, null, () => { const X = x + 20 + u * 340; const so = marcas.length === 1, y = 470 + (marcas.length - 1 - j) * 46, lado = u < 0.5 ? 1 : -1; lin([[X, 428 - fn(u) * 190], [X, so ? 450 : y + 14]], { cor: c, esp: 4 }); txt(s, so ? X : X + lado * 12, y + (so ? 6 : 0), { fs: 30, fw: 900, cor: c, a: so ? "center" : lado > 0 ? "left" : "right" }); })), texto(rod, x + 190, 646, de + 0.6, { fs: 33, fw: 900, max: 350 })]; };
    const pico = (i, de, nome, rod, cor, fn) => { const x = 40 + i * 410; return [painel(x, 150, 380, 520, de, { titulo: nome, cor, fs: 32 }), chao(x + 20, 530, 340, de), curva((u) => normal(0.5, 0.15)(u) * 0.62, x + 20, 528, 340, 290, de, { cor: COR.suave, traco: [8, 10], esp: 4, cheio: false, dur: 0.1 }), curva(fn, x + 20, 528, 340, 290, de + 0.2, { cor }), texto(rod, x + 190, 606, de + 0.4, { fs: 36, fw: 900 })]; };
    return [
      grupo(0, as - 0.1, [
        e.pinta(0.2, [0, 20, 40, 60, 80, 100]),
        des(0.2, null, (t) => { const k = p(t, 0.3, 0.8); lin([[e(20), 300], [e(85), 300]], { cor: "#fff", esp: 5 }); [20, 85].forEach((v) => lin([[e(v), 272], [e(v), 328]], { cor: "#fff", esp: 5 })); ret(e(40), 230, (e(60) - e(40)) * k, 140, { cor: AZ, borda: "#fff", esp: 5, r: 4 }); if (t > li) lin([[e(45), 230], [e(45), 370]], { cor: AM, esp: 9 }); }),
        texto("Q1", e(40), 200, 0.9, { fs: 36, fw: 900 }), texto("Q3", e(60), 200, 1.2, { fs: 36, fw: 900 }), texto("mediana", e(45) + 5, 150, li, { fs: 34, fw: 900, cor: AM }),
        des(ou, null, () => bola(e(8), 300, 15, VM, "#fff", 4)), texto("outlier", e(8) + 12, 254, ou, { fs: 31, fw: 900, cor: RS, a: "right" }),
        [10, 90].map((v, i) => des(ce + 0.3, null, (t) => { const X = mistura(e(i ? 60 : 40), e(v), p(t, ce + 0.3, 1, vaivem)); lin([[X, 130], [X, 408]], { cor: LR, esp: 6, traco: [14, 10] }); })), texto("cerca", e(90) + 62, 142, ce + 1, { fs: 32, fw: 900, cor: "#ffb58a" }),
        calculo(60, 480, 560, [[io, "IIQ = 60 − 40", "20"], [um, "1,5 × 20", "30"]], { de: qu, fs: 40, H: 86 }), calculo(660, 480, 560, [[ca, "40 − 30", "10"], [ca + 0.6, "60 + 30", "90"]], { de: io, fs: 40, H: 86 }),
      ]),
      grupo(as, cu - 0.1, [titulo("Para onde vai a cauda?", as, { y: 106 }), forma(0, di, "POSITIVA", LR, cauda, [[0.22, "moda", CL], [0.312, "mediana", LM], [0.4, "média", AM]], "média = a maior"), forma(1, es, "NEGATIVA", RX, (u) => cauda(1 - u), [[0.78, "moda", CL], [0.688, "mediana", LM], [0.6, "média", AM]], "média = a menor"), forma(2, si, "SIMÉTRICA", VD, normal(0.5, 0.16), [[0.5, "as três iguais", AM]], "média = mediana = moda")]),
      grupo(cu, null, [titulo("Curtose = o pico", cu, { y: 106 }), pico(0, le, "LEPTOCÚRTICA", "pontuda", VM, (u) => Math.exp(-Math.abs(u - 0.5) / 0.095)), pico(1, me, "MESOCÚRTICA", "igual à normal", VD, (u) => normal(0.5, 0.15)(u) * 0.62), pico(2, pl, "PLATICÚRTICA", "achatada", AZ, (u) => 0.4 * Math.exp(-(((u - 0.5) / 0.32) ** 4)))]),
    ];
  }),
  // 6. probabilidade: o básico
  cena(6, (f) => {
    const di = f("dividido por"), ze = f("e ela vai"), nc = f("a chance de não"), ou = f("a palavra ou"), ti = f("e tire"), qn = f("quarenta à noite"), tr = f("trinta com"), dd = f("e dez nos"), ct = f("quarenta mais"), ss = f("sessenta em"), ex = f("se não podem"), ne = f("nem um"), qf = f("quarenta", 3), pm = f("pelo menos um"), tm = f("três moedas"), nn = f("nenhuma cara"), po = f("pelo menos uma"), X = [470, 790];
    const moeda = (x, y, cara) => { bola(x, y, 27, cara ? AM : "#aeb7c9", "#fff", 3); if (cara) { bola(x - 9, y - 6, 3.5, COR.tinta); bola(x + 9, y - 6, 3.5, COR.tinta); lin([[x - 10, y + 8], [x, y + 13], [x + 10, y + 8]], { cor: COR.tinta, esp: 4 }); } else txt("1", x, y + 1, { fs: 32, fw: 900, cor: COR.tinta }); };
    return [
      grupo(0, ou - 0.1, [
        des(0.2, null, (t) => grade(130, 160, 5, 10, 92, (i) => (i < 4 && t > 0.8 ? AM : CZ), { gente: false, tam: 70 })(t)), formula([{ n: "o que eu quero", d: "tudo o que pode acontecer", em: di - 1.2 }, { s: "= 0,4", cor: AM, em: di + 1.2 }], 880, 205, 0.5, { fs: 42 }),
        des(ze, null, (t) => { const w = 1100 * p(t, ze, 0.8); ret(90, 400, w, 84, { cor: CZ, r: 12 }); ret(90, 400, w * 0.4, 84, { cor: AM, r: 12 }); }), texto("0", 90, 520, ze, { fs: 40, fw: 900 }), texto("1", 1190, 520, ze + 0.6, { fs: 40, fw: 900 }), texto("acontece: 0,4", 310, 443, ze + 0.5, { fs: 34, fw: 900, cor: COR.tinta }), texto("não acontece: 1 − 0,4 = 0,6", 860, 443, nc, { fs: 36, fw: 900 }), tag("não acontecer = 1 − acontecer", 640, 622, nc + 1, { fs: 40 }),
      ]),
      grupo(ou, pm - 0.1, [
        painel(40, 78, 760, 430, ou, { titulo: "100 ocorrências", cor: CZ, fs: 28 }), conjuntos(370, 346, 138, 168, ou + 0.3),
        texto("NOITE", 272, 170, qn, { fs: 30, fw: 900, cor: CL }), texto("ARMA", 470, 170, tr, { fs: 30, fw: 900, cor: "#ffb58a" }), texto("30", 240, 346, qn + 0.3, { fs: 54, fw: 900 }), texto("20", 500, 346, tr + 0.3, { fs: 54, fw: 900 }), texto("10", 370, 346, dd, { fs: 54, fw: 900, cor: AM, pisca: ti }),
        texto("fora", 700, 410, ne, { fs: 32, cor: COR.suave }), texto("40", 700, 462, qf, { fs: 58, fw: 900, cor: LM }),
        painel(820, 78, 420, 430, ou + 0.2, { titulo: "A ou B", cor: AZ, fs: 30 }), [["40  noite", qn], ["+ 30  arma", tr], ["− 10  os dois", dd]].map(([s, a], i) => texto(s, 860, 180 + i * 70, a, { fs: 42, fw: 900, a: "left", cor: i === 2 ? RS : undefined })), des(ct, null, () => lin([[860, 372], [1200, 372]], { cor: "#dbe3f7" })), texto("= 60", 860, 428, ss, { fs: 60, fw: 900, a: "left", cor: AM }),
        painel(40, 526, 590, 166, ex), conjuntos(180, 608, 50, 120, ex + 0.2), texto("excludentes:\né só somar", 430, 608, ex + 0.6, { fs: 36, fw: 900, w: 380 }), painel(650, 526, 590, 166, ne), texto("nem um, nem outro", 945, 570, ne + 0.2, { fs: 32, cor: COR.suave }), texto("100 − 60 = 40", 945, 634, qf, { fs: 48, fw: 900, cor: LM }),
      ]),
      grupo(pm, null, [
        titulo("Pelo menos um = 1 − nenhum", pm, { y: 106 }),
        Array.from({ length: 8 }, (_, i) => des(tm + i * 0.07, null, (t) => { const x = 60 + (i % 4) * 295, y = 180 + Math.floor(i / 4) * 130, nada = i === 7, cor = nada ? (t > nn ? VM : COR.linha) : t > po ? LM : COR.linha; ret(x, y, 275, 108, { cor: COR.painel, borda: cor, esp: 6, r: 16 }); [4, 2, 1].forEach((b, j) => moeda(x + 66 + j * 72, y + 54, !(i & b))); })),
        des(tm + 0.5, null, () => { moeda(470, 470, true); moeda(700, 470, false); }), texto("cara", 544, 471, tm + 0.5, { fs: 30 }), texto("coroa", 782, 471, tm + 0.5, { fs: 30 }),
        painel(60, 520, 560, 165, nn, { cor: VM }), texto("nenhuma cara", 200, 602, nn, { fs: 32, fw: 800, max: 240 }), formula([{ n: "1", d: "8" }], 490, 602, nn + 0.4, { fs: 58, cor: RS }),
        painel(660, 520, 560, 165, po, { cor: VD }), texto("pelo menos\numa", 790, 602, po, { fs: 32, fw: 800, w: 220 }), formula(["1 −", { n: "1", d: "8" }, "=", { n: "7", d: "8", cor: AM }], 1050, 602, po + 0.4, { fs: 54 }),
      ]),
    ];
  }),
  // 7. probabilidade condicional
  cena(7, (f) => {
    const nl = f("nessas palavras"), sn = f("sabendo que foi"), ar = f("com arma"), dq = f("dez em quarenta"), sr = f("sem reposição"), dc = f("dez coletes"), td = f("três décimos"), dn = f("vezes dois nonos"), uq = f("um quinze"), pt = f("na probabilidade"), e1 = f("a equipe um"), e2 = f("a equipe dois"), nt = f("no total"), by = f("bayes"), og = f("o galho dela"), cg = f("na contagem"), ch = f("chefe e"), du = f("uma dupla"), di = f("divida por");
    const cor = (i) => (i < 10 ? AM : i < 40 ? AZ : i < 60 ? LR : CZ), cx = (x, y, s, c, de, w = 190) => [painel(x, y, w, 92, de, { cor: c }), texto(s, x + w / 2, y + 47, de, { fs: 34, fw: 900, max: w - 20 })];
    return [
      grupo(0, sr - 0.1, [
        ["sabendo que", "dado que", "entre os que"].map((s, i) => tag(s, 260 + i * 380, 112, [0.1, f("dado que"), f("entre os")][i], { fs: 36 })),
        painel(60, 170, 590, 520, 0.4, { titulo: "100 ocorrências", cor: CZ, fs: 28 }), des(0.6, null, (t) => { const k = p(t, nl + 0.2, 0.9); for (let i = 0; i < 100; i++) com({ a: i < 40 ? 1 : 1 - 0.86 * k }, () => bola(112 + (i % 10) * 54, 264 + Math.floor(i / 10) * 43, 17, cor(i))); if (k > 0) com({ a: k }, () => ret(80, 238, 550, 180, { borda: AM, esp: 6, r: 16 })); }),
        painel(690, 170, 540, 150, sn), texto("o total agora é 40", 960, 246, sn + 0.8, { fs: 46, fw: 900, cor: CL }), painel(690, 340, 540, 130, ar), texto("com arma: 10", 960, 406, ar, { fs: 46, fw: 900, cor: AM }), painel(690, 490, 540, 200, dq), formula([{ n: "10", d: "40" }, { s: "= 25%", cor: AM, em: f("vinte e cinco") }], 960, 590, dq, { fs: 64 }),
      ]),
      grupo(sr, pt - 0.1, [
        titulo("Sem reposição, o total diminui", sr, { y: 106 }), texto("1ª retirada", 180, 236, dc, { fs: 34, fw: 800, cor: COR.suave }), texto("2ª retirada", 180, 396, dn - 0.3, { fs: 34, fw: 800, cor: COR.suave }),
        [[dc, 10, 3, 236], [dn - 0.3, 9, 2, 396]].map(([de, n, r, y]) => des(de, null, () => { for (let i = 0; i < n; i++) { const x = 330 + i * 64; ret(x, y - 36, 50, 72, { cor: i < r ? VM : AZ, r: 12 }); ret(x + 17, y - 38, 16, 22, { cor: COR.fundo, r: 6 }); } })), formula([{ n: "3", d: "10" }], 1110, 236, td, { fs: 58 }), formula([{ n: "2", d: "9" }], 1110, 396, dn, { fs: 58 }),
        texto("vermelho = vencido", 560, 312, dc + 0.4, { fs: 28, cor: RS }), painel(290, 500, 700, 186, td), formula([{ n: "3", d: "10" }, { s: "×", em: dn }, { n: "2", d: "9", em: dn }, { s: "=", em: uq }, { n: "1", d: "15", em: uq, cor: AM }], 640, 592, td, { fs: 66 }),
      ]),
      grupo(pt, cg - 0.1, [
        titulo("Multiplique no galho, some os galhos", pt, { y: 104, fs: 42 }), [[200, e1, "Equipe 1", "60%", "resolve 50%", "0,60 × 0,50 = 0,30", AZ], [390, e2, "Equipe 2", "40%", "resolve 75%", "0,40 × 0,75 = 0,30", LR]].map(([y, a, n, q, r, c, co]) => [flecha(60, 340, 138, y + 46, a, { cor: co, dur: 0.4 }), cx(150, y, `${n}: ${q}`, co, a, 290), flecha(450, y + 46, 508, y + 46, a + 1.2, { cor: co, dur: 0.3 }), cx(520, y, r, co, a + 1.4, 270), flecha(800, y + 46, 846, y + 46, a + 2.2, { cor: co, dur: 0.3 }), texto(c, 1050, y + 47, a + 2.4, { fs: 39, fw: 900, max: 380 })]),
        painel(60, 510, 540, 180, nt, { titulo: "TOTAL", cor: VD, fs: 27 }), texto("0,30 + 0,30 = 60%", 330, 628, nt + 0.3, { fs: 48, fw: 900, cor: AM }), painel(640, 510, 590, 180, by, { titulo: "BAYES: resolvida, foi a equipe 1?", cor: RX, fs: 27 }), formula([{ n: "0,30", d: "0,60" }, { s: "= 50%", cor: AM, em: f("metade", 2) }], 935, 628, og, { fs: 50 }),
      ]),
      grupo(cg, null, [
        titulo("A ordem importa?", cg, { y: 108 }),
        painel(50, 170, 570, 510, ch, { titulo: "SIM · arranjo", cor: AZ, fs: 33 }), des(ch + 0.2, null, () => { pessoa(230, 300, 100, CL); pessoa(440, 300, 100, CL); txt("chefe", 230, 372, { fs: 32, fw: 800 }); txt("subchefe", 440, 372, { fs: 32, fw: 800 }); }), texto("5 × 4 = 20", 335, 540, f("cinco vezes"), { fs: 66, fw: 900, cor: AM }),
        painel(660, 170, 570, 510, du, { titulo: "NÃO · combinação", cor: LR, fs: 33 }), des(du + 0.2, null, () => { ret(805, 246, 280, 150, { cor: "#3a2a20", borda: LR, esp: 5, r: 24 }); pessoa(890, 314, 100, "#ffb58a"); pessoa(1000, 314, 100, "#ffb58a"); }), texto("uma dupla", 945, 430, du, { fs: 32, fw: 800 }), formula([{ n: "5 × 4", d: "2" }, { s: "= 10", cor: AM, em: di + 0.6 }], 945, 544, di, { fs: 62 }),
      ]),
    ];
  }),
  // 8. independência
  cena(8, (f) => {
    const mu = f("os dois juntos"), ua = f("um alarme"), eo = f("e o outro em"), os = f("os dois tocam"), nn = f("nenhum toca"), dp = f("dois por cento"), pm = f("pelo menos um"), ts = f("e o teste"), ag = f("arma no geral"), an = f("à noite"), md = f("mudou então"), nc = f("não confunda"), ex = f("os excludentes"), id = f("os independentes podem"), x0 = 130, y0 = 190, W = 500, H = 420;
    return [
      grupo(0, ts - 0.1, [
        titulo("Independentes: multiplique", mu, { y: 104 }), texto("Um não mexe na chance do outro", 640, 360, 0.4, { ate: mu, fs: 52, fw: 900 }),
        des(ua - 0.2, null, (t) => { ret(x0, y0, W, H, { cor: CZ, r: 0 }); const a = p(t, ua + 0.3, 0.7), b = p(t, eo + 0.2, 0.7); ret(x0, y0, W * 0.9 * a, H, { cor: `${AZ}aa`, r: 0 }); ret(x0, y0, W, H * 0.8 * b, { cor: `${LR}88`, r: 0 }); if (t > os) { const q = p(t, os, 0.5); com({ a: q }, () => { ret(x0, y0, W * 0.9, H * 0.8, { cor: "#8a7a1a", borda: AM, esp: 6, r: 0 }); txt("os dois: 72%", x0 + W * 0.45, y0 + H * 0.4, { fs: 46, fw: 900, cor: AM }); }); } if (t > nn) com({ a: p(t, nn, 0.4) }, () => ret(x0 + W * 0.9, y0 + H * 0.8, W * 0.1, H * 0.2, { cor: VM, borda: "#fff", esp: 4, r: 0 })); }),
        texto("A toca: 90%", x0 + 225, 646, ua + 0.3, { fs: 34, fw: 900, cor: CL }), des(eo + 0.2, null, () => com({ x: 92, y: y0 + 168, r: -Math.PI / 2 }, () => txt("B toca: 80%", 0, 0, { fs: 34, fw: 900, cor: "#ffb58a" }))),
        painel(710, 176, 520, 140, os), texto("0,9 × 0,8 = 72%", 970, 247, os + 0.3, { fs: 46, fw: 900, cor: AM }), painel(710, 336, 520, 160, nn, { cor: VM }), texto("nenhum toca", 970, 374, nn, { fs: 30, cor: COR.suave }), texto("0,1 × 0,2 = 2%", 970, 442, dp - 0.6, { fs: 46, fw: 900, cor: RS }), painel(710, 516, 520, 160, pm, { cor: VD }), texto("pelo menos um", 970, 554, pm, { fs: 30, cor: COR.suave }), texto("1 − 0,02 = 98%", 970, 622, pm + 0.5, { fs: 46, fw: 900, cor: LM }),
      ]),
      grupo(ts, nc - 0.1, [
        titulo("A informação mudou a chance?", ts, { y: 108 }), [[ag, 30, 180, "arma, no geral", AZ], [an, 25, 340, "arma, sabendo que foi à noite", RX]].map(([a, v, y, s, c]) => [texto(s, 80, y, a, { fs: 36, fw: 800, a: "left" }), des(a + 0.2, null, (t) => { ret(80, y + 30, 1120, 76, { cor: COR.painel, r: 12 }); ret(80, y + 30, 28 * v * p(t, a + 0.2, 0.8), 76, { cor: c, r: 12 }); }), texto(`${v}%`, 80 + 28 * v + 80, y + 69, a + 0.8, { fs: 50, fw: 900, cor: AM })]),
        tag("mudou: são dependentes", 640, 548, md, { fs: 50 }), texto("se fosse igual, seriam independentes", 640, 640, md + 1, { fs: 36, cor: COR.suave }),
      ]),
      grupo(nc, null, [
        titulo("Não confunda", nc, { y: 108 }), painel(50, 170, 570, 510, ex, { titulo: "EXCLUDENTES", cor: VM, fs: 34 }), conjuntos(335, 380, 110, 260, ex + 0.2), texto("nunca acontecem juntos", 335, 600, ex + 0.5, { fs: 40, fw: 900, cor: RS }),
        painel(660, 170, 570, 510, id, { titulo: "INDEPENDENTES", cor: VD, fs: 34 }), conjuntos(945, 380, 120, 140, id + 0.2), texto("podem acontecer juntos", 945, 600, id + 0.5, { fs: 40, fw: 900, cor: LM }),
      ]),
    ];
  }),
  // 9. técnicas de amostragem
  cena(9, (f) => {
    const pb = f("é probabilística"), nt = f("não teve"), cv = f("conveniência"), aa = f("aleatória simples"), si = f("sistemática"), ms = f("a população dividida"), mc = f("mil por"), es = f("estratificada"), co = f("conglomerados"), ee = f("o estrato é"), cc = f("o conglomerado é"), ge = f("a estratificada ganha"), gc = f("o conglomerado ganha"), sorte = [4, 11, 17, 22, 30], C3 = [AZ, LR, RX];
    const q = (i, de, nome, s, cor) => { const x = 40 + (i % 2) * 610, y = 78 + Math.floor(i / 2) * 312; return [painel(x, y, 590, 296, de, { titulo: nome, cor, fs: 29 }), texto(s, x + 295, y + 262, de + 0.6, { fs: 30, fw: 800, max: 560 })]; };
    const blocos = (x, y, n, w, por, cor, de) => Array.from({ length: n }, (_, b) => des(de, null, (t) => { const X = x + b * (w + 12); ret(X, y, w, 148, { cor: COR.fundo, borda: COR.linha, esp: 3, r: 12 }); for (let i = 0; i < por; i++) pessoa(X + w / 2 + ((i % 3) - 1) * (w / 3.4), y + 30 + Math.floor(i / 3) * 46, 38, cor(b, i, t)); }));
    return [
      grupo(0, aa - 0.1, [titulo("Teve sorteio?", 0.1, { y: 108 }), duelo({ de: pb - 0.6, nome: "SIM", cor: VD, linhas: [[pb, "probabilística", LM], [f("dá para medir"), "dá para medir o erro"]] }, { de: nt, nome: "NÃO", cor: VM, linhas: [[nt + 0.5, "não probabilística", RS], [f("não dá"), "não dá para medir o erro"], [cv, "conveniência"], [f("cotas"), "cotas"], [f("voluntários"), "voluntários"]] }, { y: 180, h: 490, fs: 42 }), des(pb, null, (t) => grade(215, 470, 6, 18, 48, (i) => ([1, 8, 16].includes(i) && t > pb + 0.5 ? AM : CZ))(t))]),
      grupo(aa, ee - 0.1, [
        q(0, aa, "ALEATÓRIA SIMPLES", "sorteio entre todos, mesma chance", AZ), des(aa + 0.2, null, (t) => grade(85, 162, 11, 33, 50, (i) => (sorte.includes(i) && t > aa + 0.8 + sorte.indexOf(i) * 0.3 ? AM : CZ))(t)),
        q(1, si, "SISTEMÁTICA", "um a cada tantos", VD), des(si + 0.2, null, (t) => grade(695, 162, 11, 22, 50, (i) => (i % 5 === 2 && t > si + 0.6 + i * 0.08 ? AM : CZ))(t)), texto("1.000 ÷ 50 = de 20 em 20", 945, 284, Math.min(mc, ms + 3), { fs: 34, fw: 900, cor: AM }),
        q(2, es, "ESTRATIFICADA", "todos os grupos, um pouco de cada", LR), blocos(62, 450, 3, 174, 9, (b, i, t) => ([1, 5, 6].includes((i + b) % 9) && t > f("todos os grupos") + 0.4 ? AM : C3[b]), es + 0.2),
        q(3, co, "CONGLOMERADOS", "alguns grupos, quem está dentro", RX), blocos(672, 450, 4, 128, 9, (b, i, t) => (t > f("você sorteia alguns") + 0.3 && (b === 1 || b === 3) ? AM : CZ), co + 0.2),
      ]),
      grupo(ee, null, [
        painel(50, 90, 570, 590, ee, { titulo: "ESTRATO", cor: LR, fs: 34 }), des(ee + 0.2, null, grade(170, 220, 5, 15, 82, () => "#ffb58a")), texto("parecido por dentro", 335, 500, ee + 0.5, { fs: 40, fw: 900 }), tag("ganha em precisão", 335, 600, ge, { fs: 40 }),
        painel(660, 90, 570, 590, cc, { titulo: "CONGLOMERADO", cor: RX, fs: 34 }), des(cc + 0.2, null, grade(780, 220, 5, 15, 82, (i) => [CL, "#ffb58a", LM, AM, "#cfa9f5"][(i * 3 + Math.floor(i / 5)) % 5])), texto("misturado por dentro", 945, 500, cc + 0.5, { fs: 40, fw: 900 }), tag("ganha em custo", 945, 600, gc, { fs: 40 }),
      ]),
    ];
  }),
  // 10. quantos sortear em cada estrato
  cena(10, (f) => {
    const ca = f("capital com"), ag = f("agreste com"), se = f("sertão com"), un = f("uniforme"), pr = f("proporcional"), ne = f("neyman"), ds = f("os desvios"), ps = f("os produtos"), rs = f("dezoito dezoito e vinte"), os = f("o sertão é"), mg = f("e para a média"), R3 = [["CAPITAL", 500, AZ, ca], ["AGRESTE", 300, LR, ag], ["SERTÃO", 200, RX, se]], X = [500, 790, 1080];
    const linha = (y, h, de, nome, s, v, dv, cor) => [painel(40, y, 1200, h, de), texto(nome, 186, y + 34, de, { fs: 32, fw: 900, cor, max: 270 }), texto(s, 186, y + 74, de + 0.3, { fs: 26, cor: COR.suave, max: 270 }), v.map((k, i) => texto(k, X[i], y + h / 2, dv + i * 0.5, { fs: 50, fw: 900, cor: AM }))];
    return [
      grupo(0, mg - 0.1, [
        R3.map(([n, N, cor, a], i) => [painel(X[i] - 135, 74, 270, 176, a, { titulo: `${n} · ${N}`, cor, fs: 29 }), des(a + 0.2, null, () => { const k = N / 100; for (let j = 0; j < k; j++) pessoa(X[i] + (j - (k - 1) / 2) * 48, 192, 50, cor); })]), texto("60 pessoas\npara dividir", 186, 162, 0.2, { fs: 38, fw: 900, w: 290, cor: AM }),
        linha(264, 106, un, "UNIFORME", "igual para todos", ["20", "20", "20"], f("vinte para"), LM), linha(382, 106, pr, "PROPORCIONAL", "a mesma porcentagem", ["30", "18", "12"], f("trinta dezoito"), LM),
        painel(40, 500, 1200, 194, ne, { brilho: os }), texto("NEYMAN", 186, 546, ne, { fs: 34, fw: 900, cor: LM }), texto("tamanho × desvio", 186, 592, f("tamanho vezes"), { fs: 27, cor: COR.suave }), texto("quem varia mais\nrecebe mais", 186, 648, f("quem varia"), { fs: 26, fw: 800, w: 280 }),
        [[500, 6, "3.000"], [300, 10, "3.000"], [200, 20, "4.000"]].map(([N, s, v], i) => [texto(`${N} × ${s}`, X[i], 532, ds + 0.7 + i * 0.45, { fs: 32, fw: 800 }), texto(v, X[i], 580, ps + 0.5 + i * 0.6, { fs: 36, fw: 900, cor: CL }), texto(["18", "18", "24"][i], X[i], 648, rs + i * 0.5, { fs: 54, fw: 900, cor: AM, pisca: i === 2 ? os : undefined })]),
      ]),
      grupo(mg, null, [titulo("Média geral: cada região pesa pelo tamanho", mg, { y: 108, fs: 42 }), calculo(120, 170, 1040, [[mg + 0.5, "Capital: 500 × 8", "4.000"], [mg + 1, "Agreste: 300 × 5", "1.500"], [mg + 1.5, "Sertão: 200 × 3", "600"], [mg + 2.2, "soma ÷ 1.000", "6,1", { total: true }]], { fs: 46, H: 112 })]),
    ];
  }),
  // 11. erro padrão e tamanho da amostra
  cena(11, (f) => {
    const ep = f("o erro padrão mede"), fo = f("erro padrão é"), ex = f("desvio de doze"), rz = f("a raiz é"), dz = f("doze por"), hf = f("quer o erro"), qv = f("a amostra tem"), ac = f("para achar"), tc = f("trinta por"), aq = f("ao quadrado trinta"), pp = f("em pesquisa"), at = f("o atalho é"), ec = f("erro de cinco"), pq = f("e se a população"), pv = f("população vezes"), mi = f("mil e duzentos"), dt = f("dá trezentos"), qb = f("deu número"), ar = f("arredonde");
    return [
      grupo(0, ac - 0.1, [
        painel(40, 78, 590, 258, 0.1, { titulo: "DESVIO PADRÃO: os dados", cor: AZ, fs: 30 }), chao(70, 310, 530, 0.2), curva(normal(0.5, 0.17), 70, 308, 530, 150, 0.3, { cor: AZ }),
        painel(650, 78, 590, 258, ep, { titulo: "ERRO PADRÃO: as médias", cor: LR, fs: 30 }), chao(680, 310, 530, ep), curva(normal(0.5, 0.17 / 6), 680, 308, 530, 150, ep + 0.2, { cor: LR }),
        painel(40, 354, 1200, 164, fo), formula(["EP =", { n: "σ", d: "√n" }, { s: "=", em: ex }, { n: "12", d: "√36", em: ex }, { s: "=", em: rz }, { n: "12", d: "6", em: rz }, { s: "= 2", em: dz + 0.5, cor: AM }], 640, 434, fo, { fs: 56 }),
        painel(40, 536, 590, 156, hf, { cor: VD }), texto("erro pela metade: de 2 para 1", 335, 614, hf + 0.3, { fs: 38, fw: 900, cor: LM }), painel(650, 536, 590, 156, qv, { cor: VM }), texto("amostra × 4: de 36 para 144", 945, 614, qv + 0.5, { fs: 38, fw: 900, cor: RS }),
      ]),
      grupo(ac, pq - 0.1, [
        painel(40, 78, 1200, 250, ac, { titulo: "AMOSTRA A PARTIR DO ERRO PADRÃO", cor: AZ, fs: 30 }), formula(["n = (", { n: "σ", d: "EP" }, { s: ")²", em: f("e eleve") }, { s: "= (", em: tc }, { n: "30", d: "5", em: tc }, { s: ")²", em: tc }, { s: "= 6²", em: f("seis", 2) }, { s: "= 36", em: aq, cor: AM }], 640, 232, ac, { fs: 56 }),
        painel(40, 348, 590, 342, pp, { titulo: "PROPORÇÃO · 95% · atalho", cor: VD, fs: 30 }), formula([{ n: "1", d: "E²" }, { s: "=", em: ec }, { n: "1", d: "0,05²", em: ec }, { s: "= 400", em: f("quatrocentas"), cor: AM }], 335, 545, at, { fs: 58 }),
        painel(650, 348, 590, 342, at + 0.5, { titulo: "do erro para a amostra", cor: CZ, fs: 30 }), [["10%", "100"], ["5%", "400"], ["4%", "625"], ["1%", "10.000"]].map(([a, b], i) => [texto(a, 800, 442 + i * 64, at + 0.8 + i * 0.3, { fs: 40, fw: 900, cor: i === 1 ? AM : undefined, pisca: i === 1 ? ec : undefined }), flecha(870, 442 + i * 64, 940, 442 + i * 64, at + 0.9 + i * 0.3, { dur: 0.25, esp: 5, cor: COR.suave }), texto(b, 1060, 442 + i * 64, at + 1 + i * 0.3, { fs: 40, fw: 900, cor: i === 1 ? AM : undefined })]),
      ]),
      grupo(pq, null, [
        titulo("População pequena: corrija", pq, { y: 108 }), formula([{ n: "população × amostra", d: "população + amostra" }], 640, 240, pv, { fs: 50 }), formula([{ n: "1.200 × 400", d: "1.200 + 400" }, { s: "= 300", cor: AM, em: dt }], 640, 410, mi, { fs: 58 }),
        painel(140, 516, 1000, 168, qb, { cor: AM }), texto("384,16", 340, 600, qb + 0.3, { fs: 60, fw: 900 }), flecha(480, 600, 570, 600, ar, { dur: 0.4 }), texto("385", 680, 600, ar + 0.3, { fs: 70, fw: 900, cor: AM }), texto("sempre para cima", 940, 600, ar + 0.6, { fs: 38, fw: 800, max: 360 }),
      ]),
    ];
  }),
  // antes de marcar
  cena(12, (f) => {
    const a = f("os dados estão"), b = f("é população"), c = f("qual é o total"), d = f("e o erro"), z = f("pronto");
    return [
      titulo("Antes de marcar", 0.1, { ate: z - 0.1, y: 116, fs: 54 }),
      lista(110, 190, 1060, [[a, "Os dados estão em ordem?", { sub: "sem ordem, não há mediana nem quartil", cor: AZ }], [b, "É população ou é amostra?", { sub: "população divide por N; amostra, por n − 1", cor: LR }], [c, "Qual é o total, depois do “sabendo que”?", { sub: "o universo encolheu", cor: RX }], [d, "O erro está em decimal?", { sub: "5% = 0,05", cor: VD }]], { H: 122, fs: 42, ate: z - 0.1 }),
      des(z, null, () => { bola(640, 290, 120, "#fff", AM, 8); icone("grafico", 640, 290, 150); }), texto("Agora é com você", 640, 520, z + 0.2, { fs: 76, fw: 900, cor: AM }),
    ];
  }),
];
