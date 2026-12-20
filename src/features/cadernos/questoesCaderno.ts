/**
 * Questões do caderno no site. O HTML traz cada questão com data-q ("q6"), data-gab ("B") e as
 * alternativas com data-l; a resposta (.res) tem data-r igual ao data-q. Aqui só se pinta o
 * DOM a partir do que está salvo (caderno_respostas): letra marcada, certa/errada, riscadas e a
 * resposta aberta. Nas questões do simulado a resposta fica no gabarito do fim; ao responder,
 * uma cópia dela aparece logo abaixo da questão.
 */

export type RespostaCaderno = { letra: string | null; certa: boolean | null; riscadas: string[] };

/** Acerto: "X" = anulada (qualquer letra conta como certa). */
export function acertou(letra: string, gab: string): boolean | null {
  if (!gab) return null;
  if (gab === "X") return true;
  return letra === gab;
}

/** Resumo das respostas para a barra: respondidas e certas. */
export function resumoRespostas(lista: RespostaCaderno[]): { respondidas: number; certas: number } {
  let respondidas = 0;
  let certas = 0;
  for (const r of lista) {
    if (!r.letra) continue;
    respondidas++;
    if (r.certa) certas++;
  }
  return { respondidas, certas };
}

export function respostaDaQuestao(raiz: HTMLElement, chave: string): HTMLElement | null {
  return raiz.querySelector<HTMLElement>(`.res[data-r="${chave}"]`);
}

export function pintarQuestao(raiz: HTMLElement, q: HTMLElement, r: RespostaCaderno | undefined) {
  const chave = q.dataset.q!;
  const gab = q.dataset.gab ?? "";
  const letra = r?.letra ?? null;
  const respondida = !!letra;
  const riscadas = new Set(r?.riscadas ?? []);
  q.classList.toggle("respondida", respondida);
  q.querySelectorAll<HTMLElement>("[data-l]").forEach((el) => {
    const l = el.dataset.l!;
    el.classList.toggle("riscada", riscadas.has(l));
    el.classList.toggle("marcada", respondida && l === letra);
    el.classList.toggle("certa", respondida && (l === gab || (gab === "X" && l === letra)));
    el.classList.toggle("errada", respondida && l === letra && gab !== "X" && l !== gab);
  });

  const bt = q.querySelector(".refazer");
  if (respondida && !bt) {
    q.querySelector(".qhead")?.insertAdjacentHTML(
      "beforeend",
      '<button type="button" class="refazer" data-nt title="Apagar a resposta e responder de novo">↺ refazer</button>'
    );
  } else if (!respondida && bt) bt.remove();

  const res = respostaDaQuestao(raiz, chave);
  if (q.dataset.sim) {
    const prox = q.nextElementSibling as HTMLElement | null;
    const temCopia = !!prox?.classList.contains("res-copia");
    if (respondida && res && !temCopia) {
      const c = res.cloneNode(true) as HTMLElement;
      c.classList.add("res-copia", "aberta");
      c.removeAttribute("data-r");
      c.setAttribute("data-nt", "");
      [c, ...Array.from(c.querySelectorAll("[data-b]"))].forEach((e) => e.removeAttribute("data-b"));
      c.querySelectorAll("mark.gr").forEach((m) => m.removeAttribute("data-h"));
      q.after(c);
    } else if (!respondida && temCopia) prox!.remove();
  }
  if (res) {
    if (respondida) res.classList.add("aberta");
    else if (!res.dataset.espiada) res.classList.remove("aberta");
  }
}
