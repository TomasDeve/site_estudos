// fotografa cada <section id> de um html de desenhos: node des.mjs arquivo.html  -> des/<id>.png (2x)
import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url)), porta = 9700 + Math.floor(Math.random() * 200), so = process.argv.slice(3);
fs.mkdirSync(path.join(dir, "des"), { recursive: true }); const ch = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${porta}`, `--user-data-dir=${path.join(dir, "perfil_d"+porta)}`, "--no-first-run", "--window-size=1600,1400", "about:blank"], { stdio: "ignore" });
let ws; try {
  let t; for (let i = 0; i < 60 && !t; i++) { await new Promise(r => setTimeout(r, 150)); try { t = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x => x.type === "page"); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const esp = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (esp.has(m.id)) { esp.get(m.id)(m.result ?? m); esp.delete(m.id); } };
  const cmd = (method, params = {}) => new Promise(r => { const id = ++n; esp.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cmd("Page.enable"); await cmd("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1400, deviceScaleFactor: 2, mobile: false });
  await cmd("Page.navigate", { url: pathToFileURL(path.resolve(process.argv[2])).href }); await new Promise(r => setTimeout(r, 900));
  const cs = (await cmd("Runtime.evaluate", { returnByValue: true, expression: `[...document.querySelectorAll("section[id]")].map(s=>{const r=s.getBoundingClientRect();return [s.id,r.x+scrollX,r.y+scrollY,r.width,r.height,s.scrollWidth>s.clientWidth+1]})` })).result.value;
  for (const [id, x, y, width, height, vaza] of cs) { if (so.length && !so.includes(id)) continue; const r = await cmd("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x, y, width, height, scale: 1 } }); fs.writeFileSync(path.join(dir, "des", id + ".png"), Buffer.from(r.data, "base64")); console.log(id, Math.round(width) + "x" + Math.round(height), vaza ? "VAZA" : ""); }
} finally { ws?.close(); ch.kill(); await new Promise(r => setTimeout(r, 600)); try { fs.rmSync(path.join(dir, "perfil_d" + porta), { recursive: true, force: true }); } catch {} }
