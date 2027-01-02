// Caderno falado: grava a explicação de uma ou mais páginas de um caderno do site e publica. No leitor, a parte
// que a voz explica fica em destaque (src/features/cadernos/useCadernoFalado.tsx).
//   node tools/caderno-audio/gravar.mjs <caderno.html> <roteiro.txt>… [--so-gerar] [--voz Vindemiatrix] [--ritmo 1] [--max 40000]
// Roteiro: "# <id do caderno> <página>" na 1ª linha; "@ 900306 900307 | Nome" abre um trecho (data-b em destaque e
// o nome que aparece no tocador); cada linha de texto é uma fala; "~ 3.5" é uma pausa em segundos; "//" é comentário.
// caderno.html = o HTML de caderno_conteudos, só para conferir se os data-b existem. As gravações ficam em --guardar (por
// padrão, na pasta do roteiro): mudou uma frase, só ela é gravada de novo. Cada linha do roteiro é uma gravação só, e as pausas
// de dentro dela são as da própria voz: esticar essas pausas ficou ruim de ouvir. Precisa de GOOGLE_TTS_KEY no .env.local.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { medir } from "../audio-do-dia/medir.mjs";
import { alinhar, ritmoDe } from "./alinhar.mjs";
import { montar } from "./montar.mjs";
import { criarGravador, dorme, emParalelo } from "../lei-seca/voz.mjs";

const BALDE = "caderno-audios";
/** Segundos entre a voz de uma linha e a da seguinte, e entre um trecho e outro. */
const PAUSA_FALA = 0.7, PAUSA_TRECHO = 1.2;
/** Quantas vezes pedir de novo uma gravação que não ficou boa. */
const VOLTAS = 3;

const args = process.argv.slice(2);
const opcao = (n, v) => { const i = args.indexOf(n); return i < 0 ? v : args.splice(i, 2)[1]; };
const tem = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const voz = opcao("--voz", "Vindemiatrix"), max = Number(opcao("--max", "40000")), ritmo = Number(opcao("--ritmo", "1")), guardar = opcao("--guardar", ""), soGerar = tem("--so-gerar"), soConferir = tem("--conferir");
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
const { gravar, cobrados } = criarGravador({ chave: env.GOOGLE_TTS_KEY, pasta: guardar ? path.resolve(guardar) : pasta, max, ritmo, respiro: true, cheio: true });

// grava, mede e grava de novo o que acabou de repente, saiu corrido ou emendou duas frases sem respirar; fica a melhor
// gravação de cada fala. Nenhuma é cortada nem esticada.
const textos = [...new Set(paginas.flatMap((p) => p.trechos.flatMap((t) => t.falas)).filter((f) => typeof f === "string"))], melhores = new Map();
let sons;
for (let volta = 0; ; volta++) {
  sons = new Map(await emParalelo(textos, 8, async (t) => [t, await gravar(t, voz)]));
  const todas = [...sons.values()].flat(), novas = todas.filter((p) => !melhores.get(p.texto)?.vista.has(p.som.length));
  const medidas = await medir(novas.map((p) => p.som));
  novas.forEach((p, i) => Object.assign(p, medidas[i], { ritmo: ritmoDe(medidas[i].volume, p.texto), emendou: alinhar(medidas[i].volume, 0, 1e9, p.texto).cortes.filter((c) => !c.pausa && /[.!?]/.test(c.fim)).length }));
  const ritmos = [...novas.filter((p) => p.texto.length > 25).map((p) => p.ritmo)].sort((a, b) => a - b);
  const meio = volta ? melhores.meio : (melhores.meio = ritmos[ritmos.length >> 1]);
  for (const p of novas) {
    const fora = p.texto.length > 25 ? Math.abs(p.ritmo / meio - 1) : 0;
    p.nota = (p.sobra <= 0.06 ? 100 : 0) + p.emendou + (fora > 0.18 ? 2 * fora : 0);
    const m = melhores.get(p.texto) ?? { nota: 1e9, vista: new Set() };
    m.vista.add(p.som.length);
    melhores.set(p.texto, p.nota < m.nota ? { ...m, nota: p.nota, som: p.som, arq: p.arq, sobra: p.sobra, emendou: p.emendou, ritmo: p.ritmo } : m);
  }
  const ruins = todas.filter((p) => melhores.get(p.texto).nota > 0.3);
  console.log(`volta ${volta + 1}: ${todas.length} gravações, ritmo ${meio.toFixed(1)} sílabas/s; a refazer: ${ruins.length}`);
  if (!ruins.length || volta >= VOLTAS) {
    for (const p of todas) { const m = melhores.get(p.texto); fs.writeFileSync(m.arq, m.som); p.som = m.som; if (m.nota > 0.3) console.log(`  ${m.sobra <= 0.06 ? "ATENÇÃO, acaba de repente" : m.emendou ? `${m.emendou} ponto sem pausa` : `ritmo ${m.ritmo.toFixed(1)}`}: ${p.texto.slice(0, 90)}`); }
    break;
  }
  for (const p of ruins) fs.rmSync(p.arq, { force: true });
}

// a fila de cada página: o que calar antes de cada gravação
for (const p of paginas) {
  p.fila = [];
  p.trechos.forEach((t, i) => {
    let pausa = i ? PAUSA_TRECHO : 0.35;
    t.primeira = p.fila.length;
    for (const f of t.falas) {
      if (typeof f === "number") { pausa += f; continue; }
      for (const { som, texto } of sons.get(f)) { p.fila.push({ pausa, som, texto }); pausa = PAUSA_FALA; }
    }
  });
}
const prontas = await montar(paginas.map(({ fila }) => ({ fila, fim: 1.4 })));
paginas.forEach((p, n) => {
  const { m4a, duracao, lugares } = prontas[n], c2 = (v) => Math.round(v * 100) / 100;
  Object.assign(p, { m4a, duracao });
  p.marcas = p.trechos.map((t, i) => ({ ini: i ? c2(lugares[t.primeira][0] - 0.3) : 0, b: t.b, nome: t.nome }));
  // falas = [início, fim, texto]: a aula animada (tools/caderno-video) anda por elas
  const falas = p.fila.map(({ texto }, i) => [c2(Math.max(0, lugares[i][0] - 0.1)), c2(lugares[i][1] + 0.1), texto]);
  fs.writeFileSync(path.join(pasta, `pag-${String(p.pagina).padStart(2, "0")}.m4a`), m4a);
  fs.writeFileSync(path.join(pasta, `pag-${String(p.pagina).padStart(2, "0")}.json`), JSON.stringify({ caderno_id: p.caderno_id, pagina: p.pagina, duracao, trechos: p.marcas, falas }));
  console.log(`pág. ${p.pagina}: ${Math.floor(duracao / 60)}:${String(Math.round(duracao % 60)).padStart(2, "0")} · ${(m4a.length / 1e6).toFixed(2)} MB`);
});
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
