// Lei em áudio: grava os blocos da Lei seca com a voz do Google (Chirp 3 HD) e sobe para o site.
//   node tools/lei-seca/audio.mjs <pasta de trabalho> <bloco> [<bloco>…]   ou   --todos
//   --voz <nome> (padrão: a voz da matéria, em VOZ_DA_MATERIA; sem ela, Charon)   --so-gerar (não sobe)   --de-novo (monta e sobe mesmo sem mudança no texto)   --max 1500000 (trava de caracteres cobrados)
// Cada trecho é uma gravação; a pasta guarda todas, então repetir não paga de novo. Precisa de
// GOOGLE_TTS_KEY no .env.local. O que muda no texto é regravado só no trecho que mudou.
// Bloco com caixas roxas ganha duas versões: só a lei, e a lei com as ideias (coluna ideias, chave "Ideias").
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dividir, LIMITE } from "./dividir.mjs";
import { trechos } from "./falar.mjs";
import { montarM4a, pacotesOgg, SEGUNDOS_POR_PACOTE, SILENCIO } from "./opus.mjs";

const args = process.argv.slice(2);
const opcao = (n, v) => { const i = args.indexOf(n); return i < 0 ? v : args.splice(i, 2)[1]; };
const tem = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
// voz escolhida por ele para cada matéria; Penal ficou na Charon
const VOZ_DA_MATERIA = { "adea9d21-65fc-4995-a12b-564b56126be0": "Kore" /* Direito Constitucional */, "37bd056b-3fa7-423c-8d98-bb08674c82b7": "Charon" /* Direito Processual Penal: a mesma de Penal */, "cdc4ac76-f8a2-4c20-ae4c-c40c504184bf": "Charon" /* Legislação Penal Especial */, "766f14d1-6f28-4e51-a0cb-6cfcb5ac56c3": "Kore" /* Direito Administrativo */, "d0d15ae3-55da-47a7-9cc5-41d93c09864f": "Kore" /* Legislação Estadual de Pernambuco */ };
const vozPedida = opcao("--voz", ""), max = Number(opcao("--max", "1500000")), soGerar = tem("--so-gerar"), todos = tem("--todos"), deNovo = tem("--de-novo");
const [pasta, ...pedidos] = args;
if (!pasta || (!todos && !pedidos.length)) throw new Error("uso: node audio.mjs <pasta> <bloco…> | --todos");

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = Object.fromEntries(
  fs.readFileSync(path.join(raiz, ".env.local"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const URL_SB = env.VITE_SUPABASE_URL, SB = env.SUPABASE_SERVICE_ROLE_KEY, TTS = env.GOOGLE_TTS_KEY;
const cab = { apikey: SB, Authorization: `Bearer ${SB}` };
const BALDE = "lei-audios";
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(path.join(pasta, "trechos"), { recursive: true });

// 200 pedidos por minuto é o limite da voz; fica um pouco abaixo
let vez = 0, cobrados = 0, voz = "";
async function esperarVez() {
  const agora = Date.now();
  vez = Math.max(vez + 340, agora);
  if (vez > agora) await dorme(vez - agora);
}
async function pedir(texto) {
  for (let i = 0; ; i++) {
    await esperarVez();
    if (cobrados + texto.length > max) throw new Error(`Trava: passaria de ${max} caracteres.`);
    let r;
    try {
      r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
        method: "POST",
        headers: { "content-type": "application/json", "X-Goog-Api-Key": TTS },
        body: JSON.stringify({ input: { text: texto }, voice: { languageCode: "pt-BR", name: `pt-BR-Chirp3-HD-${voz}` }, audioConfig: { audioEncoding: "OGG_OPUS" } }),
        signal: AbortSignal.timeout(60_000),
      });
    } catch (e) {
      if (i >= 5) throw e;
      await dorme(2000 * (i + 1));
      continue;
    }
    if (r.ok) {
      cobrados += texto.length;
      return Buffer.from((await r.json()).audioContent, "base64");
    }
    const msg = ((await r.json().catch(() => ({}))).error?.message ?? "").replaceAll(TTS, "***");
    if (/too long/i.test(msg)) return null;
    if ((r.status === 429 || r.status >= 500) && i < 7) {
      await dorme(4000 * (i + 1));
      continue;
    }
    throw new Error(`Google ${r.status}: ${msg}`);
  }
}
/** Uma gravação. A voz corta sem avisar a frase que passa de uns 30 s: se chegou perto disso, divide mais. */
async function gravarParte(texto, limite = LIMITE) {
  const arq = path.join(pasta, "trechos", createHash("sha1").update(`${voz}|${texto}`).digest("hex") + ".ogg");
  const som = fs.existsSync(arq) ? fs.readFileSync(arq) : await pedir(texto);
  if (som && !fs.existsSync(arq)) fs.writeFileSync(arq, som);
  const p = som && pacotesOgg(som);
  const frase = Math.max(...texto.split(/(?<=[.!?])\s+/).map((f) => f.length));
  if (p && p.pac.length * SEGUNDOS_POR_PACOTE - (texto.length - frase) / 12.5 < 29.5) return [p];
  const menores = dividir(texto, Math.min(limite, frase) * 0.7);
  if (menores.length < 2) throw new Error(`Frase longa sem pausa: ${texto.slice(0, 80)}`);
  return (await emParalelo(menores, 2, (x) => gravarParte(x, limite * 0.7))).flat();
}
/** Pacotes de um trecho, uma lista por gravação. */
const gravar = async (texto) => (await emParalelo(dividir(texto), 2, (x) => gravarParte(x))).flat();

async function emParalelo(lista, n, f) {
  const out = Array(lista.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < lista.length) { const k = i++; out[k] = await f(lista[k]); } }));
  return out;
}

