/**
 * ★ dos cadernos de revisão: ao lado do assunto, da tabela, da linha ou do cartão, quantas questões do banco
 * dele cobram aquilo. Tocar abre as questões, como na Lei seca. A ligação vem pronta do banco
 * (`caderno_conteudos.questoes`) e as estrelas entram aqui, no DOM: o HTML guardado não muda, e com `data-nt`
 * elas não contam como texto (grifos e anotações ficam no lugar).
 */

/** {"<data-b do lugar>": [ids das questões]} */
export type EstrelasCaderno = Record<string, string[]>;

/** O texto de um lugar do caderno sem os botões que o site põe nele. */
export function textoSemBotoes(el: Element | null | undefined): string {
  if (!el) return "";
  const copia = el.cloneNode(true) as Element;
  copia.querySelectorAll("[data-nt]").forEach((e) => e.remove());
  return (copia.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** O nome que vai no alto da caixinha: "Conceitos: Objeto" numa linha de tabela, só o nome no resto. */
function nomeDoLugar(el: Element): string {
  const inteiro = textoSemBotoes(el);
  if (!el.matches("td")) return inteiro;
  const forte = textoSemBotoes(el.querySelector("b"));
  const nome = forte && inteiro.startsWith(forte) ? forte : inteiro;
  let titulo = el.closest("table")?.previousElementSibling;
  while (titulo && !titulo.matches("h3")) titulo = titulo.previousElementSibling;
  return titulo ? `${textoSemBotoes(titulo).replace(/[?:]$/, "")}: ${nome}` : nome;
}

function estrela(b: string, quantas: number, nome: string): HTMLElement {
  const fora = document.createElement("span");
  fora.className = "cais";
  fora.setAttribute("data-nt", "");
  const botao = document.createElement("button");
  const ver = quantas === 1 ? `Ver a questão que cobra: ${nome}` : `Ver as ${quantas} questões que cobram: ${nome}`;
  botao.type = "button";
  botao.className = "cai";
  botao.dataset.q = b;
  botao.title = ver;
  botao.setAttribute("aria-label", ver);
  botao.setAttribute("aria-haspopup", "dialog");
  botao.textContent = `★ ${quantas}`;
  // o espaço some quando a estrela cai na linha de baixo
  fora.append(" ", botao);
  return fora;
}

export function porEstrelas(raiz: HTMLElement, estrelas: EstrelasCaderno) {
  raiz.querySelectorAll(".cais").forEach((e) => e.remove());
  const indice = new Map(Array.from(raiz.querySelectorAll(".indice .sl .t"), (e) => [textoSemBotoes(e), e]));
  for (const [b, ids] of Object.entries(estrelas)) {
    const el = raiz.querySelector(`[data-b="${b}"]`);
    if (!el || !ids.length) continue;
    const nome = nomeDoLugar(el);
    el.append(estrela(b, ids.length, nome));
    // o assunto leva a mesma estrela no sumário
    if (el.matches(".rev-t")) indice.get(nome)?.after(estrela(b, ids.length, nome));
  }
}

/** O que a estrela tocada abre. */
export function alvoDaEstrela(raiz: HTMLElement, botao: HTMLElement, estrelas: EstrelasCaderno) {
  const b = botao.dataset.q ?? "";
  const el = raiz.querySelector(`[data-b="${b}"]`);
  return el && estrelas[b]?.length ? { nome: nomeDoLugar(el), ids: estrelas[b] } : null;
}
