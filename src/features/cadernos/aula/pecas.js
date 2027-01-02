// Peças prontas das aulas do caderno, por cima do motor.js. Cada peça devolve uma pintura (t) => desenho, que já sabe a hora de
// entrar, de sair e de chamar a atenção; uma cena é só a lista delas: cena(trecho, (f, ini, fim) => [texto(…, f("o que a voz diz")), …]).
// Dinheiro em milhares (25 = 25.000), como no motor.
import { bloco, bola, caixinha, cartao, certo, com, COR, ctx, dc, entre, etiqueta, folha, GR, icone, larg, lim, lin, mil, mistura, mola, p, pulso, ret, seta, tanque, txt, vaivem, xis } from "./motor.js";

/* ---------- tempo ---------- */
/** Entra em `de` e, se houver `ate`, sai nele. */
export const vis = (t, de, ate, d = 0.4) => p(t, de, d) * (ate == null ? 1 : 1 - p(t, ate - 0.3, 0.3));
/** Valor que muda ao longo do tempo: [[segundo, quanto soma], …]. */
export const soma = (t, mov, dur = 0.7) => mov.reduce((s, [ini, v]) => s + v * p(t, ini, dur, vaivem), 0);
const bate = (t, l) => (l == null ? 0 : [l].flat().reduce((s, i) => Math.max(s, pulso(t, i, 0.9)), 0));
const pinte = (l) => [l].flat(Infinity).filter(Boolean);

export const cena = (trechos, lista) => ({
  trechos: [].concat(trechos),
  monta(f, ini, fim) { const it = pinte(lista(f, ini, fim)); return (t) => it.forEach((i) => i(t)); },
});
/** Várias peças que entram e saem juntas. */
export const grupo = (de, ate, itens, { x = 0, y = 0, s = 1 } = {}) => { const it = pinte(itens); return (t) => { const a = vis(t, de, ate); if (a > 0.003) com({ a, x, y, s }, () => it.forEach((i) => i(t))); }; };

