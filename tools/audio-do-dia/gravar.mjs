// Áudio do dia: grava o roteiro da revisão com a voz do Google e sobe para a seção Áudio do site.
//   node tools/audio-do-dia/gravar.mjs <roteiro.json> [--so-gerar] [--voz Algieba] [--max 40000]
// Roteiro: { "data": "2026-12-30", "partes": [{ "titulo": "…", "falas": ["texto", 3.5, "texto"] }] }
// Cada texto é uma gravação e cada número é uma pausa em segundos. A pasta do roteiro guarda as gravações:
// mudou uma frase, só ela é gravada de novo. Precisa de GOOGLE_TTS_KEY no .env.local.
// No site ficam só os últimos GUARDAR arquivos (o espaço do Supabase é de 1 GB); o roteiro fica sempre no
// banco, e um áudio antigo volta rodando o roteiro dele de novo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { montarM4a, SEGUNDOS_POR_PACOTE, SILENCIO } from "../lei-seca/opus.mjs";
import { criarGravador, dorme, emParalelo } from "../lei-seca/voz.mjs";
import { medir } from "./medir.mjs";

const GUARDAR = 7;
const BALDE = "audios-do-dia";
const PAUSA_FALA = 0.55, PAUSA_PARTE = 1.8;

const args = process.argv.slice(2);
const opcao = (n, v) => { const i = args.indexOf(n); return i < 0 ? v : args.splice(i, 2)[1]; };
const tem = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const voz = opcao("--voz", "Algieba"), max = Number(opcao("--max", "40000")), soGerar = tem("--so-gerar");
const [arquivoRoteiro] = args;
if (!arquivoRoteiro) throw new Error("uso: node gravar.mjs <roteiro.json> [--so-gerar] [--voz nome]");
const { data, partes } = JSON.parse(fs.readFileSync(arquivoRoteiro, "utf8"));
if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !partes?.length) throw new Error("roteiro sem data ou sem partes");
const pasta = path.dirname(path.resolve(arquivoRoteiro));

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = Object.fromEntries(
  fs.readFileSync(path.join(raiz, ".env.local"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const URL_SB = env.VITE_SUPABASE_URL, SB = env.SUPABASE_SERVICE_ROLE_KEY;
const cab = { apikey: SB, Authorization: `Bearer ${SB}` };
const { gravar, cobrados } = criarGravador({ chave: env.GOOGLE_TTS_KEY, pasta, max, respiro: true });

const textos = [...new Set(partes.flatMap((p) => p.falas).filter((f) => typeof f === "string"))];
let sons, cortadas = [];
// grava, mede e grava de novo o que acabou de repente; o silêncio que sobra é aparado, quem manda é a pausa do roteiro
for (let volta = 0; ; volta++) {
  sons = new Map(await emParalelo(textos, 8, async (t) => [t, await gravar(t, voz)]));
  const todas = [...sons.values()].flat();
  const medidas = await medir(todas.map((p) => montarM4a(p.pac, p.preskip)));
  todas.forEach((p, i) => (p.sobra = medidas[i].sobra));
  cortadas = todas.filter((p) => p.sobra <= 0.06);
  console.log(`volta ${volta + 1}: ${todas.length} gravações, ${cortadas.length} cortadas no fim`);
  if (!cortadas.length || volta >= 5) break;
  for (const p of cortadas) fs.rmSync(p.arq);
}
for (const p of cortadas) console.log(`  ATENÇÃO, ficou cortada: ${p.texto.slice(-70)}`);
for (const p of new Set([...sons.values()].flat())) p.pac = p.pac.slice(0, p.pac.length - Math.max(0, Math.floor((p.sobra - 0.12) / SEGUNDOS_POR_PACOTE)));

const pac = [], marcas = [];
let preskip = 312;
const calar = (s) => { for (let k = 0; k < Math.round(s / SEGUNDOS_POR_PACOTE); k++) pac.push(SILENCIO); };
partes.forEach((p, i) => {
  calar(i ? PAUSA_PARTE : 0.3);
  marcas.push({ ini: Math.max(0, Math.round((pac.length * SEGUNDOS_POR_PACOTE - 0.1) * 100) / 100), titulo: p.titulo });
  p.falas.forEach((f, k) => {
    if (typeof f === "number") return calar(f);
    if (typeof p.falas[k - 1] === "string") calar(PAUSA_FALA);
    for (const parte of sons.get(f)) { pac.push(...parte.pac); preskip = parte.preskip; }
  });
});
calar(0.8);
marcas[0].ini = 0;

const m4a = montarM4a(pac, preskip), duracao = Math.round(pac.length * SEGUNDOS_POR_PACOTE * 100) / 100;
fs.writeFileSync(path.join(pasta, `${data}.m4a`), m4a);
for (const m of marcas) console.log(`  ${Math.floor(m.ini / 60)}:${String(Math.floor(m.ini % 60)).padStart(2, "0")}  ${m.titulo}`);
console.log(`${data} · ${voz} · ${(duracao / 60).toFixed(1)} min · ${(m4a.length / 1e6).toFixed(2)} MB · ${textos.join("").length} caracteres (${cobrados()} cobrados agora)`);
if (soGerar) process.exit(0);

async function sb(caminho, opcoes = {}) {
  for (let i = 0; ; i++) {
    const r = await fetch(`${URL_SB}${caminho}`, { ...opcoes, headers: { ...cab, ...opcoes.headers } });
    if (r.ok) return r;
    if (i >= 4 || (r.status < 500 && r.status !== 429)) throw new Error(`${caminho.split("?")[0]}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    await dorme(3000 * (i + 1));
  }
}
const json = { "content-type": "application/json" };
const [{ user_id }] = await (await sb("/rest/v1/concursos?select=user_id&limit=1")).json();
// a hora no nome: áudio regravado no mesmo dia não pode sair do cache do navegador
const arquivo = `${user_id}/${data}-${Date.now().toString(36)}.m4a`;
await sb(`/storage/v1/object/${BALDE}/${arquivo}`, { method: "POST", headers: { "content-type": "audio/mp4", "cache-control": "max-age=31536000" }, body: m4a });
await sb("/rest/v1/audios_do_dia?on_conflict=user_id,data", {
  method: "POST",
  headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify([{ user_id, data, voz, arquivo, duracao, partes: marcas, roteiro: partes, posicao: 0, ouvido_em: null }]),
});

// apaga do site o que passou dos últimos GUARDAR (e o arquivo velho deste dia, se foi regravado)
const linhas = await (await sb("/rest/v1/audios_do_dia?select=id,arquivo&arquivo=not.is.null&order=data.desc")).json();
const velhas = linhas.slice(GUARDAR);
if (velhas.length) await sb(`/rest/v1/audios_do_dia?id=in.(${velhas.map((v) => v.id).join(",")})`, { method: "PATCH", headers: { ...json, Prefer: "return=minimal" }, body: JSON.stringify({ arquivo: null }) });
const ficam = new Set(linhas.slice(0, GUARDAR).map((l) => l.arquivo));
const noBalde = await (await sb(`/storage/v1/object/list/${BALDE}`, { method: "POST", headers: json, body: JSON.stringify({ prefix: `${user_id}/`, limit: 1000 }) })).json();
const fora = noBalde.map((o) => `${user_id}/${o.name}`).filter((n) => !ficam.has(n));
if (fora.length) await sb(`/storage/v1/object/${BALDE}`, { method: "DELETE", headers: json, body: JSON.stringify({ prefixes: fora }) });
console.log(`no site: ${ficam.size} áudio(s)${fora.length ? `, ${fora.length} arquivo(s) antigo(s) apagado(s)` : ""}`);
