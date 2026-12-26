// Roda DENTRO da página do livro.html (Chrome headless). Recebe as primeiras linhas de cada
// página do PDF e devolve o HTML do caderno pronto para o site:
//  - marca "pág. N" onde começa cada página do PDF (div/li/tr antes do bloco, ou span no meio do texto)
//  - questões com data-q (q6, e1), data-gab, alternativas com data-l e a tesoura (data-nt)
//  - respostas com data-r (ficam cobertas no site até responder)
//  - blocos de texto numerados (data-b) para ancorar os grifos
(function (PAGINAS) {
  const rel = { paginas: [], falhas: [], estilos: {}, contagem: {} };
  const body = document.body;
  const norm = (s) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

  // 1) limpeza: espaçamentos do estica, paginação e o marcador §§q§§
  body.querySelectorAll(".marca, .check, script, style").forEach((e) => e.remove());
  body.querySelectorAll("[style]").forEach((el) => {
    const partes = el
      .getAttribute("style")
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s && !/^(--s|--i|page|break-before|break-after|break-inside)\s*:/.test(s));
    if (partes.length) el.setAttribute("style", partes.join("; "));
    else el.removeAttribute("style");
  });

  // 2) índice do texto normalizado → (nó de texto, posição)
  const nos = [];
  const mapa = []; // por caractere normalizado: [índice do nó, posição no nó]
  let N = "";
  const tw = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode;
    const ni = nos.push(t) - 1;
    const d = t.data;
    for (let k = 0; k < d.length; k++) {
      const c = norm(d[k]);
      for (const ch of c) {
        N += ch;
        mapa.push([ni, k]);
      }
    }
  }

  function primeiroTexto(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (norm(w.currentNode.data)) return w.currentNode;
    return null;
  }
  const inline = (el) => getComputedStyle(el).display === "inline";

  // chaves de busca, da mais confiável para a menos; "volta" = achou por uma linha de baixo e
  // procura a 1ª linha logo antes (até 400 letras)
  function chaves(linhas) {
    const l = linhas.map(norm);
    const l0 = l[0] || "";
    const out = [];
    if (l[1]) out.push(["l0+l1", (l0 + l[1]).slice(0, 28)]);
    if (l0.length >= 14) out.push(["l0", l0.slice(0, 28)]);
    // primeira fileira com duas colunas curtas (ex.: "Hub | Roteador"): a coluna 1 continua na linha 3
    if (l[2]) out.push(["l0+l2", (l0 + l[2]).slice(0, 28)]);
    if (l0.length >= 3 && l0.length < 14) out.push(["l0", l0]);
    const semNum = l0.replace(/^\d+/, "");
    if (semNum !== l0 && semNum.length >= 8) out.push(["sem-numero", semNum.slice(0, 24)]);
    for (let j = 1; j < l.length; j++) if (l[j].length >= 10) out.push(["l" + j, l[j].slice(0, 24), "volta"]);
    return out;
  }

  // 3) marcadores de página — 1ª volta só com chaves fortes da 1ª linha (>= 14 letras), em ordem;
  //    2ª volta: as que faltaram procuram só no intervalo entre a página anterior e a seguinte
  const pos = {};
  let cursor = 0;
  // uma página nunca fica muito longe da anterior: busca limitada a ~4 páginas médias à frente
  const LIMITE = Math.round((N.length / PAGINAS.length) * 4);
  rel.limite = LIMITE;
  for (const p of PAGINAS) {
    // combinações da 1ª linha com a de baixo: fica a que aparece primeiro (numa fileira de duas colunas,
    // "l0+l1" junta colunas diferentes e só casa lá adiante; "l0+l2" casa no lugar certo)
    let melhor = null;
    for (const [metodo, ch, volta] of chaves(p.linhas)) {
      if (volta || ch.length < 14 || !metodo.startsWith("l0+")) continue;
      const i = N.indexOf(ch, cursor);
      if (i >= 0 && i - cursor <= LIMITE && (!melhor || i < melhor.i)) melhor = { i, metodo };
    }
    if (!melhor) {
      const so = chaves(p.linhas).find(([m, ch]) => m === "l0" && ch.length >= 14);
      if (so) {
        const i = N.indexOf(so[1], cursor);
        if (i >= 0 && i - cursor <= LIMITE) melhor = { i, metodo: "l0" };
      }
    }
    if (melhor) {
      pos[p.pg] = melhor;
      cursor = melhor.i + 1;
    }
  }
  // confere a ordem: uma página fora de ordem (achou adiante demais) é descartada e vai para a 2ª volta
  {
    const pgs = Object.keys(pos).map(Number).sort((a, b) => a - b);
    for (let j = 1; j < pgs.length - 1; j++) {
      const a = pos[pgs[j - 1]], b = pos[pgs[j]], c = pos[pgs[j + 1]];
      if (a && c && !(a.i < b.i && b.i < c.i)) delete pos[pgs[j]];
    }
  }
  for (const p of PAGINAS) {
    if (pos[p.pg]) continue;
    let de = 0, ate = N.length;
    for (let q = p.pg - 1; q >= 1; q--) if (pos[q]) { de = pos[q].i + 1; break; }
    for (let q = p.pg + 1; q <= PAGINAS.length; q++) if (pos[q]) { ate = pos[q].i; break; }
    const l0 = norm(p.linhas[0] || "");
    for (const [metodo, ch, volta] of chaves(p.linhas)) {
      if (ch.length < 3) continue;
      let i = N.indexOf(ch, de);
      if (!(i >= 0 && i < ate)) continue;
      let m = metodo + "(janela)";
      if (volta && l0.length >= 3) {
        const ini = Math.max(de, i - 400);
        const j = N.slice(ini, i).lastIndexOf(l0);
        if (j >= 0) { i = ini + j; m += "+l0"; }
      }
      pos[p.pg] = { i, metodo: m };
      break;
    }
    if (!pos[p.pg]) rel.falhas.push({ pg: p.pg, linhas: p.linhas.slice(0, 3) });
  }
  const achados = [];
  let ult = -1;
  for (const p of PAGINAS) {
    const a = pos[p.pg];
    if (!a) continue;
    if (a.i <= ult) rel.falhas.push({ pg: p.pg, fora_de_ordem: true });
    ult = a.i;
    const [ni, k] = mapa[a.i];
    achados.push({ pg: p.pg, no: nos[ni], k, metodo: a.metodo });
  }

  // insere de trás para frente para não invalidar as posições dos nós anteriores
  for (const a of achados.slice().reverse()) {
    const { pg, no, k } = a;
    let el = no.parentElement;
    let tipo = "inline";
    // bloco (não-inline) que contém o ponto e o texto dele antes do ponto
    let bl = el;
    while (bl !== body && inline(bl)) bl = bl.parentElement;
    const rg = document.createRange();
    rg.setStart(bl, 0);
    rg.setEnd(no, k);
    const antes = norm(rg.toString());
    // começo do bloco (ou só um rótulo curto antes, como o "2.3" do título)
    if (bl !== body && antes.length <= 6) {
      el = bl;
      // sobe enquanto o pai também começa aqui (tolerando um rótulo curto, como o número do ramo do mapa)
      while (el.parentElement && el.parentElement !== body) {
        const r2 = document.createRange();
        r2.setStart(el.parentElement, 0);
        r2.setEnd(no, k);
        if (norm(r2.toString()).length > 6) break;
        el = el.parentElement;
      }
      tipo = "bloco";
    }
    if (pg === 1) tipo = "topo";
    let m;
    if (tipo === "topo") {
      m = document.createElement("div");
      m.className = "pgm";
      body.insertBefore(m, body.firstChild);
    } else if (tipo === "bloco") {
      if (el.tagName === "TD" || el.tagName === "TH") el = el.parentElement;
      const pai = el.parentElement;
      if (el.tagName === "TR") {
        m = document.createElement("tr");
        m.className = "pgm";
        const td = document.createElement("td");
        td.colSpan = 9;
        m.appendChild(td);
      } else if (pai.tagName === "UL" || pai.tagName === "OL") {
        m = document.createElement("li");
        m.className = "pgm";
      } else {
        m = document.createElement("div");
        m.className = "pgm";
      }
      pai.insertBefore(m, el);
    } else {
      // no meio de um parágrafo/célula: marcador em linha, exatamente onde a página começa
      const resto = no.splitText(k);
      m = document.createElement("span");
      m.className = "pgm pgm-in";
      resto.parentNode.insertBefore(m, resto);
    }
    m.dataset.pg = String(pg);
    if (m.tagName === "TR") m.firstChild.dataset.pg = String(pg);
    m.id = "pg-" + pg;
    m.setAttribute("data-nt", "");
    rel.paginas.unshift({ pg, tipo, metodo: a.metodo, onde: (el && el.className) || el?.tagName });
  }

  // 4) questões, respostas e alternativas
  const gabDe = (res) => {
    const g = (res?.querySelector(".g")?.textContent || "").trim();
    if (/^Letra\s+([A-E])$/i.test(g)) return g.replace(/^Letra\s+/i, "").toUpperCase();
    if (/^CERTO$/i.test(g)) return "C";
    if (/^ERRADO$/i.test(g)) return "E";
    if (/ANULADA/i.test(g)) return "X";
    return g;
  };
  const resSim = {};
  body.querySelectorAll(".gabsim .keep").forEach((k) => {
    const n = (k.querySelector(".grp")?.textContent || "").match(/QUEST[ÃA]O\s+(\d+)/);
    const r = k.querySelector(".res");
    if (n && r) {
      r.dataset.r = "q" + n[1];
      resSim["q" + n[1]] = r;
    }
  });
  let nq = 0, nex = 0, nsim = 0, nce = 0, semres = [];
  body.querySelectorAll(".q").forEach((q) => {
    const rot = (q.querySelector(".qn")?.textContent || "").trim();
    let m;
    let chave, ex = false;
    if ((m = rot.match(/EXEMPLO RESOLVIDO\s*·\s*(\d+)/))) {
      chave = "e" + m[1];
      ex = true;
      nex++;
    } else if ((m = rot.match(/QUEST[ÃA]O\s+(?:COMENTADA\s*·\s*)?(\d+)/))) {
      chave = "q" + m[1];
      nq++;
    } else {
      semres.push(rot || q.textContent.slice(0, 40));
      return;
    }
    q.dataset.q = chave;
    // a questão que divide a página com o texto do grupo vem dentro de um .keep: a resposta fica depois dele
    let r = q.nextElementSibling || (q.parentElement.matches(".keep") ? q.parentElement.nextElementSibling : null);
    while (r && r.classList.contains("pgm")) r = r.nextElementSibling;
    if (!(r && r.classList.contains("res"))) {
      r = resSim[chave] || null;
      if (r) {
        q.dataset.sim = "1";
        nsim++;
      }
    }
    if (!r) {
      semres.push(chave);
      return;
    }
    r.dataset.r = chave;
    q.dataset.gab = gabDe(r);
    // o nível (fácil, médio…) entregaria pista antes de responder: vai para a resposta
    const nivel = q.querySelector(".lv");
    if (nivel) {
      r.querySelector(".resp")?.insertAdjacentHTML("beforeend", `<span class="dif">${nivel.textContent.toLowerCase()}</span>`);
      nivel.remove();
    }
    if (ex) {
      q.classList.add("exr");
      r.classList.add("exr");
      return;
    }
    q.querySelectorAll("ul.alts > li").forEach((li) => {
      const l = (li.querySelector("b")?.textContent || "").trim().match(/^([A-E])\)/);
      if (!l) return;
      li.dataset.l = l[1];
      li.insertAdjacentHTML(
        "beforeend",
        '<button type="button" class="tes" data-nt aria-label="Riscar alternativa" title="Riscar (eliminar)">✂</button>'
      );
    });
    const ce = q.querySelector(".ce");
    if (ce) {
      nce++;
      ce.innerHTML =
        '<button type="button" class="ceb" data-l="C" data-nt>CERTO</button><button type="button" class="ceb" data-l="E" data-nt>ERRADO</button>';
    }
  });
  // a "conferência rápida" do simulado entrega todas as letras: fica coberta também
  body.querySelectorAll(".gabsim p.big").forEach((p) => p.classList.add("cobre"));

  // página cujo texto foi trocado no site (revisão final): a marca vem pronta em data-marca
  body.querySelectorAll("[data-marca]").forEach((el) => {
    const pg = el.dataset.marca;
    el.removeAttribute("data-marca");
    if (body.querySelector(`#pg-${pg}`)) return;
    const m = document.createElement("div");
    m.className = "pgm";
    m.dataset.pg = pg;
    m.id = "pg-" + pg;
    m.setAttribute("data-nt", "");
    el.parentElement.insertBefore(m, el);
  });

  // a página do PDF às vezes vira entre a questão e a resposta; no site as duas ficam na mesma página:
  // a marca vai para depois da resposta ou, se a página ficaria vazia, para antes da questão
  const letras = (de, ate) => {
    const r = document.createRange();
    if (de) r.setStartAfter(de);
    else r.setStart(body, 0);
    if (ate) r.setEndBefore(ate);
    else r.setEndAfter(body.lastChild);
    return norm(r.toString()).length;
  };
  const marcas = Array.from(body.querySelectorAll(".pgm[id]"));
  for (let i = marcas.length - 1; i > 0; i--) {
    const m = marcas[i];
    const res = m.nextElementSibling;
    const q = m.previousElementSibling;
    if (!res?.matches(".res[data-r]") || !(q?.matches(".q") || q?.matches(".keep"))) continue;
    res.after(m);
    if (letras(m, marcas[i + 1]) >= 80) continue;
    q.before(m);
    if (letras(marcas[i - 1], m) < 80) res.before(m);
  }

  // 5) sumário clicável
  body.querySelectorAll(".sl").forEach((sl) => {
    const n = parseInt(sl.querySelector(".pgn")?.textContent || "", 10);
    if (n) sl.dataset.ir = String(n);
  });

  // 6) blocos de texto para os grifos (o bloco é o ancestral não-inline mais próximo)
  let nb = 0;
  const tw2 = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  while (tw2.nextNode()) {
    const t = tw2.currentNode;
    if (!t.data.trim()) continue;
    if (t.parentElement.closest("[data-nt]")) continue;
    let el = t.parentElement;
    while (el !== body && inline(el)) el = el.parentElement;
    if (el !== body && !el.hasAttribute("data-b")) el.setAttribute("data-b", String(nb++));
  }

  // estilos em linha que sobraram (para o tema escuro tratar)
  body.querySelectorAll("[style]").forEach((el) => {
    const s = el.getAttribute("style");
    rel.estilos[s] = (rel.estilos[s] || 0) + 1;
  });
  rel.contagem = { questoes: nq, exemplos: nex, simulado: nsim, ce: nce, semres, blocos: nb, marcadores: achados.length };
  return { html: body.innerHTML, rel };
})