/* ---------- peças soltas ---------- */
export const texto = (s, x, y, de, { ate, pisca, sobe = 14, ...o } = {}) => (t) => { const k = vis(t, de, ate); if (k > 0) com({ x, y: y + (1 - p(t, de, 0.4)) * sobe, a: k, s: 1 + 0.13 * bate(t, pisca) }, () => txt(s, 0, 0, o)); };
/** Título da cena, no alto. */
export const titulo = (s, de, { ate, y = 112, cor = COR.amarelo, fs = 44, ...o } = {}) => texto(s, 640, y, de, { ate, fs, fw: 900, cor, max: 1220, ...o });
export const tag = (s, x, y, de, { ate, pisca, ...o } = {}) => (t) => { const k = vis(t, de, ate); if (k > 0) com({ x, y, a: k, s: mistura(0.7, 1, mola(lim((t - de) / 0.45))) * (1 + 0.12 * bate(t, pisca)) }, () => etiqueta(s, 0, 0, o)); };
/** Ícone num disco branco, com nome embaixo. */
export const figura = (ic, x, y, tam, de, { ate, nome, sub, fs = 28, cor = COR.suave, disco = true, pisca, apaga, max, corNome } = {}) => (t) => {
  const k = vis(t, de, ate) * (apaga == null ? 1 : mistura(1, 0.3, p(t, apaga)));
  if (k <= 0) return;
  com({ x, y, a: k, s: mistura(0.6, 1, mola(lim((t - de) / 0.5))) * (1 + 0.13 * bate(t, pisca)) }, () => {
    if (disco) bola(0, 0, tam * 0.78, "#fff", cor, 5);
    icone(ic, 0, 0, tam * (disco ? 1.02 : 1.3));
    if (nome) txt(nome, 0, tam * 0.78 + fs, { fs, fw: 800, max, cor: corNome });
    if (sub) txt(sub, 0, tam * 0.78 + fs * 2.2, { fs: Math.max(23, fs * 0.84), fw: 600, cor: COR.suave, max });
  });
};
export const flecha = (x1, y1, x2, y2, de, { ate, dur = 0.6, ...o } = {}) => (t) => { const a = vis(t, de, ate, 0.15); if (a > 0) com({ a }, () => seta(x1, y1, x2, y2, { ...o, k: p(t, de, dur, vaivem) })); };
export const cruz = (x, y, r, de, { ate, cor, esp } = {}) => (t) => { const a = vis(t, de, ate, 0.1); if (a > 0) com({ a }, () => xis(x, y, r, p(t, de, 0.45), cor, esp)); };
export const visto = (x, y, r, de, { ate, cor, esp } = {}) => (t) => { const a = vis(t, de, ate, 0.1); if (a > 0) com({ a }, () => certo(x, y, r, p(t, de, 0.45), cor, esp)); };
/** Moldura, com ou sem título colorido em cima. */
export const painel = (x, y, w, h, de, { ate, titulo: s, sub, cor = COR.linha, fs = 27, brilho, corTxt = "#fff" } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k, y: (1 - p(t, de, 0.45)) * 22 }, () => {
    const b = bate(t, brilho);
    cartao(x, y, w, h, { borda: cor, esp: 4, r: 16 });
    if (b) ret(x - 6, y - 6, w + 12, h + 12, { borda: `rgba(255,212,59,${b})`, esp: 7, r: 20 });
    if (!s) return;
    ret(x, y, w, 52, { cor, r: 16 });
    ret(x, y + 30, w, 22, { cor, r: 0 });
    txt(s, sub ? x + 18 : x + w / 2, y + 27, { fs, fw: 900, a: sub ? "left" : "center", max: w - 30, cor: corTxt });
    if (sub) txt(sub, x + w - 16, y + 27, { fs: fs * 0.9, fw: 600, a: "right", cor: corTxt });
  });
};
/** Ícone que viaja de um ponto a outro, com rastro e valor. */
export const voa = (ic, valor, de, para, ini, { dur = 1.1, cor = COR.amarelo, alto = 60, tam = 58 } = {}) => (t) => {
  const k = p(t, ini, dur, vaivem), some = 1 - p(t, ini + dur - 0.05, 0.4);
  if (t < ini || some <= 0) return;
  const P = (u) => [mistura(de[0], para[0], u), mistura(de[1], para[1], u) - Math.sin(u * Math.PI) * alto], [x, y] = P(k);
  com({ a: some }, () => {
    lin(Array.from({ length: 25 }, (_, i) => P((i / 24) * k)), { cor, esp: 7, traco: [2, 15] });
    com({ x, y, s: mistura(0.6, 1, p(t, ini, 0.3)) * mistura(0.45, 1, some) * (1 + 0.1 * Math.sin(k * Math.PI)) }, () => {
      bola(0, 0, tam * 0.7, "#fff", cor, 6);
      icone(ic, 0, 0, tam);
      if (valor != null) etiqueta(typeof valor === "number" ? mil(valor) : valor, 0, tam * 0.97, { cor, fs: 25, h: 36, pad: 12 });
    });
  });
};

/* ---------- contas que mudam de valor ---------- */
/** Caixinha com valor vivo. mov = [[segundo, quanto soma]]; mostra ▲ e ▼ quando mexe. */
export const conta = (x, y, g, nome, { w = 250, h = 108, ic, v = 0, mov = [], de = 0, ate, red, fs = 25, brilho, semValor, fmt = mil, sinais = true } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  const n = v + soma(t, mov), hl = Math.max(bate(t, brilho), ...mov.map(([a]) => entre(t, a, a + 2.4, 0.3)), 0);
  com({ a: k, y: (1 - p(t, de, 0.4)) * 16 }, () => {
    caixinha(x, y, w, h, g, nome, semValor ? null : `${red && Math.round(n * 1000) ? "− " : ""}${fmt(Math.round(n * 1000) / 1000)}`, { ic, hl, fs, red });
    if (sinais) for (const [a, d] of mov) { const q = entre(t, a + 0.15, a + 2.4, 0.3); if (q) com({ a: q, y: (1 - q) * (d > 0 ? 12 : -12) }, () => etiqueta(`${d > 0 ? "▲ +" : "▼ −"}${fmt(Math.abs(d))}`, x + w - 4, y - 5, { a: "right", fs: 24, h: 36, pad: 10, cor: d > 0 ? COR.verde : COR.vermelho, txtCor: "#fff" })); }
  });
};
const credora = (k) => ["P", "PL", "R"].includes(k.g) !== !!k.red;
/**
 * O dinheiro anda entre as contas: contas = { id: { g, nome, ic, x, y, v, red, de } }, passos = [{ t, de, para, v, ic, dur, ate }].
 * `de` é a creditada (de onde veio), `para` é a debitada (para onde foi); se a conta sobe ou desce, a natureza dela decide.
 */
