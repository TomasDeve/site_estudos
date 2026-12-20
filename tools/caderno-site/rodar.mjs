// Abre o livro.html no Chrome headless, roda o processa.js e grava caderno.json ({ html, rel }).
// Uso: node rodar.mjs <livro.html> <linhas.json> <saida.json>
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import os from "node:os";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";

const [livro, linhasArq, saida] = process.argv.slice(2);
const aqui = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const perfil = path.join(os.tmpdir(), "caderno-site-chrome");
mkdirSync(perfil, { recursive: true });
const porta = 9341;
const chrome = spawn(CHROME, [
  "--headless=new",
  `--remote-debugging-port=${porta}`,
  `--user-data-dir=${perfil}`,
  "--no-first-run",
  "--disable-gpu",
  "about:blank",
]);

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 50 && !alvo; i++) {
  await espera(200);
  try {
    const l = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
    alvo = l.find((t) => t.type === "page");
  } catch {}
}
if (!alvo) throw new Error("Chrome não abriu");
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pend = new Map();
const eventos = [];
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) {
    pend.get(m.id)(m);
    pend.delete(m.id);
  } else if (m.method) eventos.push(m);
});
const cmd = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pend.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

await cmd("Page.enable");
await cmd("Page.navigate", { url: pathToFileURL(path.resolve(livro)).href });
for (let i = 0; i < 100 && !eventos.some((e) => e.method === "Page.loadEventFired"); i++) await espera(100);
await espera(500);

const linhas = JSON.parse(readFileSync(linhasArq, "utf-8"));
const fn = readFileSync(path.join(aqui, "processa.js"), "utf-8");
const r = await cmd("Runtime.evaluate", {
  expression: `(${fn.trim().replace(/;?\s*$/, "")})(${JSON.stringify(linhas)})`,
  returnByValue: true,
});
ws.close();
chrome.kill();
if (r.result.exceptionDetails) {
  console.error(JSON.stringify(r.result.exceptionDetails, null, 1));
  process.exit(1);
}
const v = r.result.result.value;
writeFileSync(saida, JSON.stringify(v));
const rel = v.rel;
console.log("html", v.html.length, "chars");
console.log("contagem", JSON.stringify(rel.contagem));
console.log("falhas", JSON.stringify(rel.falhas));
const tipos = {};
for (const p of rel.paginas) tipos[p.tipo + "/" + p.metodo] = (tipos[p.tipo + "/" + p.metodo] || 0) + 1;
console.log("tipos", JSON.stringify(tipos));
console.log("estilos", JSON.stringify(rel.estilos));
process.exit(0);
