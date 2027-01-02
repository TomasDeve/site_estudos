// Em que segundo a voz fala cada palavra da página. O começo de cada fala vem da montagem do áudio (pag-NN.json);
// dentro dela, a pontuação é casada com as pausas que o som tem, e as palavras entre duas pausas dividem o tempo.
//   node tools/caderno-video/tempos.mjs <pag-NN.json>      grava tempos-NN.json ao lado: [[início, fim, palavra], …]
import fs from "node:fs";
import path from "node:path";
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

const alto = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.8)], piso = alto * 0.09;
// letras "faladas": vogal dura mais que consoante; sigla soletrada (C M V) pesa como sílaba
const peso = (p) => (/^[A-Z]$/.test(p) ? 3.2 : [...p.toLowerCase()].reduce((s, l) => s + (/[aeiouáéíóúâêôãõà]/.test(l) ? 1.25 : /[a-zç]/.test(l) ? 0.8 : 0), 0) + 0.5);
const saida = [];
let semPausa = 0;
for (const [ini, fim, texto] of pag.falas) {
  let a = Math.round(ini * 100), z = Math.min(v.length, Math.round(fim * 100));
  while (a < z && v[a] < piso) a++;
  while (z > a && v[z - 1] < piso) z--;
  const pedacos = texto.split(/(?<=[,.;:!?])\s+/).map((s) => s.split(/\s+/));
  const pesos = pedacos.map((s) => s.reduce((x, p) => x + peso(p), 0));
  // pausas de verdade dentro da fala: 60 ms ou mais abaixo do piso
  const pausas = [];
  for (let k = a; k < z; k++) if (v[k] < piso) { let f = k; while (f < z && v[f] < piso) f++; if (f - k >= 6) pausas.push([k, f]); k = f; }
  // casa cada ponto/vírgula com uma pausa, em ordem: perto de onde ela deveria cair e, de preferência, longa
  const calado = pausas.reduce((s, [x, y]) => s + y - x, 0), porPeso = (z - a - calado) / pesos.reduce((s, x) => s + x, 0);
  const falado = (k) => { let s = k - a; for (const [x, y] of pausas) if (x < k) s -= Math.min(y, k) - x; return s; };
  const M = pedacos.length - 1, N = pausas.length, INF = 1e9;
  const ac = pesos.slice(0, -1).reduce((l, x) => [...l, (l.at(-1) ?? 0) + x * porPeso], []);
  const custo = (m, n) => Math.abs(falado(pausas[n][0]) - ac[m]) - Math.min(60, pausas[n][1] - pausas[n][0]) * 0.9;
  const T = Array.from({ length: M + 1 }, () => Array(N + 1).fill(INF)), veio = Array.from({ length: M + 1 }, () => Array(N + 1).fill(0));
  for (let n = 0; n <= N; n++) T[0][n] = 0;
  for (let m = 1; m <= M; m++) for (let n = 0; n <= N; n++) {
    T[m][n] = T[m - 1][n] + 45; veio[m][n] = 2; // pontuação sem pausa
    if (n && T[m][n - 1] < T[m][n]) { T[m][n] = T[m][n - 1]; veio[m][n] = 1; }
    if (n && T[m - 1][n - 1] + custo(m - 1, n - 1) < T[m][n]) { T[m][n] = T[m - 1][n - 1] + custo(m - 1, n - 1); veio[m][n] = 3; }
  }
  const casou = Array(M).fill(null);
  for (let m = M, n = N; m > 0; ) { const q = veio[m][n]; if (q === 3) { casou[--m] = pausas[--n]; } else if (q === 1) n--; else m--; }
  // cortes: [fim do pedaço, começo do próximo]; sem pausa, divide pelo peso entre os vizinhos que casaram
  let de = 0, comeco = a;
  while (de < pedacos.length) {
    let ate = de;
    while (ate < M && !casou[ate]) ate++;
    semPausa += ate - de;
    const termina = ate < M ? casou[ate][0] : z, tudo = pesos.slice(de, ate + 1).reduce((s, x) => s + x, 0);
    let x = comeco;
    for (const p of pedacos.slice(de, ate + 1).flat()) { const d = ((termina - comeco) * peso(p)) / tudo; saida.push([Math.round(x) / 100, Math.round(x + d) / 100, p]); x += d; }
    comeco = ate < M ? casou[ate][1] : z;
    de = ate + 1;
  }
}
const out = arq.replace(/pag-(\d+)\.json$/, "tempos-$1.json");
fs.writeFileSync(out, JSON.stringify(saida));
const marcas = pag.falas.reduce((s, f) => s + f[2].split(/(?<=[,.;:!?])\s+/).length - 1, 0);
console.log(`${saida.length} palavras · ${marcas} pausas de pontuação, ${semPausa} sem pausa no som → ${path.basename(out)}`);
