import type { PaginaComAudio } from "@/api/cadernoAudio";
import { textoSemBotoes } from "./estrelasCaderno";

/**
 * Caderno falado, a parte do DOM: os botões "Ouvir" e "Ver a aula" ao lado do assunto e o que fica em destaque enquanto a
 * voz explica. Como as ★, entra no navegador com `data-nt`: o HTML guardado não muda e os grifos ficam no lugar.
 */

const minutos = (s: number) => Math.max(1, Math.round(s / 60));
const titulosDe = (raiz: HTMLElement) =>
  Array.from(raiz.querySelectorAll<HTMLElement>(".rev-t[data-b]")).filter((t) => /^\d+\./.test(textoSemBotoes(t)));

/** O número da página em que está um título (a última marca antes dele). */
function paginaDo(raiz: HTMLElement, el: Element): number {
  let pg = 1;
  for (const m of raiz.querySelectorAll<HTMLElement>(".pgm[data-pg]")) {
    if (!(m.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
    pg = Number(m.dataset.pg);
  }
  return pg;
}

/** Põe (ou refaz) os botões de ouvir e de ver a aula; `parou` = as páginas em que cada um ficou no meio. */
export function porOuvir(
  raiz: HTMLElement,
  audios: Map<number, PaginaComAudio>,
  aberta: number | null,
  parou: { audio: number | null; aula: number | null }
) {
  raiz.querySelectorAll(".ouvirs").forEach((e) => e.remove());
  for (const titulo of titulosDe(raiz)) {
    const pg = paginaDo(raiz, titulo);
    const tem = audios.get(pg);
    if (!tem) continue;
    const fora = document.createElement("span");
    fora.className = "ouvirs";
    fora.setAttribute("data-nt", "");
    const por = (classe: string, texto: string, oque: string) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = classe;
      botao.dataset.pg = String(pg);
      botao.setAttribute("aria-label", oque);
      botao.textContent = texto;
      fora.append(" ", botao);
    };
    const min = minutos(tem.audio);
    if (aberta === pg) por("ouvir ligado", "Ouvindo", "Fechar o áudio");
    else por("ouvir", `${parou.audio === pg ? "Continuar" : "Ouvir"} · ${min} min`, `Ouvir a explicação desta página, ${min} minutos`);
    if (tem.aula) {
      const m = minutos(tem.aula);
      por("ouvir ver-aula", `${parou.aula === pg ? "Continuar a aula" : "Ver a aula"} · ${m} min`, `Ver a aula animada desta página, ${m} minutos`);
    }
    titulo.append(fora);
  }
}

/** O título de cada página, sem os botões: "6. Competência e caixa". */
export function tituloDaPagina(raiz: HTMLElement | null, pg: number): string {
  const t = raiz && titulosDe(raiz).find((x) => paginaDo(raiz, x) === pg);
  return t ? textoSemBotoes(t) : `Página ${pg}`;
}

const noTexto = (raiz: HTMLElement, b: number) => raiz.querySelector<HTMLElement>(`[data-b="${b}"]`);

/** O que acende para um data-b: o nome do cartão acende o cartão; a 1ª célula, a linha; o resto, ele mesmo. */
export function emDestaque(raiz: HTMLElement, b: number): HTMLElement | null {
  const el = noTexto(raiz, b);
  if (!el) return null;
  const exemplo = el.closest<HTMLElement>(".rf-ex");
  if (exemplo) return exemplo.closest<HTMLElement>(".rf");
  if (el.matches(".rf-n")) return el.closest<HTMLElement>(".rf");
  if (el.matches("td:first-child")) return el.closest("tr");
  return el;
}

/** O cartão cujo exemplo resolvido está sendo explicado, e os passos dele; null se a voz está no caderno. */
export function exemploFalado(raiz: HTMLElement, bs: number[]): { cartao: HTMLElement; passos: number[] } | null {
  const passos = bs.filter((b) => noTexto(raiz, b)?.closest(".rf-ex"));
  const cartao = passos.length ? noTexto(raiz, passos[0])!.closest<HTMLElement>(".rf") : null;
  return cartao ? { cartao, passos } : null;
}

/** Tocou duas vezes num lugar do caderno: o trecho que fala dele (o mais exato; senão, o primeiro do cartão). */
export function trechoDoLugar(trechos: { b: number[] }[], alvo: HTMLElement): number | null {
  const exato = Number(alvo.closest<HTMLElement>("[data-b]")?.dataset.b);
  const k = trechos.findIndex((t) => t.b.includes(exato));
  if (k >= 0) return k;
  const lugar = alvo.closest<HTMLElement>(".rf, tr, h3, .rev-t");
  if (!lugar) return null;
  const dele = new Set(Array.from(lugar.querySelectorAll<HTMLElement>("[data-b]"), (e) => Number(e.dataset.b)));
  if (lugar.dataset.b) dele.add(Number(lugar.dataset.b));
  const n = trechos.findIndex((t) => t.b.some((b) => dele.has(b)));
  return n >= 0 ? n : null;
}
