// Motor das aulas animadas do caderno: cada quadro é uma função pura do tempo (t em segundos da voz), desenhada num
// canvas de 1280 × 720. Como nada depende do quadro anterior, o mesmo desenho serve para tocar no site (AulaPagina.tsx),
// pular a qualquer segundo e gerar o MP4 (tools/caderno-video/render.mjs). As cores dos grupos são as das caixinhas dos cards de Contabilidade.
import { ICONES } from "./icones.js";

export const L = 1280, A = 720;
export const COR = { fundo: "#141b2d", painel: "#1e2740", linha: "#34405f", texto: "#f4f6fb", suave: "#a9b4d0", amarelo: "#ffd43b", verde: "#37b24d", vermelho: "#f03e3e", papel: "#fbfcff", tinta: "#1f2533", cinza: "#868e96" };
export const GR = {
  A: { nome: "ATIVO", cor: "#2f6fe0", claro: "#e6efff" },
  P: { nome: "PASSIVO", cor: "#d13438", claro: "#fdecec" },
  PL: { nome: "PL", cor: "#8a4fc7", claro: "#f4ecfc" },
  R: { nome: "RECEITA", cor: "#2f9e44", claro: "#e5f6e9" },
  D: { nome: "DESPESA", cor: "#e8590c", claro: "#fff0e6" },
  L: { nome: "LUCRO", cor: "#e0a800", claro: "#fff6d6" },
  N: { nome: "", cor: "#5c677d", claro: "#eef1f6" },
};
// a letra do site, igual em todo aparelho; ela é mais larga que a comum, por isso sai um pouco menor do que se pede
export const LETRA = '"Plus Jakarta Sans Variable"';
const FONTE = `${LETRA}, "Segoe UI", Roboto, sans-serif`, AJUSTE = 0.93;

let c;
export const usarCanvas = (ctx) => { c = ctx; };
export const ctx = () => c;

/* ---------- tempo ---------- */
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mistura = (a, b, k) => a + (b - a) * k;
export const sai = (x) => 1 - (1 - x) ** 3;
export const vaivem = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
/** Quanto do movimento já andou (0 a 1): começa em `ini` e dura `dur` segundos. */
export const p = (t, ini, dur = 0.5, curva = sai) => curva(lim((t - ini) / dur));
/** Aparece em `ini` e some em `fim`. */
export const entre = (t, ini, fim, d = 0.35) => p(t, ini, d) * (1 - p(t, fim - d, d));
/** Pulsa uma vez (0 → 1 → 0) a partir de `ini`: chama o olho para o que a voz acabou de dizer. */
export const pulso = (t, ini, dur = 0.7) => { const x = (t - ini) / dur; return x <= 0 || x >= 1 ? 0 : Math.sin(x * Math.PI); };

