// Mede gravações no Chrome (o mesmo motor que toca no site): duração, silêncio que sobra no fim e se o som
// acaba de repente, ainda alto (a voz do Google às vezes para antes da hora e perde a última sílaba).
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

// roda dentro da página: volume a cada 10 ms; "fala" é o que passa de 6% do volume alto do trecho
const MEDIR = `window.medir = async (i) => {
  const som = await new OfflineAudioContext(1, 24000, 24000).decodeAudioData(await (await fetch("/" + i)).arrayBuffer());
  const d = som.getChannelData(0), J = 240, v = [];
  for (let k = 0; k + J <= d.length; k += J) { let s = 0; for (let j = k; j < k + J; j++) s += d[j] * d[j]; v.push(Math.sqrt(s / J)); }
  const alto = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.8)], piso = alto * 0.06;
  let u = v.length - 1;
  while (u > 0 && v[u] < piso) u--;
  return { duracao: som.duration, sobra: (v.length - 1 - u) / 100, volume: v.map((x) => Math.round(x * 1e5) / 1e5) };
}; true`;

/** sons = [Buffer de um arquivo de áudio, …] → [{ duracao, sobra, volume: [a cada 10 ms] }, …] */
export async function medir(sons) {
  const srv = http.createServer((q, r) => {
    const b = q.url === "/" ? null : sons[Number(q.url.slice(1))];
    r.writeHead(b ? 200 : q.url === "/" ? 200 : 404, { "content-type": b ? "audio/mp4" : "text/html" });
    r.end(b ?? "<body>ok");
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "medir-audio-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "--no-first-run", "--mute-audio", base], { stdio: "ignore" });
  try {
    let ws;
    for (let i = 0; i < 100 && !ws; i++) {
      await dorme(150);
      try {
        const porta = fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0];
        ws = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((x) => x.type === "page" && x.url.startsWith(base))?.webSocketDebuggerUrl;
      } catch { /* o Chrome ainda está abrindo */ }
    }
    if (!ws) throw new Error("O Chrome não abriu para medir o áudio.");
    const s = new WebSocket(ws);
    await new Promise((r) => (s.onopen = r));
    let id = 0;
    const espera = new Map();
    s.onmessage = (e) => { const m = JSON.parse(e.data); espera.get(m.id)?.(m.result); espera.delete(m.id); };
    const roda = (expression) => new Promise((ok, erro) => {
      espera.set(++id, (r) => (r.exceptionDetails ? erro(new Error(r.exceptionDetails.exception?.description)) : ok(r.result.value)));
      s.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    for (let i = 0; i < 60 && !(await roda(`document.readyState === "complete" && location.href.startsWith("${base}")`)); i++) await dorme(100);
    await roda(MEDIR);
    const out = Array(sons.length);
    let k = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (k < sons.length) { const i = k++; out[i] = await roda(`medir(${i})`); } }));
    s.close();
    return out;
  } finally {
    chrome.kill();
    srv.close();
    await dorme(300);
    try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* o Chrome ainda solta os arquivos */ }
  }
}