export function fluxo(contas, passos, { W = 250, H = 108, letras = true, entra = 0, ate, fs } = {}) {
  const mov = Object.fromEntries(Object.keys(contas).map((id) => [id, []]));
  const tam = (k) => [k.w ?? W, k.h ?? H], meio = (id) => { const k = contas[id], [w, h] = tam(k); return [k.x + (k.ic ? h * 0.42 : w / 2), k.y + h / 2]; };
  for (const s of passos) {
    s.dur ??= 1.1;
    s.chega = s.t + s.dur - 0.15;
    if (s.de) mov[s.de].push([s.t, (credora(contas[s.de]) ? 1 : -1) * s.v]);
    if (s.para) mov[s.para].push([s.chega, (credora(contas[s.para]) ? -1 : 1) * s.v]);
  }
  return [
    Object.entries(contas).map(([id, k]) => conta(k.x, k.y, k.g, k.nome, { fs, ...k, w: tam(k)[0], h: tam(k)[1], de: k.de ?? entra, ate: k.ate ?? ate, mov: [...mov[id], ...(k.mov ?? [])] })),
    letras && passos.flatMap((s) => [["D", s.para, s.chega], ["C", s.de, s.t]].filter(([, id]) => id).map(([q, id, a]) => (t) => { const k = entre(t, a, s.ate ?? a + 5, 0.25); if (k) com({ a: k, x: contas[id].x - 2, y: contas[id].y + tam(contas[id])[1] / 2 }, () => dc(q, 0, 0, 21)); })),
    passos.filter((s) => s.de && s.para).map((s) => voa(s.ic ?? contas[s.de].ic ?? "din", s.rot ?? s.v, meio(s.de), meio(s.para), s.t, { dur: s.dur, cor: s.cor, alto: s.alto })),
  ];
}
/** O medidor do patrimônio líquido: sobe, desce ou fica parado. parado = segundos em que a voz mostra que ele não mexeu. */
export const medidor = (x, y, w, h, { v = 0, mov = [], max, parado = [], de = 0, ate, nome = "PATRIMÔNIO LÍQUIDO", cor = GR.PL.cor } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    const n = v + soma(t, mov), mexe = mov.reduce((s, [a]) => Math.max(s, entre(t, a, a + 1.5, 0.4)), 0);
    txt(nome, x + w / 2, y - 24, { fs: 25, fw: 900, max: w + 60 });
    tanque(x, y, w, h, n, max, cor, { t, mexe, rotulo: mil(Math.round(n * 1000) / 1000) });
    for (const [a, d] of mov) { const q = entre(t, a, a + 2.8, 0.3); if (q) com({ a: q }, () => { const s = d > 0 ? -1 : 1; seta(x + w + 34, y + h / 2 - s * 60, x + w + 34, y + h / 2 + s * 60, { cor: d > 0 ? COR.verde : COR.vermelho, esp: 15, k: p(t, a, 0.5) }); etiqueta(`${d > 0 ? "+" : "−"}${mil(Math.abs(d))}`, x + w / 2, y + 34, { cor: d > 0 ? COR.verde : COR.vermelho, txtCor: "#fff", fs: 28 }); }); }
    for (const a of parado) { const q = entre(t, a, a + 2.8, 0.3); if (q) com({ a: q, x: x + w / 2, y: y + 34, s: mistura(0.7, 1, p(t, a, 0.3)) }, () => etiqueta("parado", 0, 0, { cor: "#fff", fs: 28 })); }
  });
};
/** Coluna de blocos empilhados, de baixo para cima; a altura é o valor, que pode mudar. itens = [{ g, nome, mov: [[t, v]], rot }]. */
export const coluna = (x, base, w, px, itens, { de = 0, ate, fs = 28, hl } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    let y = base;
    for (const i of itens) {
      const n = soma(t, i.mov), h = n * px;
      if (h < 2) continue;
      y -= h + 4;
      bloco(x - w / 2, y, w, h, i.g, h > 28 ? i.nome : "", h > 28 ? (i.rot === undefined ? mil(Math.round(n * 1000) / 1000) : i.rot) : undefined, { fs, hl: Math.max(bate(t, hl), bate(t, i.hl)) });
    }
  });
};

