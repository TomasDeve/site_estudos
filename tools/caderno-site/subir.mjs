// Sobe o HTML preparado do caderno para a tabela caderno_conteudos (service key do .env.local).
// Uso: node tools/caderno-site/subir.mjs <caderno.json> <caderno_id> [versao]
//
// Passo a passo para pôr (ou atualizar) um caderno no site:
//   1. py -I -X utf8 tools/caderno-site/linhas.py <caderno.pdf> <tmp>/linhas.json
//   2. node tools/caderno-site/rodar.mjs <livro.html do mesmo build> <tmp>/linhas.json <tmp>/caderno.json
//      (confere: "falhas []" e as 135 marcas; as páginas precisam casar com o PDF impresso)
//   3. node tools/caderno-site/subir.mjs <tmp>/caderno.json <id do caderno>
//   4. imagens das telas (Excel, Word…): antes de subir, passe o html por figuras.mjs com a lista figuras-<caderno>.json
// As ★ (caderno_conteudos.questoes) também apontam para o data-b: mudou a numeração, refaça a ligação delas.
// Os grifos guardam (bloco data-b, posição); se o caderno mudar muito, confira-os pelo campo `texto`.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const [arq, cadernoId, versao = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
if (!arq || !cadernoId) {
  console.error("uso: node subir.mjs <caderno.json> <caderno_id> [versao]");
  process.exit(1);
}
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const env = Object.fromEntries(
  readFileSync(path.join(raiz, ".env.local"), "utf-8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const sb = createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { html, rel, partes } = JSON.parse(readFileSync(arq, "utf-8"));
if (rel?.falhas?.length) {
  console.error("O caderno.json tem páginas sem marca:", JSON.stringify(rel.falhas));
  process.exit(1);
}
const { data: cad, error: e1 } = await sb.from("cadernos").select("id, user_id, titulo").eq("id", cadernoId).single();
if (e1) throw e1;
const { error } = await sb
  .from("caderno_conteudos")
  .upsert({ caderno_id: cad.id, user_id: cad.user_id, html, versao, atualizado_em: new Date().toISOString(), ...(partes ? { partes } : {}) });
if (error) throw error;
console.log(`ok: ${cad.titulo} · ${html.length} caracteres · versão ${versao}`);
