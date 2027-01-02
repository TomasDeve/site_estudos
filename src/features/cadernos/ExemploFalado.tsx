import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { ALTURA_TOCADOR } from "@/features/lei/TocadorLei";

/**
 * O exemplo resolvido que a voz está explicando: abre sozinho em cima do tocador, com o passo de agora em
 * destaque, e some quando a voz segue. Não trava a página nem os botões do tocador (a caixinha do (!) trava).
 */
export function ExemploFalado({
  nome,
  html,
  passos,
  fonte,
  cheia,
  aoFechar,
}: {
  nome: string;
  html: string;
  passos: number[];
  fonte: number;
  cheia: boolean;
  aoFechar: () => void;
}) {
  const corpo = useRef<HTMLDivElement>(null);
  const marca = passos.join(",");
  useLayoutEffect(() => {
    const raiz = corpo.current;
    if (!raiz) return;
    const els = marca.split(",").flatMap((b) => Array.from(raiz.querySelectorAll<HTMLElement>(`[data-eb="${b}"]`)));
    els.forEach((e) => e.classList.add("falando"));
    if (els.length) {
      const caixa = raiz.getBoundingClientRect();
      const alto = els[0].getBoundingClientRect().top - caixa.top;
      const baixo = els[els.length - 1].getBoundingClientRect().bottom - caixa.top;
      // o passo fica mais para cima, com a conta que leva a ele ainda à vista quando couber
      const sobra = Math.max(0, raiz.clientHeight - (baixo - alto));
      if (alto < 8 || baixo > raiz.clientHeight - 12)
        raiz.scrollTo({ top: raiz.scrollTop + alto - Math.min(sobra * 0.5, raiz.clientHeight * 0.25), behavior: document.hidden ? "instant" : "smooth" });
    }
    return () => els.forEach((e) => e.classList.remove("falando"));
  }, [marca, html]);

  // Esc fecha o exemplo, não a tela cheia nem o áudio
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aoFechar]);

  return createPortal(
    <div
      className={`exemplo-falado pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 md:bottom-6 ${
        cheia ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-60"
      }`}
      style={{ marginBottom: ALTURA_TOCADOR }}
    >
      <div className="pointer-events-auto flex max-h-[46dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-navy-800 shadow-2xl" role="region" aria-label={`Exemplo resolvido: ${nome}`}>
        <div className="flex items-center gap-2 border-b border-line/50 py-0.5 pl-4 pr-1">
          <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-txt">{nome}</h2>
          <button
            type="button"
            onClick={aoFechar}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-dim transition-colors hover:bg-navy-700 hover:text-txt"
            aria-label="Fechar o exemplo"
          >
            <X className="size-5" />
          </button>
        </div>
        <div ref={corpo} className="relative min-h-0 overflow-y-auto overscroll-contain">
          <div className="cad ex-caixa" style={{ fontSize: fonte }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </div>,
    document.body
  );
}