/* ---------- papéis ---------- */
/** O lançamento no papel. linhas = [[ "D"|"C", conta, valor, segundo ]]. */
export const lancamento = (x, y, w, linhas, { de = linhas[0][3], ate, titulo: s, fs = 29 } = {}) => (t) => {
  const k = vis(t, de, ate), H = 56, topo = s ? 52 : 14;
  if (k <= 0) return;
  com({ a: k, y: (1 - p(t, de, 0.4)) * 20 }, () => {
    folha(x, y, w, topo + linhas.length * H + 10);
    if (s) txt(s, x + 20, y + 29, { fs: 25, fw: 700, cor: COR.cinza, a: "left", max: w - 40 });
    linhas.forEach(([q, nome, v, ini], i) => {
      const a = p(t, ini, 0.35), yy = y + topo + H / 2 + i * H, dx = q === "C" ? 34 : 0, val = typeof v === "number" ? mil(v) : v;
      com({ a, x: (1 - a) * -20 }, () => {
        ret(x + 10, yy - H / 2 + 3, w - 20, H - 6, { cor: `rgba(255,212,59,${0.55 * entre(t, ini, ini + 1.6, 0.3)})`, r: 8 });
        com({ x: x + 40 + dx, y: yy }, () => dc(q, 0, 0, 18));
        txt(nome, x + 70 + dx, yy, { fs, fw: 800, a: "left", cor: COR.tinta, max: w - 110 - dx - (val ? larg(val, fs, 900) : 0) });
        if (val) txt(val, x + w - 20, yy, { fs, fw: 900, a: "right", cor: COR.tinta });
      });
    });
  });
};
/** A conta armada, linha a linha. linhas = [[segundo, texto, valor, { cor, total }]]. */
export const calculo = (x, y, w, linhas, { de, ate, fs = 33, H = 60, titulo: s } = {}) => (t) => {
  const ini = de ?? linhas[0][0], k = vis(t, ini, ate), topo = s ? 58 : 14;
  if (k <= 0) return;
  com({ a: k }, () => {
    cartao(x, y, w, topo + linhas.length * H + 12, { r: 16 });
    if (s) txt(s, x + w / 2, y + 34, { fs: 27, cor: COR.suave, max: w - 30 });
    linhas.forEach(([a0, nome, v, o = {}], i) => {
      const a = p(t, a0, 0.4), yy = y + topo + H / 2 + i * H, val = typeof v === "number" ? mil(v) : v, cor = o.cor ?? (o.total ? COR.amarelo : COR.texto), q = fs * (o.total ? 1.1 : 1);
      com({ a, x: (1 - a) * -24 }, () => {
        if (o.total) lin([[x + 20, yy - H / 2], [x + w - 20, yy - H / 2]], { cor: "#dbe3f7", esp: 3 });
        txt(nome, x + 24, yy + 1, { fs: q, fw: o.total ? 900 : 700, a: "left", cor, max: w - 64 - (val ? larg(val, q, 900) : 0) });
        if (val) txt(val, x + w - 24, yy + 1, { fs: q, fw: 900, a: "right", cor });
      });
    });
  });
};
/** Lista que vai aparecendo; a linha que a voz está dizendo fica acesa. itens = [[segundo, texto, { ic, cor, ok, sub }]]. */
export const lista = (x, y, w, itens, { H = 84, fs = 34, ate, foco = true } = {}) => itens.map(([ini, s, o = {}], i) => (t) => {
  const k = vis(t, ini, ate);
  if (k <= 0) return;
  const prox = itens[i + 1]?.[0] ?? 1e9, a = foco && t > prox + 0.3 ? mistura(1, 0.62, p(t, prox + 0.3)) : 1, yy = y + i * H, cor = o.cor ?? COR.amarelo;
  com({ a: k * a, x: (1 - p(t, ini, 0.4)) * -30 }, () => {
    cartao(x, yy, w, H - 14, { r: 14, borda: t < prox ? cor : COR.linha });
    ret(x, yy, 12, H - 14, { cor, r: 6 });
    let px = x + 32;
    if (o.ic) { icone(o.ic, px + 24, yy + (H - 14) / 2, H * 0.6); px += 66; }
    const fim = x + w - 20 - (o.ok == null ? 0 : 56);
    txt(s, px, yy + (H - 14) / 2 + 1 - (o.sub ? fs * 0.45 : 0), { fs, fw: 800, a: "left", max: fim - px });
    if (o.sub) txt(o.sub, px, yy + (H - 14) / 2 + fs * 0.62, { fs: Math.max(23, fs * 0.74), fw: 600, a: "left", cor: COR.suave, max: fim - px });
    if (o.ok === true) certo(x + w - 44, yy + (H - 14) / 2, 17, p(t, o.em ?? ini + 0.3, 0.4), undefined, 9);
    if (o.ok === false) xis(x + w - 44, yy + (H - 14) / 2, 15, p(t, o.em ?? ini + 0.3, 0.4), undefined, 9);
  });
});
/** Fim da aula: as frases que ficam. */
export const levar = (de, linhas, { H = linhas.length > 4 ? 94 : 112, fs = 36 } = {}) => [
  (t) => { const k = p(t, de, 0.5); com({ a: k, x: 640, y: 128, s: mistura(0.8, 1, mola(lim((t - de) / 0.5))) }, () => etiqueta("PARA LEVAR", 0, 0, { fs: 44, pad: 30 })); },
  lista(110, 196 + Math.max(0, (4 - linhas.length) * 30), 1060, linhas, { H, fs, foco: false }),
];

