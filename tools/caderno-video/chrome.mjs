// Um Chrome sem janela, só para este trabalho: serve o desenho das aulas (e o que for passado em `rotas`) e roda
// JavaScript na página. Usado para medir o áudio (tempos.mjs) e para desenhar e codificar o vídeo (render.mjs).
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TIPOS = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html; charset=utf-8", ".m4a": "audio/mp4", ".json": "application/json" };
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const raiz = path.join(import.meta.dirname, "../..");
const aulas = path.join(raiz, "src/features/cadernos/aula");
/** a letra das aulas é a do site */
const LETRA = { "/letra.woff2": path.join(raiz, "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2") };

/** rotas = { "/audio": Buffer | "caminho do arquivo" }; aoReceber(nome, Buffer) recebe o que a página manda por POST. */
export async function abrirChrome(rotas = {}, aoReceber = () => {}) {
  rotas = { ...LETRA, ...rotas };
  const srv = http.createServer((q, r) => {
    const nome = decodeURIComponent(q.url.split("?")[0]);
    if (q.method === "POST") {
      const partes = [];
      q.on("data", (d) => partes.push(d));
      q.on("end", () => { aoReceber(nome, Buffer.concat(partes)); r.writeHead(204); r.end(); });
      return;
    }
    const arq = typeof rotas[nome] === "string" ? rotas[nome] : path.join(aulas, nome);
    const corpo = Buffer.isBuffer(rotas[nome]) ? rotas[nome] : nome === "/" ? Buffer.from("<!doctype html><meta charset=utf-8><body>") : fs.existsSync(arq) && fs.statSync(arq).isFile() ? fs.readFileSync(arq) : null;
    r.writeHead(corpo ? 200 : 404, { "content-type": nome === "/" ? TIPOS[".html"] : TIPOS[path.extname(arq)] ?? "application/octet-stream", "cache-control": "no-store" });
    r.end(corpo);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "caderno-video-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "--no-first-run", "--mute-audio", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", base], { stdio: "ignore" });
  const fechar = async () => {
    chrome.kill();
    srv.close();
    await dorme(400);
    try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* o Chrome ainda solta os arquivos */ }
  };
  try {
    let ws;
    for (let i = 0; i < 100 && !ws; i++) {
      await dorme(150);
      try {
        const porta = fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0];
        ws = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((x) => x.type === "page" && x.url.startsWith(base))?.webSocketDebuggerUrl;
      } catch { /* o Chrome ainda está abrindo */ }
    }
    if (!ws) throw new Error("O Chrome não abriu.");
    const s = new WebSocket(ws);
    await new Promise((r) => (s.onopen = r));
    let id = 0;
    const espera = new Map();
    s.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === "Runtime.consoleAPICalled") console.log("  [página]", ...m.params.args.map((a) => a.value ?? a.description)); espera.get(m.id)?.(m.result); espera.delete(m.id); };
    const manda = (method, params = {}) => new Promise((ok) => { espera.set(++id, ok); s.send(JSON.stringify({ id, method, params })); });
    const roda = async (expression) => {
      const r = await manda("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await manda("Runtime.enable");
    for (let i = 0; i < 60 && !(await roda(`document.readyState === "complete" && location.href.startsWith("${base}")`)); i++) await dorme(100);
    return { roda, fechar: async () => { s.close(); await fechar(); } };
  } catch (e) {
    await fechar();
    throw e;
  }
}
