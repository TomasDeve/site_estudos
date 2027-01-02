// Caderno falado: grava a explicação de uma ou mais páginas de um caderno do site e publica. No leitor, a parte
// que a voz explica fica em destaque (src/features/cadernos/useCadernoFalado.tsx).
//   node tools/caderno-audio/gravar.mjs <caderno.html> <roteiro.txt>… [--so-gerar] [--voz Vindemiatrix] [--ritmo 0.92] [--max 40000]
// Roteiro: "# <id do caderno> <página>" na 1ª linha; "@ 900306 900307 | Nome" abre um trecho (data-b em destaque e
// o nome que aparece no tocador); cada linha de texto é uma fala; "~ 3.5" é uma pausa em segundos; "//" é comentário.
// caderno.html = o HTML de caderno_conteudos, só para conferir se os data-b existem. A pasta do roteiro guarda as
// gravações: mudou uma frase, só ela é gravada de novo. A voz para pouco entre as frases de uma mesma fala: aqui as
// pausas crescem até o tamanho de PAUSA, sem mexer na entonação (o silêncio entra no meio da pausa que já existe). Precisa de GOOGLE_TTS_KEY no .env.local.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { medir } from "../audio-do-dia/medir.mjs";
import { montarM4a, SEGUNDOS_POR_PACOTE, SILENCIO } from "../lei-seca/opus.mjs";
import { alinhar, ritmoDe } from "./alinhar.mjs";
import { criarGravador, dorme, emParalelo } from "../lei-seca/voz.mjs";

const BALDE = "caderno-audios";
const PAUSA_FALA = 0.5, PAUSA_TRECHO = 1;
/** Segundos de silêncio depois de cada pontuação dentro da fala; a pergunta pede tempo para pensar. */
const PAUSA = { ".": 0.55, "!": 0.55, "?": 0.8, ":": 0.38, ";": 0.38 };

const args = process.argv.slice(2);
const opcao = (n, v) => { const i = args.indexOf(n); return i < 0 ? v : args.splice(i, 2)[1]; };
const tem = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const voz = opcao("--voz", "Vindemiatrix"), max = Number(opcao("--max", "40000")), ritmo = Number(opcao("--ritmo", "0.92")), soGerar = tem("--so-gerar"), soConferir = tem("--conferir");
const [htmlDoCaderno, ...arquivos] = args;
if (!arquivos.length) throw new Error("uso: node gravar.mjs <caderno.html> <roteiro.txt>… [--conferir | --so-gerar] [--voz nome]");