/* ---------- ideias que se repetem ---------- */
/** Dois lados, um contra o outro. lado = { nome, cor, ic, de, linhas: [[segundo, texto, cor]] }. */
export const duelo = (a, b, { y = 176, h = 480, w = 570, ate, fs = 33, vs } = {}) => [[a, 50], [b, 1230 - w]].map(([k, x]) => { const curto = h < 360, topo = y + (k.ic ? (curto ? 200 : 250) : 110), passo = Math.min(fs * 1.95, (y + h - fs - topo) / Math.max(1, k.linhas.length - 1)); return [
  painel(x, y, w, h, k.de, { ate, titulo: k.nome, cor: k.cor, fs: 32, brilho: k.brilho, corTxt: k.corTxt }),
  k.ic && figura(k.ic, x + w / 2, y + (curto ? 112 : 136), curto ? 66 : 88, k.de + 0.15, { ate, cor: k.cor }),
  k.linhas.map(([ini, s, cor], i) => texto(s, x + w / 2, topo + i * passo, ini, { ate, fs, fw: 800, cor, max: w - 40 })),
]; }).concat(vs != null ? [tag(vs, 640, y + h / 2, b.de, { ate, fs: 30 })] : []);
/**
 * Gavetas: cada item aparece na mesa e voa para a sua. gav = [{ nome, cor, sub }]; itens = [{ t, vai, nome, ic, em, v, obs, tObs }] (em = nº da gaveta).
 */
