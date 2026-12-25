// Textos da seção Lei seca (tabela lei_blocos). Para corrigir ou atualizar uma lei: baixar, editar, subir.
//   node tools/lei-seca/subir.mjs --baixar <blocos.json>
//   node tools/lei-seca/subir.mjs <blocos.json>
// Formato de cada artigo: src/features/lei/textoLei.ts (ArtigoLei). Vale a lei em vigor em 02/10/2026 (edital).
// Regravar um bloco não mexe em grifos nem em leituras: a numeração dos trechos é por artigo (ver textoLei.ts).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(raiz, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const base = `${env.VITE_SUPABASE_URL}/rest/v1`;
const chave = env.SUPABASE_SERVICE_ROLE_KEY;
const cab = { apikey: chave, Authorization: `Bearer ${chave}`, "content-type": "application/json" };

if (process.argv[2] === "--baixar") {
  const r = await fetch(`${base}/lei_blocos?select=*&order=ordem`, { headers: cab });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const linhas = (await r.json()).map(({ user_id, atualizado_em, ...b }) => b);
  fs.writeFileSync(process.argv[3], JSON.stringify(linhas, null, 1));
  console.log(`${linhas.length} blocos em ${process.argv[3]}`);
  process.exit(0);
}

const blocos = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const [materia] = await (await fetch(`${base}/materias?select=user_id&id=eq.${blocos[0].materia_id}`, { headers: cab })).json();
const agora = new Date().toISOString();
for (let i = 0; i < blocos.length; i += 20) {
  const lote = blocos.slice(i, i + 20).map((b) => ({ ...b, user_id: materia.user_id, atualizado_em: agora }));
  const r = await fetch(`${base}/lei_blocos?on_conflict=id`, {
    method: "POST",
    headers: { ...cab, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(lote),
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
}
const tem = await (await fetch(`${base}/lei_blocos?select=id,palavras`, { headers: cab })).json();
const ids = new Set(blocos.map((b) => b.id));
console.log(`${blocos.length} blocos enviados · ${tem.length} no banco · ${tem.reduce((s, b) => s + b.palavras, 0)} palavras`);
const sobra = tem.filter((b) => !ids.has(b.id)).map((b) => b.id);
if (sobra.length) console.log("No banco e fora do arquivo:", sobra.join(", "));
