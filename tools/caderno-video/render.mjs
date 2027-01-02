// Gera o vídeo de uma aula do caderno (a mesma que o site desenha ao vivo): desenha cada quadro, codifica no próprio
// Chrome e junta com a voz num MP4 comum (H.264 + AAC). <desenho> = nome em src/features/cadernos/aula/paginas.
//   node tools/caderno-video/render.mjs <pag-NN.json> <desenho>             o vídeo inteiro → pag-NN.mp4 ao lado
//   node tools/caderno-video/render.mjs <pag-NN.json> <desenho> --quadros 3,12.5,40 --para <pasta>     só fotos desses segundos
// Precisa do pag-NN.json/.m4a (gravar.mjs --so-gerar) e do tempos-NN.json (tempos.mjs).
import fs from "node:fs";
import path from "node:path";
import { abrirChrome } from "./chrome.mjs";
import { montarMp4 } from "./mp4.mjs";

const args = process.argv.slice(2);
const opcao = (n, v) => { const i = args.indexOf(n); return i < 0 ? v : args.splice(i, 2)[1]; };
const quadros = opcao("--quadros"), para = opcao("--para", "."), escala = Number(opcao("--escala", "1.5")), fps = Number(opcao("--fps", "30")), partes = Number(opcao("--partes", "2")), kbps = Number(opcao("--kbps", "1500"));
const arq = path.resolve(args[0]), desenho = args[1], pag = JSON.parse(fs.readFileSync(arq, "utf8"));
const rotas = { "/pag.json": arq, "/tempos.json": arq.replace(/pag-(\d+)/, "tempos-$1"), "/som.m4a": arq.replace(/\.json$/, ".m4a") };
if (!desenho) throw new Error("uso: node render.mjs <pag-NN.json> <desenho, ex.: contabilidade-11>");
const PREPARA = `(async () => {
  const letra = new FontFace("Plus Jakarta Sans Variable", "url(/letra.woff2)", { weight: "200 800" });
  document.fonts.add(await letra.load());
  const [motor, pagina, pag, tempos] = await Promise.all([import("/motor.js"), import("/paginas/${desenho}.js"), fetch("/pag.json").then((r) => r.json()), fetch("/tempos.json").then((r) => r.json())]);
  const tela = new OffscreenCanvas(Math.round(motor.L * ${escala}), Math.round(motor.A * ${escala})), c = tela.getContext("2d", { alpha: false });
  motor.usarCanvas(c);
  await motor.carregarIcones();
  const { desenhar } = motor.montarPagina(pag, tempos, pagina.cenas);
  window.quadro = (t) => { c.setTransform(${escala}, 0, 0, ${escala}, 0, 0); desenhar(t); return tela; };
  return true;
})()`;

if (quadros) {
  const c = await abrirChrome(rotas, (nome, b) => fs.writeFileSync(path.join(para, path.basename(nome)), b));
  try {
    await c.roda(PREPARA);
    fs.mkdirSync(para, { recursive: true });
    for (const t of quadros.split(",").map(Number)) await c.roda(`(async () => { const b = await quadro(${t}).convertToBlob({ type: "image/png" }); await fetch("/q-${String(t).replace(".", "_").padStart(5, "0")}.png", { method: "POST", body: b }); })()`);
    console.log(`${quadros.split(",").length} quadros em ${para}`);
  } finally { await c.fechar(); }
  process.exit(0);
}