export function gavetas(x, y, w, h, gav, itens, { mesa = [640, 150], de = 0, ate, H = 66, vao = 20, fs = 27, letra = 27 } = {}) {
  const gw = (w - vao * (gav.length - 1)) / gav.length, quantos = gav.map(() => 0);
  const postos = itens.map((i) => [x + i.em * (gw + vao) + 12, y + 64 + quantos[i.em]++ * (H + 8)]);
  return [
    gav.map((k, i) => painel(x + i * (gw + vao), y, gw, h, k.de ?? de, { ate, titulo: k.nome, sub: k.sub, cor: k.cor, fs: letra, brilho: itens.filter((q) => q.em === i).map((q) => (q.vai ?? q.t + 0.9) + 0.6) })),
    itens.map((i, n) => (t) => {
      const a = vis(t, i.t, ate);
      if (a <= 0) return;
      const k = p(t, i.vai ?? i.t + 0.9, 0.75, vaivem), lw = gw - 24, mw = Math.max(lw, 330), W = mistura(mw, lw, k), X = mistura(mesa[0] - mw / 2, postos[n][0], k), Y = mistura(mesa[1] - H / 2, postos[n][1], k) - Math.sin(k * Math.PI) * 26;
      com({ a, y: (1 - p(t, i.t, 0.35)) * -20 }, () => {
        const val = i.v == null ? null : typeof i.v === "number" ? mil(i.v) : i.v, px = i.ic ? H + 4 : 16;
        ret(X, Y, W, H, { cor: "#fff", borda: k > 0.9 ? gav[i.em].cor : COR.amarelo, esp: 4, r: 10 });
        if (i.ic) icone(i.ic, X + H / 2 + 2, Y + H / 2, H * 0.72);
        txt(i.nome, X + px, Y + H / 2 + 1, { fs, fw: 800, a: "left", cor: COR.tinta, max: W - px - 14 - (val ? larg(val, fs, 900) + 10 : 0) });
        if (val) txt(val, X + W - 14, Y + H / 2 + 1, { fs, fw: 900, a: "right", cor: gav[i.em].cor });
      });
    }),
  ];
}
/** Frase com a palavra que a banca troca: antes [errada] depois. Em tE a errada é riscada; em tC a certa entra embaixo. */
export const palavra = (y, [antes, errada, depois = ""], certa, { de, tE, tC, ate, fs = 42, x = 640 } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    const a = larg(antes, fs, 800), e = larg(errada, fs, 900), d = larg(depois, fs, 800), g = fs * 0.3, tot = a + e + d + (antes ? g : 0) + (depois ? g : 0), q = Math.min(1, 1200 / tot);
    com({ x, y, s: q }, () => {
      let px = -tot / 2;
      txt(antes, px, 0, { fs, fw: 800, a: "left" });
      px += a + (antes ? g : 0);
      const ruim = p(t, tE, 0.3);
      ret(px - 10, -fs * 0.72, e + 20, fs * 1.44, { cor: `rgba(240,62,62,${0.28 * ruim})`, r: 10 });
      txt(errada, px, 0, { fs, fw: 900, a: "left", cor: ruim > 0.5 ? "#ff8787" : COR.amarelo });
      const r = p(t, tE + 0.25, 0.4);
      if (r) lin([[px - 6, 0], [px - 6 + (e + 12) * r, 0]], { cor: COR.vermelho, esp: 8 });
      txt(depois, px + e + g, 0, { fs, fw: 800, a: "left" });
      const c = p(t, tC, 0.4);
      com({ a: c, x: px + e / 2, y: fs * 1.7 - (1 - c) * 16 }, () => etiqueta(certa, 0, 0, { cor: COR.verde, txtCor: "#fff", fs: fs * 1.02 }));
    });
  });
};
/** Folhinhas de calendário em fila. Devolve { peca, x(i) } para pendurar coisas em cima e embaixo. */
export function calendario(x, y, w, nomes, de, { ate, h = 96, aceso = [] } = {}) {
  const vao = 10, cw = (w - vao * (nomes.length - 1)) / nomes.length, meio = (i) => x + i * (cw + vao) + cw / 2;
  return {
    x: meio, w: cw,
    peca: nomes.map((nome, i) => (t) => {
      const k = vis(t, de + i * 0.06, ate);
      if (k <= 0) return;
      const hl = aceso.filter(([j]) => j === i).reduce((s, [, a, b]) => Math.max(s, b == null ? p(t, a, 0.3) : entre(t, a, b, 0.3)), 0), cor = aceso.find(([j, a]) => j === i && t >= a)?.[3] ?? COR.amarelo;
      com({ a: k, y: (1 - p(t, de + i * 0.06, 0.4)) * 20 }, () => {
        const X = meio(i) - cw / 2;
        ret(X, y, cw, h, { cor: "#fff", r: 10 });
        ret(X, y, cw, h * 0.3, { cor: "#e03131", r: 10 });
        ret(X, y + h * 0.18, cw, h * 0.14, { cor: "#e03131", r: 0 });
        txt(nome, meio(i), y + h * 0.66, { fs: Math.min(34, cw * 0.34), fw: 900, cor: COR.tinta, max: cw - 10 });
        if (hl) ret(X - 5, y - 5, cw + 10, h + 10, { borda: cor, esp: 7 * hl, r: 14 });
      });
    }),
  };
}
/** Em quantas linhas o txt() vai quebrar este texto. */
const quantas = (s, fs, w) => s.split("\n").reduce((n, par) => { let l = "", k = 1; for (const q of par.split(" ")) { const m = l ? `${l} ${q}` : q; if (l && larg(m, fs, 800) > w) { k++; l = q; } else l = m; } return n + k; }, 0);
/** Balão de destaque: caixa com borda amarela e uma frase (quebra sozinha). */
export const recado = (s, x, y, w, de, { ate, fs = 32, cor = COR.amarelo, h, ic, pisca } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  const H = h ?? quantas(s, fs, w - (ic ? 130 : 50)) * fs * 1.28 + 36;
  com({ a: k, x, y: y + (1 - p(t, de, 0.4)) * 16, s: 1 + 0.06 * bate(t, pisca) }, () => {
    ret(-w / 2, -H / 2, w, H, { cor: "#0d1322", r: 16, borda: cor, esp: 4 });
    if (ic) icone(ic, -w / 2 + 56, 0, 66);
    txt(s, ic ? 45 : 0, 1, { fs, fw: 800, w: w - (ic ? 130 : 50) });
  });
};
/** A loja, de frente. abre = segundo em que a porta sobe. */
export const loja = (x, y, s, de, { ate, abre = de, nome = "LOJA" } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ x, y, s, a: k }, () => {
    const sobe = p(t, abre, 1.1, vaivem), c = ctx();
    ret(-250, -110, 500, 350, { cor: "#e9ecef", r: 6 });
    ret(-200, -10, 190, 250, { cor: "#ffe8b3", r: 4 });
    const h = 250 * (1 - sobe);
    ret(-200, -10, 190, h, { cor: "#868e96", r: 4 });
    for (let yy = 2; yy < h - 10; yy += 16) lin([[-196, yy], [-14, yy]], { cor: "#5c677d", esp: 3 });
    ret(30, 10, 180, 130, { cor: "#a5d8ff", r: 6, borda: "#5c677d" });
    icone("merc", 80, 95, 74);
    icone("merc", 160, 95, 74);
    for (let i = 0; i < 10; i++) { const a = -270 + i * 54; c.beginPath(); c.moveTo(a, -160); c.lineTo(a + 54, -160); c.lineTo(a + 54, -98); c.arc(a + 27, -98, 27, 0, Math.PI); c.closePath(); c.fillStyle = i % 2 ? "#fff" : COR.vermelho; c.fill(); }
    ret(-170, -240, 340, 74, { cor: COR.amarelo, r: 12 });
    txt(nome, 0, -202, { fs: 46, fw: 900, cor: COR.tinta, max: 320 });
    lin([[-340, 242], [340, 242]], { cor: COR.suave, esp: 6 });
  });
};
/** Prateleira com caixas: n muda com o tempo (mov). */
export const prateleira = (x, y, w, { mov, de = 0, ate, cabem = 9, porFila = 3 } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    const n = soma(t, mov), filas = Math.ceil(cabem / porFila), lado = w / (porFila + 0.5), H = filas * (lado + 18);
    lin([[x, y - H], [x, y + 16]], { cor: "#a0682a", esp: 12 });
    lin([[x + w, y - H], [x + w, y + 16]], { cor: "#a0682a", esp: 12 });
    for (let f = 0; f < filas; f++) lin([[x, y - f * (lado + 18)], [x + w, y - f * (lado + 18)]], { cor: "#c98b4a", esp: 12 });
    for (let i = 0; i < cabem; i++) { const a = lim(n - i); if (a > 0.02) com({ a, x: x + lado * 0.75 + (i % porFila) * lado, y: y - Math.floor(i / porFila) * (lado + 18) - lado * 0.45 - (1 - a) * 40 }, () => icone("merc", 0, 0, lado * 1.04)); }
  });
};
/** Bloco inteiro que vai sendo cortado em fatias: itens de baixo para cima = [[valor, nome, cor, segundo, fica]] (fica = não sai do lugar, só ganha cor). */
export const fatias = (x, base, w, px, itens, { de = 0, ate, dx = 240, cheio = GR.R.cor, fs = 27 } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k }, () => {
    let y = base;
    for (const [v, nome, cor, tq, fica] of itens) {
      const h = v * px, s = p(t, tq, 0.7, vaivem), X = x - w / 2 + (fica ? 0 : s * dx);
      y -= h;
      ret(X, y, w, Math.max(4, h - 3), { cor: s > 0 ? cor : cheio, r: Math.min(8, h / 3) });
      if (s > 0) com({ a: s }, () => {
        if (h >= 70) { txt(nome, X + w / 2, y + h / 2 - 18, { fs: fs * 0.94, fw: 700, max: w - 14 }); txt(mil(v), X + w / 2, y + h / 2 + 18, { fs: fs * 1.15, fw: 900, max: w - 14 }); }
        else if (h >= 34) txt(`${nome} ${mil(v)}`, X + w / 2, y + h / 2, { fs: fs * 0.92, fw: 800, max: w - 12 });
        else txt(`${nome} ${mil(v)}`, X + w + 12, y + h / 2, { fs: fs * 0.92, fw: 800, a: "left" });
      });
    }
  });
};