const filtro = todos ? "" : `&id=in.(${pedidos.join(",")})`;
const resp = await fetch(`${URL_SB}/rest/v1/lei_blocos?select=id,user_id,materia_id,titulo,artigos,remissoes&order=ordem${filtro}`, { headers: cab });
if (!resp.ok) throw new Error(`banco ${resp.status}`);
const blocos = await resp.json();
const prontos = new Map((await (await fetch(`${URL_SB}/rest/v1/lei_audios?select=bloco_id,arquivo,assinatura,ideias:ideias->>assinatura,arquivoIdeias:ideias->>arquivo`, { headers: cab })).json()).map((a) => [a.bloco_id, a]));

// "p" = tem frase gravada em partes (29/12/2026: antes disso o fim dela se perdia)
const assinar = (versao, T) => createHash("sha1").update(`${versao}${T.some((x) => dividir(x.t).length > 1) ? "p" : ""}|${voz}|${JSON.stringify(T)}`).digest("hex").slice(0, 12);

/** Grava os trechos, emenda num arquivo só e sobe: { arquivo, duracao, marcas, assinatura }. */
async function versao(b, T, assinatura, nome, noAr) {
  const sons = await emParalelo(T, 12, (x) => gravar(x.t));
  const pac = [], marcas = [];
  let preskip = 312;
  sons.forEach((partes, i) => {
    // respiro entre os trechos; maior quando começa outro artigo, e um pouco maior em volta das ideias
    const pausa = i === 0 ? 5 : T[i].novo ? 32 : T[i].ideia || T[i - 1].ideia ? 17 : 11;
    for (let k = 0; k < pausa; k++) pac.push(SILENCIO);
    marcas.push([T[i].b, Math.round((pac.length - 2) * SEGUNDOS_POR_PACOTE * 100) / 100]);
    for (const p of partes) { pac.push(...p.pac); preskip = p.preskip; }
  });
  for (let k = 0; k < 25; k++) pac.push(SILENCIO);
  const m4a = montarM4a(pac, preskip), duracao = Math.round(pac.length * SEGUNDOS_POR_PACOTE * 100) / 100;
  fs.writeFileSync(path.join(pasta, `${nome}.m4a`), m4a);
  fs.writeFileSync(path.join(pasta, `${nome}.json`), JSON.stringify({ duracao, marcas, trechos: T }));
  // grava por cima do que está no ar: arquivo velho não fica ocupando espaço
  const arquivo = noAr || `${b.user_id}/${nome}-${assinatura}.m4a`;
  if (!soGerar) {
    for (let i = 0; ; i++) {
      const up = await fetch(`${URL_SB}/storage/v1/object/${BALDE}/${arquivo}`, { method: "POST", headers: { ...cab, "content-type": "audio/mp4", "cache-control": "max-age=31536000", "x-upsert": "true" }, body: m4a, signal: AbortSignal.timeout(180_000) }).catch((e) => ({ ok: false, status: 0, text: () => e.message }));
      if (up.ok) break;
      // falha passageira do servidor: espera e manda de novo
      if (i >= 6 || (up.status > 0 && up.status < 500 && up.status !== 429)) throw new Error(`envio ${nome}: ${up.status} ${String(await up.text()).slice(0, 200)}`);
      await dorme(5000 * (i + 1));
    }
  }
  console.log(`  ${nome} · ${T.length} trechos · ${(duracao / 60).toFixed(1)} min · ${(m4a.length / 1e6).toFixed(2)} MB · ${cobrados} caracteres cobrados`);
  return { arquivo, duracao, marcas, assinatura };
}

let feitos = 0;
for (const b of blocos) {
  voz = vozPedida || VOZ_DA_MATERIA[b.materia_id] || "Charon";
  const T = trechos(b), TI = trechos(b, true), temIdeias = TI.length > T.length;
  const assLei = assinar("v1", T), assIdeias = temIdeias ? assinar("v1i", TI) : null;
  const tinha = soGerar ? undefined : prontos.get(b.id);
  const linha = {};
  if (deNovo || tinha?.assinatura !== assLei) Object.assign(linha, await versao(b, T, assLei, b.id, tinha?.arquivo), { voz });
  if ((deNovo && temIdeias) || (tinha?.ideias ?? null) !== assIdeias) linha.ideias = temIdeias ? await versao(b, TI, assIdeias, `${b.id}.ideias`, tinha?.arquivoIdeias) : null;
  if (!soGerar && Object.keys(linha).length) {
    linha.atualizado_em = new Date().toISOString();
    const url = `${URL_SB}/rest/v1/lei_audios`, h = { ...cab, "content-type": "application/json", Prefer: "return=minimal" };
    const gr = tinha
      ? await fetch(`${url}?bloco_id=eq.${b.id}`, { method: "PATCH", headers: h, body: JSON.stringify(linha) })
      : await fetch(url, { method: "POST", headers: h, body: JSON.stringify([{ bloco_id: b.id, user_id: b.user_id, ...linha }]) });
    if (!gr.ok) throw new Error(`tabela ${b.id}: ${gr.status} ${await gr.text()}`);
  }
  feitos++;
  console.log(`${feitos}/${blocos.length} ${b.id}${Object.keys(linha).length ? "" : " · já estava pronto"}`);
}
console.log(`fim: ${feitos} blocos, ${cobrados} caracteres cobrados nesta rodada`);