/** Lê o roteiro e confere o que dá para conferir sem gravar. */
const html = fs.readFileSync(htmlDoCaderno, "utf8");
function ler(arquivo) {
  const roteiro = fs.readFileSync(arquivo, "utf8").replace(/\r/g, "");
  const erros = [], trechos = [];
  let cab;
  roteiro.split("\n").forEach((crua, i) => {
    const l = crua.trim();
    const erro = (m) => erros.push(`${path.basename(arquivo)}:${i + 1} ${m}`);
    if (!l || l.startsWith("//")) return;
    if (l.startsWith("#")) return void (cab = l.match(/^# ([0-9a-f-]{36}) (\d+)$/));
    if (l.startsWith("@")) {
      const m = l.match(/^@ ([\d ]+)\| (.+)$/);
      if (!m) return erro("trecho sem data-b ou sem nome");
      const b = m[1].trim().split(/\s+/).map(Number);
      for (const x of b) if (!html.includes(`data-b="${x}"`)) erro(`data-b ${x} não existe no caderno`);
      return void trechos.push({ b, nome: m[2].trim(), falas: [] });
    }
    if (!trechos.length) return erro("fala antes do primeiro trecho");
    const pausa = l.match(/^~ ([\d.]+)$/);
    if (!pausa && /[\d%$=÷×−+*_~<>[\]]/.test(l)) erro(`número ou símbolo na fala (escreva por extenso): ${l.match(/.{0,15}[\d%$=÷×−+*_~<>[\]].{0,10}/)[0]}`);
    if (!pausa && !/[.!?]$/.test(l)) erro(`fala sem ponto no fim: ${l.slice(-40)}`);
    for (const f of pausa ? [] : l.split(/(?<=[.!?])\s+/)) if (f.length > 300) erro(`frase de ${f.length} letras: ${f.slice(0, 50)}`);
    trechos.at(-1).falas.push(pausa ? Number(pausa[1]) : l);
  });
  if (!cab) erros.push(`${path.basename(arquivo)}: falta "# <id do caderno> <página>"`);
  for (const t of trechos) if (!t.falas.some((f) => typeof f === "string")) erros.push(`${path.basename(arquivo)}: trecho sem fala: ${t.nome}`);
  return { arquivo, roteiro, erros, trechos, caderno_id: cab?.[1], pagina: Number(cab?.[2]) };
}
const paginas = arquivos.map(ler);
const erros = paginas.flatMap((p) => p.erros);
if (erros.length) { console.log(erros.join("\n")); process.exit(1); }
const letras = (p) => p.trechos.flatMap((t) => t.falas).filter((f) => typeof f === "string").join("").length;
for (const p of paginas) console.log(`pág. ${p.pagina}: ${p.trechos.length} trechos, ${letras(p)} letras (~${(letras(p) / 780).toFixed(1)} min)`);
if (soConferir) process.exit(0);

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = Object.fromEntries(
  fs.readFileSync(path.join(raiz, ".env.local"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);
const pasta = path.dirname(path.resolve(arquivos[0]));
const { gravar, cobrados } = criarGravador({ chave: env.GOOGLE_TTS_KEY, pasta, max, ritmo, respiro: true });

// grava, mede e grava de novo o que acabou de repente ou saiu corrido; no fim fica a melhor gravação de cada frase.
// Onde a voz emendou duas frases sem parar, elas passam a ser gravadas separadas, com a pausa no meio.
const textos = [...new Set(paginas.flatMap((p) => p.trechos.flatMap((t) => t.falas)).filter((f) => typeof f === "string"))];
const partes = new Map(textos.map((t) => [t, [t]])), melhores = new Map();
let sons, ruins = [];
for (let volta = 0; ; volta++) {
  sons = new Map(await emParalelo([...new Set([...partes.values()].flat())], 8, async (t) => [t, await gravar(t, voz)]));
  const todas = [...sons.values()].flat();
  const medidas = await medir(todas.map((p) => montarM4a(p.pac, p.preskip)));
  todas.forEach((p, i) => Object.assign(p, medidas[i], { ritmo: ritmoDe(medidas[i].volume, p.texto) }));
  const ritmos = todas.filter((p) => p.texto.length > 25).map((p) => p.ritmo).sort((a, b) => a - b), meio = ritmos[ritmos.length >> 1];
  for (const p of todas) {
    p.estranha = p.texto.length > 25 && (p.ritmo > meio * 1.18 || p.ritmo < meio * 0.7);
    p.nota = (p.sobra <= 0.06 ? 100 : 0) + Math.abs(p.ritmo / meio - 1);
    const m = melhores.get(p.arq);
    if (!m || p.nota < m.nota) melhores.set(p.arq, { nota: p.nota, som: fs.readFileSync(p.arq) });
  }
  ruins = todas.filter((p) => p.sobra <= 0.06 || (p.estranha && volta < 3));
  let dividiu = 0;
  for (const [t, pedacos] of partes) {
    const novos = pedacos.flatMap((x) => {
      const corte = sons.get(x).length === 1 && alinhar(sons.get(x)[0].volume, 0, 1e9, x).cortes.findIndex((c) => !c.pausa && /[.!?]/.test(c.fim));
      if (corte === false || corte < 0) return [x];
      dividiu++;
      const q = x.split(/(?<=[,.;:!?])\s+/);
      return [q.slice(0, corte + 1).join(" "), q.slice(corte + 1).join(" ")];
    });
    partes.set(t, novos);
  }
  console.log(`volta ${volta + 1}: ${todas.length} gravações, ${todas.filter((p) => p.sobra <= 0.06).length} cortadas no fim, ${todas.filter((p) => p.estranha).length} fora do ritmo (${meio.toFixed(1)} sílabas/s), ${dividiu} emendadas`);
  if (volta >= 6 || (!ruins.length && !dividiu)) { for (const p of todas.filter((x) => x.estranha)) console.log(`  ritmo ${p.ritmo.toFixed(1)}: ${p.texto.slice(0, 90)}`); break; }
  // na última volta do ritmo, devolve a melhor das gravações em vez de pedir outra
  for (const p of ruins) if (volta === 2 && p.sobra > 0.06) fs.writeFileSync(p.arq, melhores.get(p.arq).som); else if (volta < 2 || p.sobra <= 0.06) fs.rmSync(p.arq, { force: true });
  if (volta >= 3 && !ruins.length && !dividiu) break;
}
for (const p of ruins) console.log(`  ATENÇÃO, ficou cortada: ${p.texto.slice(-70)}`);
// as pausas da pontuação: do fim para o começo, para os lugares não mudarem
let alongadas = 0;
for (const p of new Set([...sons.values()].flat())) {
  p.entra = [];
  for (const { fim, pausa } of alinhar(p.volume, 0, 1e9, p.texto).cortes) {
    if (!PAUSA[fim] || !pausa) continue;
    const falta = Math.round((PAUSA[fim] - (pausa[1] - pausa[0]) / 100) / SEGUNDOS_POR_PACOTE);
    if (falta > 0) { p.entra.push([Math.round(((pausa[0] + pausa[1]) / 200 + p.preskip / 48000) / SEGUNDOS_POR_PACOTE), falta]); alongadas++; }
  }
}
console.log(`${alongadas} pausas alongadas`);
for (const p of new Set([...sons.values()].flat())) p.pac = p.pac.slice(0, p.pac.length - Math.max(0, Math.floor((p.sobra - 0.12) / SEGUNDOS_POR_PACOTE)));
for (const p of new Set([...sons.values()].flat())) for (const [onde, n] of p.entra.reverse()) p.pac = [...p.pac.slice(0, onde), ...Array(n).fill(SILENCIO), ...p.pac.slice(onde)];

for (const p of paginas) {
  const pac = []; // falas = [início, fim, texto]: o vídeo da página (tools/caderno-video) anda por elas
  const falas = [];
  let preskip = 312;
  const calar = (s) => { for (let k = 0; k < Math.round(s / SEGUNDOS_POR_PACOTE); k++) pac.push(SILENCIO); };
  p.marcas = p.trechos.map((t, i) => {
    calar(i ? PAUSA_TRECHO : 0.3);
    const ini = i ? Math.round((pac.length * SEGUNDOS_POR_PACOTE - 0.15) * 100) / 100 : 0;
    t.falas.forEach((f, k) => {
      if (typeof f === "number") return calar(f);
      if (typeof t.falas[k - 1] === "string") calar(PAUSA_FALA);
      const lista = partes.get(f).flatMap((x, i, l) => sons.get(x).map((som, j, m) => ({ som, calado: i < l.length - 1 && j === m.length - 1 ? PAUSA[x.at(-1)] - 0.2 : 0 })));
      for (const { som: parte, calado } of lista) {
        const comeca = pac.length * SEGUNDOS_POR_PACOTE;
        pac.push(...parte.pac);
        preskip = parte.preskip;
        falas.push([comeca, pac.length * SEGUNDOS_POR_PACOTE, parte.texto].map((v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)));
        if (calado) calar(calado);
      }
    });
    return { ini, b: t.b, nome: t.nome };
  });
  calar(1.2);
  p.m4a = montarM4a(pac, preskip);
  p.duracao = Math.round(pac.length * SEGUNDOS_POR_PACOTE * 100) / 100;
  fs.writeFileSync(path.join(pasta, `pag-${String(p.pagina).padStart(2, "0")}.m4a`), p.m4a);
  fs.writeFileSync(path.join(pasta, `pag-${String(p.pagina).padStart(2, "0")}.json`), JSON.stringify({ caderno_id: p.caderno_id, pagina: p.pagina, duracao: p.duracao, trechos: p.marcas, falas }));
  console.log(`pág. ${p.pagina}: ${Math.floor(p.duracao / 60)}:${String(Math.round(p.duracao % 60)).padStart(2, "0")} · ${(p.m4a.length / 1e6).toFixed(2)} MB`);
}
console.log(`${voz} · ${cobrados()} letras cobradas agora`);
if (soGerar) process.exit(0);

const URL_SB = env.VITE_SUPABASE_URL, SB = env.SUPABASE_SERVICE_ROLE_KEY;
const json = { "content-type": "application/json" };
async function sb(caminho, opcoes = {}) {
  for (let i = 0; ; i++) {
    const r = await fetch(`${URL_SB}${caminho}`, { ...opcoes, headers: { apikey: SB, Authorization: `Bearer ${SB}`, ...opcoes.headers } });
    if (r.ok) return r;
    if (i >= 4 || (r.status < 500 && r.status !== 429)) throw new Error(`${caminho.split("?")[0]}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    await dorme(3000 * (i + 1));
  }
}
for (const p of paginas) {
  const filtro = `caderno_id=eq.${p.caderno_id}&pagina=eq.${p.pagina}`;
  const [{ user_id }] = await (await sb(`/rest/v1/caderno_conteudos?select=user_id&caderno_id=eq.${p.caderno_id}`)).json();
  const [velho] = await (await sb(`/rest/v1/caderno_audios?select=arquivo&${filtro}`)).json();
  // a hora no nome: página regravada não pode sair do cache do navegador
  const arquivo = `${user_id}/${p.caderno_id.slice(0, 8)}-${String(p.pagina).padStart(2, "0")}-${Date.now().toString(36)}.m4a`;
  await sb(`/storage/v1/object/${BALDE}/${arquivo}`, { method: "POST", headers: { "content-type": "audio/mp4", "cache-control": "max-age=31536000" }, body: p.m4a });
  await sb("/rest/v1/caderno_audios?on_conflict=caderno_id,pagina", {
    method: "POST",
    headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ caderno_id: p.caderno_id, pagina: p.pagina, user_id, voz, arquivo, duracao: p.duracao, trechos: p.marcas, roteiro: p.roteiro, atualizado_em: new Date().toISOString() }]),
  });
  if (velho) await sb(`/storage/v1/object/${BALDE}`, { method: "DELETE", headers: json, body: JSON.stringify({ prefixes: [velho.arquivo] }) });
  console.log(`pág. ${p.pagina} no site`);
}
