// captura páginas internas do navegador com perfil vazio: node nav.mjs chrome|edge <saida> <largura> <altura> url...
import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [,, qual, W, H, ...pares] = process.argv; const dir = path.dirname(fileURLToPath(import.meta.url)), porta = 9950 + Math.floor(Math.random() * 40);
const exe = qual === "edge" ? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" : "C:/Program Files/Google/Chrome/Application/chrome.exe";
const perfil = path.join(dir, "perfil_" + qual + porta); fs.mkdirSync(path.join(dir, "cru"), { recursive: true }); const ch = spawn(exe, ["--headless=new", `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, "--no-first-run", "--no-default-browser-check", "--lang=pt-BR", "--accept-lang=pt-BR", "--disable-sync", ...(process.env.ANON ? ["--" + process.env.ANON] : []), `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
let ws; try {
  let t; for (let i = 0; i < 80 && !t; i++) { await new Promise(r => setTimeout(r, 150)); try { t = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x => x.type === "page"); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const esp = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (esp.has(m.id)) { esp.get(m.id)(m.result ?? m); esp.delete(m.id); } };
  const cmd = (method, params = {}) => new Promise(r => { const id = ++n; esp.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cmd("Page.enable"); await cmd("Emulation.setDeviceMetricsOverride", { width: +W, height: +H, deviceScaleFactor: 2, mobile: false });
  for (const p of pares) { const [nome, url] = p.split("@@"); const r0 = await cmd("Page.navigate", { url }); await new Promise(r => setTimeout(r, 2200));
    const tt = (await cmd("Runtime.evaluate", { returnByValue: true, expression: "document.title+' | '+location.href" })).result?.value;
    const r = await cmd("Page.captureScreenshot", { format: "png" }); if (r.data) fs.writeFileSync(path.join(dir, "cru", nome + ".png"), Buffer.from(r.data, "base64")); console.log(nome, tt, r0.errorText ?? "", r.data ? "ok" : JSON.stringify(r).slice(0, 200)); }
} finally { ws?.close(); ch.kill(); await new Promise(r => setTimeout(r, 800)); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} }
