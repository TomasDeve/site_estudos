// A voz do Google (Chirp 3 HD): manda o texto e devolve os pacotes de áudio, prontos para emendar.
// Usada pela Lei seca (audio.mjs) e pelo áudio do dia (tools/audio-do-dia/gravar.mjs).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { dividir, LIMITE } from "./dividir.mjs";
import { pacotesOgg, SEGUNDOS_POR_PACOTE } from "./opus.mjs";

export const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

export async function emParalelo(lista, n, f) {
  const out = Array(lista.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < lista.length) { const k = i++; out[k] = await f(lista[k]); } }));
  return out;
}

/** Onde fica guardada a gravação de um texto: repetir o mesmo texto não paga de novo. */
export const arquivoDoTrecho = (pasta, voz, texto, tipo = "ogg") => path.join(pasta, "trechos", `${createHash("sha1").update(`${voz}|${texto}`).digest("hex")}.${tipo}`);

/**
 * Quem grava: { gravar(texto, voz), cobrados() }. `max` é a trava de caracteres cobrados.
 * `ritmo` 0.9 = fala 10% mais devagar. `cheio` traz o som sem compressão (WAV, no campo `som`) em vez dos pacotes. `respiro` pede uma pausa no fim: sem ela, muita gravação para de repente, com a última sílaba ainda soando.
 */
export function criarGravador({ chave: TTS, pasta, max, respiro = false, ritmo = 1, cheio = false }) {
  const pedido = (texto) => (respiro ? `${texto} [pause]` : texto);
  fs.mkdirSync(path.join(pasta, "trechos"), { recursive: true });
  // 200 pedidos por minuto é o limite da voz; fica um pouco abaixo
  let vez = 0, cobrados = 0;
  async function esperarVez() {
    const agora = Date.now();
    vez = Math.max(vez + 340, agora);
    if (vez > agora) await dorme(vez - agora);
  }
  async function pedir(texto, voz) {
    for (let i = 0; ; i++) {
      await esperarVez();
      if (cobrados + texto.length > max) throw new Error(`Trava: passaria de ${max} caracteres.`);
      let r;
      try {
        r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
          method: "POST",
          headers: { "content-type": "application/json", "X-Goog-Api-Key": TTS },
          body: JSON.stringify({ input: respiro ? { markup: pedido(texto) } : { text: texto }, voice: { languageCode: "pt-BR", name: `pt-BR-Chirp3-HD-${voz}` }, audioConfig: { audioEncoding: cheio ? "LINEAR16" : "OGG_OPUS", ...(ritmo === 1 ? {} : { speakingRate: ritmo }) } }),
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
  async function gravarParte(texto, voz, limite = LIMITE) {
    const arq = arquivoDoTrecho(pasta, ritmo === 1 ? voz : `${voz}@${ritmo}`, pedido(texto), cheio ? "wav" : "ogg");
    const som = fs.existsSync(arq) ? fs.readFileSync(arq) : await pedir(texto, voz);
    if (som && !fs.existsSync(arq)) fs.writeFileSync(arq, som);
    const p = som && (cheio ? { som, segundos: (som.length - 44) / 48000 } : pacotesOgg(som));
    const frase = Math.max(...texto.split(/(?<=[.!?])\s+/).map((f) => f.length));
    if (p && (p.segundos ?? p.pac.length * SEGUNDOS_POR_PACOTE) - (texto.length - frase) / 12.5 < 29.5) return [{ ...p, arq, texto }];
    const menores = dividir(texto, Math.min(limite, frase) * 0.7);
    if (menores.length < 2) throw new Error(`Frase longa sem pausa: ${texto.slice(0, 80)}`);
    return (await emParalelo(menores, 2, (x) => gravarParte(x, voz, limite * 0.7))).flat();
  }
  /** Pacotes de um trecho, uma lista por gravação. */
  const gravar = async (texto, voz) => (await emParalelo(dividir(texto), 2, (x) => gravarParte(x, voz))).flat();
  return { gravar, cobrados: () => cobrados };
}
