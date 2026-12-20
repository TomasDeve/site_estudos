/**
 * Grifos no caderno do site. O HTML do caderno vem com cada bloco de texto numerado (`data-b`);
 * um ponto do texto vira (bloco, posição do caractere dentro do bloco). Marcas de página
 * (`.pgm`) e botões (`[data-nt]`) não contam como texto, então não mexem nas posições.
 * O grifo é desenhado embrulhando os pedaços de texto em <mark class="gr" data-h="id">.
 */

export type Ancora = { b: number; o: number };
export type GrifoDesenho = {
  id: string;
  ini_b: number;
  ini_o: number;
  fim_b: number;
  fim_o: number;
  cor: string;
  nota: string;
};

const SEM_TEXTO = ".pgm,[data-nt]";

function blocoDe(t: Node): HTMLElement | null {
  const pe = t.parentElement;
  if (!pe || pe.closest(SEM_TEXTO)) return null;
  return pe.closest<HTMLElement>("[data-b]");
}

/** Nós de texto do próprio bloco (não de um bloco de dentro), em ordem. */
function textosDoBloco(bloco: HTMLElement): Text[] {
  const out: Text[] = [];
  const w = document.createTreeWalker(bloco, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode as Text;
    if (blocoDe(t) === bloco) out.push(t);
  }
  return out;
}

/** Leva um ponto da seleção (que pode cair num elemento, entre filhos) para um nó de texto. */
function paraTexto(raiz: HTMLElement, node: Node, offset: number, fim: boolean): [Text, number] | null {
  if (node.nodeType === Node.TEXT_NODE) return [node as Text, offset];
  const p = document.createRange();
  p.setStart(node, offset);
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  let ultimo: Text | null = null;
  while (w.nextNode()) {
    const t = w.currentNode as Text;
    if (!fim) {
      // início: o primeiro texto que começa depois do ponto
      if (p.comparePoint(t, 0) >= 0) return [t, 0];
    } else if (p.comparePoint(t, t.length) <= 0) {
      // fim: o último texto que termina antes do ponto
      ultimo = t;
    } else break;
  }
  return fim && ultimo ? [ultimo, ultimo.length] : null;
}

/** (nó, offset) da seleção → (bloco, posição). Pula marcas de página e botões. */
export function ancoraDe(raiz: HTMLElement, node: Node, offset: number, fim: boolean): Ancora | null {
  const p = paraTexto(raiz, node, offset, fim);
  if (!p) return null;
  let [t, k] = p;
  // ponto dentro de algo que não é texto do caderno: anda até o próximo (ou anterior) texto válido
  if (!blocoDe(t)) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    w.currentNode = t;
    let achou: Text | null = null;
    while (fim ? w.previousNode() : w.nextNode()) {
      if (blocoDe(w.currentNode)) {
        achou = w.currentNode as Text;
        break;
      }
    }
    if (!achou) return null;
    t = achou;
    k = fim ? achou.length : 0;
  }
  const bloco = blocoDe(t)!;
  let o = 0;
  for (const x of textosDoBloco(bloco)) {
    if (x === t) return { b: Number(bloco.dataset.b), o: o + k };
    o += x.length;
  }
  return null;
}

/** (bloco, posição) → (nó de texto, offset). No limite entre dois nós, o início fica no de depois. */
function pontoDe(raiz: HTMLElement, a: Ancora, fim: boolean): [Text, number] | null {
  const bloco = raiz.querySelector<HTMLElement>(`[data-b="${a.b}"]`);
  if (!bloco) return null;
  const ts = textosDoBloco(bloco);
  let o = 0;
  for (let i = 0; i < ts.length; i++) {
    const len = ts[i].length;
    if (a.o < o + len || (a.o === o + len && (fim || i === ts.length - 1))) return [ts[i], a.o - o];
    o += len;
  }
  return null;
}

/** Desenha um grifo (idempotente: se já há marca com esse id, só atualiza cor e nota). */
export function desenharGrifo(raiz: HTMLElement, g: GrifoDesenho): boolean {
  const ja = raiz.querySelectorAll<HTMLElement>(`mark.gr[data-h="${g.id}"]`);
  if (ja.length) {
    ja.forEach((m, i) => {
      m.className = `gr gr-${g.cor}${g.nota && i === ja.length - 1 ? " tem-nota" : ""}`;
    });
    return true;
  }
  const ini = pontoDe(raiz, { b: g.ini_b, o: g.ini_o }, false);
  const fim = pontoDe(raiz, { b: g.fim_b, o: g.fim_o }, true);
  if (!ini || !fim) return false;
  const r = document.createRange();
  try {
    r.setStart(ini[0], ini[1]);
    r.setEnd(fim[0], fim[1]);
  } catch {
    return false;
  }
  if (r.collapsed) return false;
  // junta os pedaços primeiro (a Range fica inválida quando os nós se partem)
  const pedacos: [Text, number, number][] = [];
  const base = r.commonAncestorContainer;
  const w = document.createTreeWalker(base.nodeType === Node.TEXT_NODE ? base.parentNode! : base, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode as Text;
    if (!r.intersectsNode(t) || !blocoDe(t) || !t.data.trim()) continue;
    const s = t === ini[0] ? ini[1] : 0;
    const e = t === fim[0] ? fim[1] : t.length;
    if (e > s) pedacos.push([t, s, e]);
  }
  pedacos.forEach(([t, s, e], i) => {
    if (e < t.length) t.splitText(e);
    const alvo = s > 0 ? t.splitText(s) : t;
    const m = document.createElement("mark");
    m.className = `gr gr-${g.cor}${g.nota && i === pedacos.length - 1 ? " tem-nota" : ""}`;
    m.dataset.h = g.id;
    alvo.parentNode!.insertBefore(m, alvo);
    m.appendChild(alvo);
  });
  return pedacos.length > 0;
}

/** Tira as marcas de um grifo e junta os textos de volta. */
export function apagarGrifo(raiz: HTMLElement, id: string) {
  raiz.querySelectorAll<HTMLElement>(`mark.gr[data-h="${id}"]`).forEach((m) => {
    const pai = m.parentNode!;
    while (m.firstChild) pai.insertBefore(m.firstChild, m);
    pai.removeChild(m);
    pai.normalize();
  });
}

/** Ids dos grifos desenhados agora na tela. */
export function grifosDesenhados(raiz: HTMLElement): Set<string> {
  return new Set(Array.from(raiz.querySelectorAll<HTMLElement>("mark.gr[data-h]"), (m) => m.dataset.h!));
}
