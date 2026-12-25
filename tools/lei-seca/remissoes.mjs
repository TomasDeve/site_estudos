// O (!) das referências: lê tools/lei-seca/remissoes/<bloco>.json, busca no banco o texto dos artigos
// citados (nada é redigitado) e grava em lei_blocos.remissoes.
//   node tools/lei-seca/remissoes.mjs <bloco> [--ver]     (--ver só confere e mostra)
// b = data-b do trecho; f = pedaço exato do trecho depois do qual entra o (!); l.itens = "caput",
// "§ 4º", "II", "a)"… do artigo citado, ou o próprio texto quando a lei não está no site. Em bloco que
// junta duas leis, art leva a sigla: "lcp:2".
// Entendimento (caixa roxa embaixo do trecho): em vez de f, tem j = dono ("STF Súmula 711") e d = a ideia
// em uma linha; l pode faltar. "usa" copia um quadro de comuns (do arquivo ou de _comuns.json). O texto citado à mão, quando tem bloco, é conferido com o do banco.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(
  fs.readFileSync(path.join(aqui, "../../.env.local"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const base = `${env.VITE_SUPABASE_URL}/rest/v1/lei_blocos`;
const cab = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "content-type": "application/json" };
const [id, ver] = process.argv.slice(2);
const ler = (nome) => JSON.parse(fs.readFileSync(path.join(aqui, "remissoes", `${nome}.json`), "utf8"));
const spec = ler(id);
const comuns = { ...ler("_comuns"), ...spec.comuns }; // _comuns: quadros que servem a vários blocos

const cache = new Map();
async function bloco(k) {
  if (!cache.has(k)) {
    const [b] = await (await fetch(`${base}?select=artigos&id=eq.${k}`, { headers: cab })).json();
    if (!b) throw new Error(`Bloco ${k} não existe`);
    cache.set(k, b.artigos);
  }
  return cache.get(k);
}
const NIVEL = { rub: 0, art: 1, par: 1, txt: 1, inc: 2, pena: 2, ali: 3, ite: 4 };
/** O dispositivo e o que está dentro dele: do parágrafo, os incisos e a pena; do inciso, as alíneas. */
async function buscar({ bloco: k, art, itens }) {
  const a = (await bloco(k)).filter((x) => (art.includes(":") ? `${x.f}:${x.n}` : x.n) === art);
  if (!a.length) throw new Error(`${k}: art. ${art} não existe`);
  const it = a.flatMap((x) => x.it);
  return itens.flatMap((alvo) => {
    const i = it.findIndex(([tipo, rot]) => (alvo === "caput" ? tipo === "art" : rot === alvo));
    if (i < 0) throw new Error(`${k} art. ${art}: não achei "${alvo}"`);
    let j = i + 1;
    while (j < it.length && NIVEL[it[j][0]] > NIVEL[it[i][0]]) j++;
    return it.slice(i, j).map(([tipo, rot, texto]) => [tipo, rot, texto]);
  });
}

/** Texto digitado de um artigo que está no site: confere palavra por palavra e guarda o link. */
async function conferir(c) {
  if (!c.bloco) return c.itens;
  const tem = (await bloco(c.bloco)).filter((x) => x.n === c.art).flatMap((x) => x.it.map((i) => i[2]));
  for (const [, , t] of c.itens) if (!tem.some((x) => x.startsWith(t.replace(/ ?\[\.\.\.\]$/, "")))) throw new Error(`${c.bloco} art. ${c.art}: o texto não bate: "${t}"`);
  return c.itens;
}

const meu = await bloco(id);
const saida = [];
for (const r0 of spec.remissoes) {
  const { usa, ...resto } = r0;
  const r = { ...(usa ? comuns[usa] : {}), ...resto };
  const item = meu[Math.floor(r.b / 10_000) - 1]?.it[(r.b % 10_000) / 10];
  if (!item) throw new Error(`${r.b}: não existe esse trecho`);
  if (r.j ? !r.d || r.f : item[2].split(r.f).length !== 2) throw new Error(`${r.b}: "${r.f}" precisa aparecer uma vez em "${item[2]}" (ou j sem d)`);
  if (!r.t || !r.s || !r.r || (!r.j && !r.l?.length)) throw new Error(`${r.b}: falta título, resumo ou lei`);
  for (const s of JSON.stringify(r).match(/"(?:[^"\\]|\\.)*"/g)) if ((s.match(/\*\*/g) ?? []).length % 2) throw new Error(`Negrito aberto: ${s}`);
  const l = [];
  for (const c of r.l ?? []) {
    const it = Array.isArray(c.itens[0]) ? await conferir(c) : await buscar(c);
    l.push({ n: c.n, it, ...(!c.bloco || c.bloco === id ? {} : { bloco: c.bloco, art: c.art }) });
  }
  saida.push({ ...r, l });
}
saida.sort((a, b) => a.b - b.b); // no mesmo trecho, fica a ordem do arquivo
if (ver) {
  for (const r of saida) console.log(`${r.b} ${r.t} — ${r.s}\n   ${r.l.map((c) => `${c.n}: ${c.it.map(([t, rot, x]) => `[${rot || t}] ${x.slice(0, 60)}`).join(" | ")}`).join("\n   ")}`);
} else {
  const r = await fetch(`${base}?id=eq.${id}`, { method: "PATCH", headers: { ...cab, Prefer: "return=minimal" }, body: JSON.stringify({ remissoes: saida }) });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
}
console.log(`${saida.filter((r) => !r.j).length} referências e ${saida.filter((r) => r.j).length} entendimentos em ${id}, ${(JSON.stringify(saida).length / 1024).toFixed(0)} KB${ver ? " (só conferência)" : " gravadas"}`);
if (!ver && saida.some((r) => r.j)) console.log(`Mudou o dono, a ideia ou a ordem de uma caixa? A voz lê a ideia: node tools/lei-seca/audio.mjs .claude/continuar/audios ${id}`);
