// Põe a aula animada de uma página no caderno do site: sobe a voz e guarda os tempos. O desenho em si vai com o site
// (src/features/cadernos/aula/paginas/<desenho>.js), que precisa estar publicado para o botão "Ver a aula" funcionar.
//   node tools/caderno-video/publicar.mjs <pag-NN.json> <desenho>
// A página 0 é o resumo geral da matéria, que fica no começo do caderno.
// Precisa do pag-NN.json/.m4a (gravar.mjs --so-gerar) e do tempos-NN.json (tempos.mjs).
import fs from "node:fs";
import path from "node:path";

const [json, desenho] = process.argv.slice(2);
if (!desenho) throw new Error("uso: node publicar.mjs <pag-NN.json> <desenho, ex.: contabilidade-11>");
const raiz = path.join(import.meta.dirname, "../.."), arq = path.resolve(json), BALDE = "caderno-audios";
if (!fs.existsSync(path.join(raiz, "src/features/cadernos/aula/paginas", `${desenho}.js`))) throw new Error(`não existe o desenho ${desenho}`);
const env = Object.fromEntries(
  fs.readFileSync(path.join(raiz, ".env.local"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const pag = JSON.parse(fs.readFileSync(arq, "utf8")), tempos = JSON.parse(fs.readFileSync(arq.replace(/pag-(\d+)/, "tempos-$1"), "utf8"));
const som = fs.readFileSync(arq.replace(/\.json$/, ".m4a")), SB = env.SUPABASE_SERVICE_ROLE_KEY;
async function sb(caminho, opcoes = {}) {
  const r = await fetch(`${env.VITE_SUPABASE_URL}${caminho}`, { ...opcoes, headers: { apikey: SB, Authorization: `Bearer ${SB}`, ...opcoes.headers } });
  if (!r.ok) throw new Error(`${caminho.split("?")[0]}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r;
}
const tabela = pag.pagina ? "caderno_audios" : "caderno_conteudos", filtro = `caderno_id=eq.${pag.caderno_id}${pag.pagina ? `&pagina=eq.${pag.pagina}` : ""}`, tipo = { "content-type": "application/json" };
const [linha] = await (await sb(`/rest/v1/${tabela}?select=user_id,aula&${filtro}`)).json();
if (!linha) throw new Error(pag.pagina ? `a página ${pag.pagina} ainda não tem o áudio do caderno` : "o caderno não está no site");
// a hora no nome: aula regravada não pode sair do cache do navegador
const arquivo = `${linha.user_id}/${pag.caderno_id.slice(0, 8)}-${String(pag.pagina).padStart(2, "0")}-aula-${Date.now().toString(36)}.m4a`;
await sb(`/storage/v1/object/${BALDE}/${arquivo}`, { method: "POST", headers: { "content-type": "audio/mp4", "cache-control": "max-age=31536000" }, body: som });
const aula = { desenho, arquivo, duracao: pag.duracao, trechos: pag.trechos.map(({ ini, nome }) => ({ ini, nome })), tempos };
await sb(`/rest/v1/${tabela}?${filtro}`, { method: "PATCH", headers: { ...tipo, Prefer: "return=minimal" }, body: JSON.stringify({ aula }) });
if (linha.aula?.arquivo) await sb(`/storage/v1/object/${BALDE}`, { method: "DELETE", headers: tipo, body: JSON.stringify({ prefixes: [linha.aula.arquivo] }) });
console.log(`${pag.pagina ? `aula da pág. ${pag.pagina}` : "resumo geral"} no site: ${aula.trechos.length} trechos, ${(som.length / 1e6).toFixed(2)} MB`);
