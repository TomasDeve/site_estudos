// Junta as gravações de uma página num som só, sem emenda que se ouça: as gravações vêm sem compressão (WAV), cada uma
// começa e termina se apagando aos poucos no próprio chiado, e o conjunto é comprimido de uma vez (Opus, no Chrome).
// Nada entra no meio de uma fala: colar silêncio ali fazia a voz sumir de golpe (era o que se ouvia como corte).
import { montarM4a, SEGUNDOS_POR_PACOTE } from "../lei-seca/opus.mjs";
import { abrirChrome } from "../caderno-video/chrome.mjs";

const BITS = 48000;
// roda na página: fila = [[pausa antes, em segundos, ou null], nº da gravação]
const JUNTAR = `window.juntar = async (fila, fim) => {
  const H = 48000, J = 480, pecas = [];
  for (const [pausa, n] of fila) {
    const d = (await new OfflineAudioContext(1, H, H).decodeAudioData(await (await fetch("/v" + n)).arrayBuffer())).getChannelData(0), v = [];
    for (let k = 0; k + J <= d.length; k += J) { let s = 0; for (let j = k; j < k + J; j++) s += d[j] * d[j]; v.push(Math.sqrt(s / J)); }
    const alto = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.8)], piso = alto * 0.05;
    let a = 0, z = v.length - 1;
    while (a < z && v[a] < piso) a++;
    while (z > a && v[z] < piso) z--;
    const som = v.filter((x) => x > alto * 0.25), forca = Math.sqrt(som.reduce((s, x) => s + x * x, 0) / som.length);
    pecas.push({ pausa, d, forca, a: a * J, z: Math.min(d.length, (z + 1) * J) });
  }
  // todas no mesmo volume, sem exagero
  const meio = pecas.map((p) => p.forca).sort((a, b) => a - b)[pecas.length >> 1];
  let t = 0;
  for (const p of pecas) { p.t = t + Math.round(p.pausa * H); t = p.t + p.z - p.a; p.ganho = Math.min(1.25, Math.max(0.8, meio / p.forca)); }
  const tudo = new Float32Array(t + Math.round(fim * H));
  for (const p of pecas) {
    const de = Math.max(0, p.a - 0.14 * H, p.a - p.t), ate = Math.min(p.d.length, p.z + 0.42 * H), entra = 0.05 * H, sai = Math.max(1, Math.min(0.3 * H, ate - p.z));
    for (let k = Math.round(de); k < ate; k++) {
      const e = Math.min(1, (k - de) / entra), s = k > ate - sai ? 0.5 + 0.5 * Math.cos((Math.PI * (k - ate + sai)) / sai) : 1, o = p.t + k - p.a;
      if (o >= 0 && o < tudo.length) tudo[o] += p.d[k] * p.ganho * Math.min(1, e) * s;
    }
  }
  // folga para não estourar
  let pico = 0;
  for (const x of tudo) pico = Math.max(pico, Math.abs(x));
  const g = 0.84 / pico;
  for (let k = 0; k < tudo.length; k++) tudo[k] *= g;
  const pac = [];
  let preskip = 312, erro;
  const enc = new AudioEncoder({ error: (e) => (erro = e), output: (k, m) => { const q = m?.decoderConfig?.description; if (q) preskip = new DataView(q.buffer ?? q, q.byteOffset ?? 0).getUint16(10, true); const b = new Uint8Array(k.byteLength); k.copyTo(b); pac.push(b); } });
  enc.configure({ codec: "opus", sampleRate: H, numberOfChannels: 1, bitrate: ${BITS}, opus: { frameDuration: 20000 } });
  for (let k = 0; k < tudo.length; k += H) { const parte = tudo.slice(k, k + H); const som = new AudioData({ format: "f32-planar", sampleRate: H, numberOfFrames: parte.length, numberOfChannels: 1, timestamp: Math.round((k / H) * 1e6), data: parte }); enc.encode(som); som.close(); }
  await enc.flush();
  if (erro) throw erro;
  await fetch("/pacotes", { method: "POST", body: new Blob(pac) });
  return { preskip, tam: pac.map((b) => b.length), lugares: pecas.map((p) => [p.t / H, (p.t + p.z - p.a) / H]) };
}; true`;

/**
 * paginas = [{ fila: [{ pausa, som: Buffer do WAV }…], fim }] → [{ m4a, duracao, lugares: [[início, fim da voz]…] }].
 * `pausa` = segundos de silêncio antes da gravação, contados do fim da voz anterior; `fim` = o que sobra depois da última.
 */
export async function montar(paginas) {
  const rotas = {}, filas = paginas.map(({ fila }) => fila.map(({ pausa, som }) => { const n = Object.keys(rotas).length; rotas[`/v${n}`] = som; return [pausa, n]; }));
  let corpo;
  const c = await abrirChrome(rotas, (_, b) => (corpo = b));
  try {
    await c.roda(JUNTAR);
    const out = [];
    for (const [i, fila] of filas.entries()) {
      const r = await c.roda(`juntar(${JSON.stringify(fila)}, ${paginas[i].fim})`), pac = [];
      let k = 0;
      for (const n of r.tam) pac.push(corpo.subarray(k, (k += n)));
      out.push({ m4a: montarM4a(pac, r.preskip), duracao: Math.round(pac.length * SEGUNDOS_POR_PACOTE * 100) / 100, lugares: r.lugares });
    }
    return out;
  } finally {
    await c.fechar();
  }
}