/* ---------- desenho ---------- */
export function com({ x = 0, y = 0, s = 1, sx = s, sy = s, r = 0, a = 1 }, f) {
  if (a <= 0.003) return;
  c.save();
  c.translate(x, y);
  if (r) c.rotate(r);
  if (sx !== 1 || sy !== 1) c.scale(sx || 1e-4, sy || 1e-4);
  c.globalAlpha *= lim(a);
  f();
  c.restore();
}
export function ret(x, y, w, h, { cor, borda, esp = 3, r = 10, traco } = {}) {
  c.beginPath();
  c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.min(r, w / 2, h / 2));
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (borda) { c.strokeStyle = borda; c.lineWidth = esp; c.setLineDash(traco || []); c.stroke(); c.setLineDash([]); }
}
export function lin(pts, { cor = COR.suave, esp = 4, traco, fecha, cheio } = {}) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (fecha) c.closePath();
  if (cheio) { c.fillStyle = cheio; c.fill(); }
  if (esp) { c.strokeStyle = cor; c.lineWidth = esp; c.lineJoin = c.lineCap = "round"; c.setLineDash(traco || []); c.stroke(); c.setLineDash([]); }
}
export const bola = (x, y, r, cor, borda, esp = 3) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = esp; c.stroke(); } };
const fonte = (fs, fw) => { c.font = `${Math.min(fw, 800)} ${fs * AJUSTE}px ${FONTE}`; };
export const larg = (s, fs = 26, fw = 700) => { fonte(fs, fw); return c.measureText(s).width; };
/** Texto com o meio da linha em y. `w` quebra em linhas (e centraliza o bloco em y); `max` encolhe para caber. */
export function txt(s, x, y, { fs = 26, fw = 700, cor = COR.texto, a = "center", w, lh = 1.28, max } = {}) {
  if (max) while (fs > 12 && larg(s, fs, fw) > max) fs -= 1;
  fonte(fs, fw);
  c.fillStyle = cor;
  c.textAlign = a;
  c.textBaseline = "middle";
  if (!w) return void c.fillText(s, x, y);
  const linhas = [];
  for (const par of s.split("\n")) {
    let l = "";
    for (const q of par.split(" ")) { const n = l ? `${l} ${q}` : q; if (l && c.measureText(n).width > w) { linhas.push(l); l = q; } else l = n; }
    linhas.push(l);
  }
  linhas.forEach((l, i) => c.fillText(l, x, y + (i - (linhas.length - 1) / 2) * fs * lh));
}
/** Uma linha com trechos de cores diferentes: [["a soma dos "], ["devedores", cor, visível 0..1]], centralizada em x. */
export function rico(partes, x, y, { fs = 34, fw = 800, a = "center" } = {}) {
  const ws = partes.map(([s]) => larg(s, fs, fw)), tudo = ws.reduce((s, k) => s + k, 0);
  let px = a === "center" ? x - tudo / 2 : x;
  partes.forEach(([s, cor = COR.texto, v = 1], i) => { com({ a: v, y: (1 - v) * 12 }, () => txt(s, px, y, { fs, fw, cor, a: "left" })); px += ws[i]; });
}
/** Etiqueta arredondada com texto. Devolve a largura. */
export function etiqueta(s, x, y, { cor = COR.amarelo, txtCor = COR.tinta, fs = 26, fw = 800, pad = 16, a = "center", borda, h = fs * 1.62 } = {}) {
  const w = larg(s, fs, fw) + pad * 2, x0 = a === "center" ? x - w / 2 : a === "right" ? x - w : x;
  ret(x0, y - h / 2, w, h, { cor, r: h / 2, borda });
  txt(s, x0 + w / 2, y + 1, { fs, fw, cor: txtCor });
  return w;
}
export const mil = (n) => (Math.round(n * 1000) ? `${Math.round(n * 1000).toLocaleString("pt-BR")}` : "0");
/** O D e o C das contas: D cheio, C vazado (como nos cards). */
export function dc(q, x, y, r = 20) {
  bola(x, y, r, q === "D" ? "#0b1020" : "#fff", q === "D" ? "#fff" : "#0b1020", Math.max(2, r * 0.13));
  if (q === "C") bola(x, y, r + r * 0.12, null, "#fff", Math.max(2, r * 0.1));
  txt(q, x, y + 1, { fs: r * 1.25, fw: 900, cor: q === "D" ? "#fff" : "#0b1020" });
}
export function seta(x1, y1, x2, y2, { cor = COR.amarelo, esp = 7, k = 1, curva = 0, traco } = {}) {
  if (k <= 0.01) return;
  const mx = (x1 + x2) / 2 + ((y2 - y1) * curva), my = (y1 + y2) / 2 - ((x2 - x1) * curva);
  const P = (u) => [(1 - u) ** 2 * x1 + 2 * u * (1 - u) * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * u * (1 - u) * my + u * u * y2];
  const N = 24, pts = Array.from({ length: N + 1 }, (_, i) => P((i / N) * k));
  const [fx, fy] = pts.at(-1), [ax, ay] = pts.at(-3), ang = Math.atan2(fy - ay, fx - ax), q = esp * 2.6;
  lin(pts.slice(0, -1), { cor, esp, traco });
  lin([[fx + Math.cos(ang) * q * 0.5, fy + Math.sin(ang) * q * 0.5], [fx - Math.cos(ang - 0.5) * q, fy - Math.sin(ang - 0.5) * q], [fx - Math.cos(ang + 0.5) * q, fy - Math.sin(ang + 0.5) * q]], { esp: 0, cheio: cor, fecha: true });
}
export function xis(x, y, r, k = 1, cor = COR.vermelho, esp = 11) {
  const a = lim(k * 2), b = lim(k * 2 - 1);
  if (a) lin([[x - r, y - r], [x - r + 2 * r * a, y - r + 2 * r * a]], { cor, esp });
  if (b) lin([[x + r, y - r], [x + r - 2 * r * b, y - r + 2 * r * b]], { cor, esp });
}
export function certo(x, y, r, k = 1, cor = COR.verde, esp = 11) {
  const P = [[x - r, y], [x - r * 0.25, y + r * 0.7], [x + r, y - r * 0.75]], a = lim(k * 2.5), b = lim((k * 2.5 - 1) / 1.5);
  if (a) lin([P[0], [mistura(P[0][0], P[1][0], a), mistura(P[0][1], P[1][1], a)]], { cor, esp });
  if (b) lin([P[1], [mistura(P[1][0], P[2][0], b), mistura(P[1][1], P[2][1], b)]], { cor, esp });
}
/** Carimbo que bate no papel. */
export function carimbo(s, x, y, k, { cor = COR.vermelho, fs = 44, r = -0.12, fundo } = {}) {
  if (k <= 0) return;
  com({ x, y, r, s: mistura(1.9, 1, mola(lim(k))), a: lim(k * 3) }, () => {
    const w = larg(s, fs, 900) + fs * 0.9, h = fs * 1.6;
    ret(-w / 2, -h / 2, w, h, { borda: cor, esp: fs * 0.12, r: 10, cor: fundo });
    txt(s, 0, 2, { fs, fw: 900, cor });
  });
}

