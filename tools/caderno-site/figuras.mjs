// Põe (ou troca) as imagens das telas num caderno que já está no site, sem mexer no texto.
// Uso: node tools/caderno-site/figuras.mjs <entrada.html> <figuras.json> <pasta das imagens> <saida.html>
// As figuras ficam entre <!--fig--> e <!--/fig--> e não têm data-b: grifos e respostas continuam no lugar.
// Cada figura: { b: bloco (data-b), onde: "depois" | "li" | "fora", imgs: [{ arq, rot, alt, w? }], leg? }
//   rot = o caminho para chegar na tela, com os nomes do programa: guia › grupo › botão (ou atalho)
//   depois = logo após o elemento do bloco · li = item novo na mesma lista · fora = após a lista/tabela inteira
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VAZIAS = new Set(["br", "img", "hr", "input", "col", "wbr"]);

export const semFiguras = (html) => html.replace(/<!--fig-->[\s\S]*?<!--\/fig-->/g, "");

/** Pilha das tags abertas na posição `ate` e função que acha onde fecha a que começa em `ini`. */
function abertas(html, ate) {
  const pilha = [];
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi;
  for (let m; (m = re.exec(html)) && m.index < ate; ) {
    const t = m[2].toLowerCase();
    if (VAZIAS.has(t)) continue;
    if (m[1]) pilha.pop();
    else pilha.push({ t, i: m.index });
  }
  return pilha;
}
function fim(html, ini) {
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi;
  re.lastIndex = ini;
  let n = 0;
  for (let m; (m = re.exec(html)); ) {
    if (VAZIAS.has(m[2].toLowerCase())) continue;
    n += m[1] ? -1 : 1;
    if (n === 0) return re.lastIndex;
  }
  throw new Error("tag sem fechamento");
}

/** Largura e altura de um webp (com ou sem perdas). */
function medidas(arq) {
  const b = readFileSync(arq);
  const tipo = b.toString("latin1", 12, 16);
  if (tipo === "VP8L") {
    const v = b.readUInt32LE(21);
    return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1];
  }
  if (tipo === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function desenho(f, pasta) {
  const url = `/cadernos/${path.basename(pasta)}/`;
  const imgs = f.imgs.map((g) => {
    const [w, h] = medidas(path.join(pasta, g.arq + ".webp"));
    return (
      `<div class="tela-i" style="--w:${g.w ?? Math.round(w / 1.35)}px">${g.rot ? `<span class="tela-r">${g.rot}</span>` : ""}` +
      `<img src="${url}${g.arq}.webp" width="${w}" height="${h}" alt="${esc(g.alt)}" loading="lazy" decoding="async"></div>`
    );
  });
  return `<figure class="tela" data-nt=""><div class="tela-l">${imgs.join("")}</div>${f.leg ? `<figcaption>${f.leg}</figcaption>` : ""}</figure>`;
}

export function porFiguras(html, figuras, pasta) {
  html = semFiguras(html);
  const pontos = figuras.map((f) => {
    const i = html.indexOf(`data-b="${f.b}"`);
    if (i < 0) throw new Error(`bloco ${f.b} não existe`);
    const pilha = abertas(html, i + 1); // a própria tag do bloco já entra na pilha
    let k = pilha.length - 1;
    if (f.onde === "fora") while (k >= 0 && !/^(ul|ol|table)$/.test(pilha[k].t)) k--;
    if (f.onde === "li" && pilha[k].t !== "li") throw new Error(`bloco ${f.b} não é item de lista`);
    if (k < 0) throw new Error(`bloco ${f.b} não está em lista nem tabela`);
    const d = desenho(f, pasta);
    return { pos: fim(html, pilha[k].i), t: `<!--fig-->${f.onde === "li" ? `<li class="figli" data-nt="">${d}</li>` : d}<!--/fig-->` };
  });
  for (const p of pontos.sort((a, b) => b.pos - a.pos)) html = html.slice(0, p.pos) + p.t + html.slice(p.pos);
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ent, fig, pasta, sai] = process.argv.slice(2);
  if (!sai) {
    console.error("uso: node figuras.mjs <entrada.html> <figuras.json> <pasta das imagens> <saida.html>");
    process.exit(1);
  }
  const antes = readFileSync(ent, "utf-8");
  const figuras = JSON.parse(readFileSync(fig, "utf-8"));
  const novo = porFiguras(antes, figuras, pasta);
  if (semFiguras(novo) !== semFiguras(antes)) throw new Error("o texto do caderno mudou: nada foi gravado");
  writeFileSync(sai, novo);
  console.log(`ok: ${figuras.length} figuras, ${figuras.reduce((n, f) => n + f.imgs.length, 0)} imagens; texto do caderno igual`);
}