const total = Math.ceil(pag.duracao * fps), ini = Date.now();
// cada Chrome faz um pedaço do vídeo, começando por um quadro inteiro; depois é só emendar
const pedacos = await Promise.all(Array.from({ length: partes }, async (_, i) => {
  const de = Math.round((total * i) / partes), ate = Math.round((total * (i + 1)) / partes), lotes = [];
  const c = await abrirChrome(rotas, (nome, b) => lotes.push([Number(nome.slice(1)), b]));
  try {
    await c.roda(PREPARA);
    const r = await c.roda(`(async () => {
      let desc, n = 0, lote = [], bytes = 0, erro;
      const envios = [];
      const manda = () => { if (lote.length) envios.push(fetch("/" + n++, { method: "POST", body: new Blob(lote) })); lote = []; bytes = 0; };
      const tam = [], chave = [];
      const enc = new VideoEncoder({ error: (e) => { erro = e; }, output: (k, m) => {
        if (m?.decoderConfig?.description) desc ??= Array.from(new Uint8Array(m.decoderConfig.description));
        const b = new Uint8Array(k.byteLength); k.copyTo(b); lote.push(b); tam.push(b.length); chave.push(k.type === "key" ? 1 : 0); bytes += b.length;
        if (bytes > 4e6) manda();
      } });
      const q0 = quadro(0);
      enc.configure({ codec: "avc1.640028", width: q0.width, height: q0.height, framerate: ${fps}, bitrate: ${kbps * 1000}, bitrateMode: "variable", hardwareAcceleration: "prefer-software", latencyMode: "quality", avc: { format: "avc" } });
      for (let i = ${de}; i < ${ate}; i++) {
        const v = new VideoFrame(quadro(i / ${fps}), { timestamp: Math.round((i - ${de}) * 1e6 / ${fps}), duration: Math.round(1e6 / ${fps}) });
        enc.encode(v, { keyFrame: (i - ${de}) % ${fps * 4} === 0 });
        v.close();
        while (enc.encodeQueueSize > 8 && !erro) await new Promise((r) => setTimeout(r, 2));
        if (erro) throw erro;
      }
      await enc.flush();
      manda();
      await Promise.all(envios);
      return { desc, tam, chave, largura: q0.width, altura: q0.height };
    })()`);
    lotes.sort((a, b) => a[0] - b[0]);
    console.log(`parte ${i + 1}: ${r.tam.length} quadros, ${((Date.now() - ini) / 1000).toFixed(0)} s`);
    return { ...r, dados: Buffer.concat(lotes.map((l) => l[1])) };
  } finally { await c.fechar(); }
}));
// a voz, em AAC (o Opus do site não toca em todo aparelho quando vem dentro de MP4)
const lotes = [];
const c = await abrirChrome(rotas, (_, b) => lotes.push(b));
const voz = await c.roda(`(async () => {
  const som = await new OfflineAudioContext(1, 48000, 48000).decodeAudioData(await (await fetch("/som.m4a")).arrayBuffer());
  const d = som.getChannelData(0), tam = [], out = [];
  let desc;
  const enc = new AudioEncoder({ error: (e) => { throw e; }, output: (k, m) => { if (m?.decoderConfig?.description) desc ??= Array.from(new Uint8Array(m.decoderConfig.description)); const b = new Uint8Array(k.byteLength); k.copyTo(b); out.push(b); tam.push(b.length); } });
  enc.configure({ codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 1, bitrate: 96000 });
  for (let i = 0; i < d.length; i += 48000) { const q = d.slice(i, i + 48000), a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: q.length, numberOfChannels: 1, timestamp: Math.round(i / 0.048), data: q }); enc.encode(a); a.close(); }
  await enc.flush();
  await fetch("/voz", { method: "POST", body: new Blob(out) });
  return { desc, tam };
})()`).finally(() => c.fechar());
const mp4 = montarMp4({ fps, largura: pedacos[0].largura, altura: pedacos[0].altura, avcC: pedacos[0].desc, video: Buffer.concat(pedacos.map((x) => x.dados)), tamV: pedacos.flatMap((x) => x.tam), chave: pedacos.flatMap((x) => x.chave), asc: voz.desc, audio: Buffer.concat(lotes), tamA: voz.tam });
const saida = arq.replace(/\.json$/, ".mp4");
fs.writeFileSync(saida, mp4);
console.log(`${path.basename(saida)}: ${(mp4.length / 1e6).toFixed(1)} MB, ${Math.floor(pag.duracao / 60)}min${Math.round(pag.duracao % 60)}, em ${((Date.now() - ini) / 1000).toFixed(0)} s · mesmos ajustes nas partes: ${pedacos.every((x) => String(x.desc) === String(pedacos[0].desc))}`);
