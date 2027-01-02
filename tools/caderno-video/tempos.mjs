// Em que segundo a voz fala cada palavra da página. O começo de cada fala vem da montagem do áudio (pag-NN.json);
// dentro dela, a pontuação é casada com as pausas que o som tem, e as palavras entre duas pausas dividem o tempo.
//   node tools/caderno-video/tempos.mjs <pag-NN.json>      grava tempos-NN.json ao lado: [[início, fim, palavra], …]
import fs from "node:fs";
import path from "node:path";
import { alinhar, pisoDe } from "../caderno-audio/alinhar.mjs";
import { abrirChrome } from "./chrome.mjs";

const arq = path.resolve(process.argv[2]), pag = JSON.parse(fs.readFileSync(arq, "utf8"));
const c = await abrirChrome({ "/som.m4a": arq.replace(/\.json$/, ".m4a") });
// volume a cada 10 ms
const v = await c.roda(`(async () => {
  const som = await new OfflineAudioContext(1, 24000, 24000).decodeAudioData(await (await fetch("/som.m4a")).arrayBuffer());
  const d = som.getChannelData(0), v = [];
  for (let k = 0; k + 240 <= d.length; k += 240) { let s = 0; for (let j = k; j < k + 240; j++) s += d[j] * d[j]; v.push(Math.round(Math.sqrt(s / 240) * 1e5) / 1e5); }
  return v;
})()`);
await c.fechar();

const piso = pisoDe(v), falas = pag.falas.map(([ini, fim, texto]) => alinhar(v, ini, fim, texto, piso));
const saida = falas.flatMap((f) => f.palavras), cortes = falas.flatMap((f) => f.cortes);
const out = arq.replace(/pag-(\d+)\.json$/, "tempos-$1.json");
fs.writeFileSync(out, JSON.stringify(saida));
console.log(`${saida.length} palavras · ${cortes.length} pausas de pontuação, ${cortes.filter((c) => !c.pausa).length} sem pausa no som → ${path.basename(out)}`);