/* ---------- ícones ---------- */
const figuras = new Map();
export async function carregarIcones() {
  await Promise.all(Object.entries(ICONES).map(async ([id, svg]) => {
    const im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="312" height="312" viewBox="-13 -13 26 26">${svg}</svg>`);
    await im.decode();
    figuras.set(id, im);
  }));
}
export const icone = (id, x, y, tam = 60) => { const im = figuras.get(id); if (!im) throw new Error(`ícone ${id} não existe`); c.drawImage(im, x - tam / 2, y - tam / 2, tam, tam); };

/* ---------- peças de contabilidade ---------- */
/** Caixinha de conta: tampa, nome e valor na cor do grupo. (x, y) = canto de cima à esquerda. */
export function caixinha(x, y, w, h, g, nome, valor, { ic, hl = 0, red, fs = 24, apagada } = {}) {
  const k = GR[g], cor = red ? COR.cinza : k.cor;
  if (!red) lin([[x + 6, y + 2], [x + 18, y - 11], [x + 18 + w * 0.34, y - 11], [x + 10 + w * 0.34, y + 2]], { cor, esp: 4, cheio: k.claro, fecha: true });
  if (hl) ret(x - 7, y - 7, w + 14, h + 14, { borda: `rgba(255,212,59,${hl})`, esp: 6, r: 14 });
  ret(x, y, w, h, { cor: apagada ? "#dfe3ec" : "#fff", borda: cor, esp: 4, r: 8, traco: red ? [9, 7] : undefined });
  const tx = ic ? x + h * 0.8 : x + w / 2, al = ic ? "left" : "center", mx = (ic ? w - h * 0.8 : w) - 10;
  if (ic) icone(ic, x + h * 0.42, y + h / 2, h * 0.68);
  if (valor == null) return void txt(nome, tx, y + h / 2 + 1, { fs, fw: 800, cor: COR.tinta, a: al, max: mx });
  txt(nome, tx, y + h * 0.3, { fs, fw: 800, cor: COR.tinta, a: al, max: mx });
  txt(valor, tx, y + h * 0.7, { fs: fs * 1.12, fw: 900, cor: red ? "#495057" : k.cor, a: al, max: mx });
}
/** Bloco cheio, para empilhar na balança: a altura é o valor. */
export function bloco(x, y, w, h, g, nome, valor, { fs = 24, hl = 0, traco } = {}) {
  const k = GR[g];
  ret(x, y, w, h, traco ? { borda: COR.suave, esp: 3, r: 7, traco: [9, 7] } : { cor: k.cor, r: 7, borda: "rgba(255,255,255,.55)", esp: 2 });
  if (hl) ret(x - 5, y - 5, w + 10, h + 10, { borda: `rgba(255,212,59,${hl})`, esp: 6, r: 11 });
  const f = Math.min(fs, h * 0.86), cor = traco ? COR.suave : "#fff";
  if (valor == null) return void (nome && txt(nome, x + w / 2, y + h / 2 + 1, { fs: f, fw: 800, cor, max: w - 16 }));
  const vw = larg(valor, f, 900);
  txt(valor, x + w - 12, y + h / 2 + 1, { fs: f, fw: 900, cor, a: "right" });
  txt(nome, x + 12, y + h / 2 + 1, { fs: f, fw: 700, cor, a: "left", max: w - vw - 34 });
}

/** Inclinação da balança ao longo do tempo: eventos [[segundo, ângulo em graus], …], com balanço de mola. Positivo = desce à esquerda. */
export function inclina(t, eventos) {
  let ang = 0, antes = 0;
  for (const [ini, alvo] of eventos) { const d = t - ini; if (d > 0) ang += (alvo - antes) * (1 - Math.exp(-3.6 * d) * Math.cos(6.5 * d)); antes = alvo; }
  return ang;
}
/** A balança. Devolve onde apoiar as pilhas: [xEsq, yEsq, xDir, yDir]. luz: 1 iguais (verde), -1 diferentes (vermelho), 0 apagada. */
export function balanca(cx, base, ang, { braco = 300, prato = 270, luz = 0, rotulos = true, s = 1 } = {}) {
  const r = (-ang * Math.PI) / 180, B = braco * s, eixo = base - 62 * s;
  const pe = [cx - B * Math.cos(r), eixo - B * Math.sin(r)], pd = [cx + B * Math.cos(r), eixo + B * Math.sin(r)];
  lin([[cx - 70 * s, base], [cx + 70 * s, base], [cx + 16 * s, eixo], [cx - 16 * s, eixo]], { cheio: "#4a5678", esp: 0, fecha: true });
  ret(cx - 110 * s, base - 4 * s, 220 * s, 14 * s, { cor: "#5d6a90", r: 7 });
  lin([pe, pd], { cor: "#93a0c6", esp: 15 * s });
  for (const [x, y, q] of [[...pe, "D"], [...pd, "C"]]) {
    lin([[x, y], [x, y - 44 * s]], { cor: "#93a0c6", esp: 12 * s });
    ret(x - (prato * s) / 2, y - 56 * s, prato * s, 15 * s, { cor: "#c4cee8", r: 7 });
    if (rotulos) dc(q, x, y + 4 * s, 24 * s);
  }
  const cor = luz > 0 ? COR.verde : luz < 0 ? COR.vermelho : "#2c3654";
  if (luz) bola(cx, eixo, 40 * s, luz > 0 ? "rgba(55,178,77,.25)" : "rgba(240,62,62,.28)");
  bola(cx, eixo, 27 * s, cor, "#dbe3f7", 4 * s);
  txt(luz > 0 ? "=" : luz < 0 ? "≠" : "", cx, eixo + 1, { fs: 38 * s, fw: 900, cor: "#fff" });
  return [pe[0], pe[1] - 56 * s, pd[0], pd[1] - 56 * s];
}
/** Pilha de blocos sobre um prato. itens: { nome, v, g, t0, de:[x,y,w,h], dur, nasce }: voa de `de` e pousa na pilha (nasce = só aparece em t0). */
export function pilha(t, x, y, itens, { w = 240, px = 3.3, fs = 24, valor = (v) => mil(v), soMenos } = {}) {
  let topo = y, total = 0;
  for (const i of itens) {
    const k = p(t, i.t0, i.dur ?? 0.75, vaivem), h = i.h ?? i.v * px;
    if (k <= 0 && (!i.de || i.nasce)) continue;
    const s = i.sai != null ? p(t, i.sai, 0.6, vaivem) : 0;
    topo -= (h + 3) * (k >= 1 ? 1 - s : k);
    total += i.v * k * (1 - s);
    if (soMenos || s >= 1) continue;
    const [dx, dy, dw, dh] = i.de ?? [x - w / 2, y - 420, w, h];
    const X = mistura(dx, x - w / 2, k), Y = mistura(dy, topo, k) - Math.sin(k * Math.PI) * (i.arco ?? 30);
    com({ a: (i.de && !i.nasce ? 1 : lim(k * 3)) * (1 - s) }, () => bloco(X, Y, mistura(dw, w, k), mistura(dh, h, k), i.g, i.nome, i.valor === undefined ? valor(i.v) : i.valor, { fs, hl: i.hl ?? 0 }));
  }
  return { topo, total };
}

/** Razonete (a conta em T). linhas = { D: [[texto, cor, visível]], C: […] }; saldo = [lado, texto, visível]. */
export function razonete(x, y, w, h, titulo, linhas, { cor = COR.suave, saldo, fs = 30, claro } = {}) {
  ret(x, y, w, h, { cor: COR.painel, r: 16, borda: COR.linha });
  ret(x, y, w, 62, { cor, r: 16 });
  ret(x, y + 40, w, 22, { cor, r: 0 });
  txt(titulo, x + w / 2, y + 32, { fs: 31, fw: 900, max: w - 30, cor: claro ? COR.tinta : "#fff" });
  dc("D", x + w / 4, y + 96, 21);
  dc("C", x + (w * 3) / 4, y + 96, 21);
  lin([[x + 24, y + 128], [x + w - 24, y + 128]], { cor: "#dbe3f7", esp: 5 });
  lin([[x + w / 2, y + 128], [x + w / 2, y + h - (saldo ? 84 : 20)]], { cor: "#dbe3f7", esp: 5 });
  for (const [q, cx] of [["D", x + w / 4], ["C", x + (w * 3) / 4]])
    (linhas[q] ?? []).forEach(([s, k = COR.texto, v = 1, dy = 0], i) => com({ a: v }, () => txt(s, cx, y + 168 + i * fs * 1.75 + dy, { fs, fw: 800, cor: k, max: w / 2 - 26 })));
  if (saldo) {
    lin([[x + 24, y + h - 76], [x + w - 24, y + h - 76]], { cor: "#dbe3f7", esp: 3 });
    const [lado, s, v, k = COR.amarelo] = saldo;
    com({ a: v }, () => txt(s, x + (lado === "D" ? w / 4 : (w * 3) / 4), y + h - 38, { fs: fs * 1.15, fw: 900, cor: k, max: w / 2 - 20 }));
  }
}
/** Tanque: o nível mostra o saldo subindo e descendo. */
export function tanque(x, y, w, h, v, max, cor, { rotulo = mil(v), t = 0, mexe = 0 } = {}) {
  ret(x, y, w, h, { cor: COR.painel, r: 18 });
  const alt = lim(v / max) * (h - 12), topo = y + h - 6 - alt;
  c.save();
  c.beginPath();
  c.roundRect(x + 6, y + 6, w - 12, h - 12, 13);
  c.clip();
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 20; i++) c.lineTo(x + (w * i) / 20, topo + Math.sin(i * 0.9 + t * 7) * 6 * mexe);
  c.lineTo(x + w, y + h);
  c.fillStyle = cor;
  c.fill();
  c.restore();
  ret(x, y, w, h, { borda: "#dbe3f7", esp: 5, r: 18 });
  if (rotulo) txt(rotulo, x + w / 2, Math.min(topo + 32, y + h - 28), { fs: 34, fw: 900, cor: "#fff" });
}
/** Folha de papel. */
export const folha = (x, y, w, h) => { ret(x + 7, y + 9, w, h, { cor: "rgba(0,0,0,.35)", r: 8 }); ret(x, y, w, h, { cor: COR.papel, r: 8 }); };
/** Cartão escuro com borda. */
export const cartao = (x, y, w, h, { borda = COR.linha, cor = COR.painel, r = 18, esp = 3, traco } = {}) => ret(x, y, w, h, { cor, borda, r, esp, traco });
/** Contagem do tempo para responder: anel que esvazia e os segundos que faltam. */
export function contagem(t, ini, fim, x, y, r = 74) {
  const a = entre(t, ini, fim, 0.25);
  if (a <= 0) return;
  com({ a }, () => {
    bola(x, y, r, COR.painel, COR.linha, 12);
    c.beginPath();
    c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - lim((t - ini) / (fim - ini))));
    c.strokeStyle = COR.amarelo; c.lineWidth = 12; c.lineCap = "round"; c.stroke();
    txt(String(Math.max(1, Math.ceil(fim - t))), x, y + 2, { fs: r * 0.95, fw: 900 });
  });
}

/* ---------- roteiro ---------- */
const so = (s) => s.toLowerCase().replace(/[^a-zà-ú0-9]/g, "");
/** palavras = [[ini, fim, palavra]] → procura "caixa de vinte" a partir de um segundo e diz quando ela é falada. */
function buscador(palavras, de, ate, nome) {
  const ws = palavras.filter((w) => w[0] >= de - 0.2 && w[0] < ate).map(([a, b, w]) => [a, b, so(w)]);
  const acha = (frase, n = 1) => {
    const q = frase.split(/\s+/).map(so);
    for (let i = 0; i + q.length <= ws.length; i++) if (q.every((x, k) => ws[i + k][2] === x) && !--n) return [ws[i][0], ws[i + q.length - 1][1]];
    throw new Error(`cena "${nome}": a voz não fala "${frase}"`);
  };
  const f = (frase, n) => acha(frase, n)[0];
  f.fim = (frase, n) => acha(frase, n)[1];
  return f;
}
/**
 * Monta a página: cenas = [{ trechos: [primeiro, último], monta: (f, ini, fim) => (t) => desenho }].
 * Devolve desenhar(t, barra). O nome do trecho aparece em cima; a barra de baixo mostra o quanto já passou.
 */
export function montarPagina({ pagina, trechos, duracao }, palavras, cenas) {
  const ini = (i) => (i < trechos.length ? trechos[i].ini : duracao);
  const prontas = cenas.map(({ trechos: [a, b = a], monta, nome }) => {
    const de = ini(a), ate = ini(b + 1);
    return { de, ate, nome: nome ?? trechos[a].nome, pinta: monta(buscador(palavras, de, ate, trechos[a].nome), de, ate) };
  });
  const titulo = (t) => trechos.findLastIndex((x) => x.ini <= t);
  const desenhar = (t, barra = true) => {
    c.globalAlpha = 1;
    c.fillStyle = COR.fundo;
    c.fillRect(0, 0, L, A);
    for (const s of prontas) {
      if (t < s.de || t >= s.ate) continue;
      const entra = s.de ? p(t, s.de, 0.4) : 1, vai = s.ate < duracao ? 1 - p(t, s.ate - 0.42, 0.36) : 1;
      com({ a: entra * vai, y: (1 - entra) * 14 }, () => s.pinta(t));
    }
    c.fillStyle = "#0d1322";
    c.fillRect(0, 0, L, 58);
    const w = etiqueta(pagina ? `PÁG. ${pagina}` : "RESUMO", 20, 30, { a: "left", fs: 22, pad: 14, h: 36 });
    const i = titulo(t), k = i ? p(t, trechos[i].ini, 0.4) : 1;
    if (k < 1) com({ a: 1 - k, y: -10 * k }, () => txt(trechos[i - 1].nome, 36 + w, 30, { fs: 25, a: "left", fw: 700 }));
    com({ a: k, y: 10 * (1 - k) }, () => txt(trechos[Math.max(0, i)].nome, 36 + w, 30, { fs: 25, a: "left", fw: 700 }));
    if (!barra) return;
    c.fillStyle = "#0d1322";
    c.fillRect(0, A - 8, L, 8);
    c.fillStyle = COR.amarelo;
    c.fillRect(0, A - 8, (L * t) / duracao, 8);
    c.fillStyle = COR.fundo;
    for (const x of trechos.slice(1)) c.fillRect((L * x.ini) / duracao - 1, A - 8, 2, 8);
  };
  return { desenhar, duracao };
}
