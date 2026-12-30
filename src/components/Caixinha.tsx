import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/**
 * Caixinha por cima da página, para ver alguma coisa e fechar: no X, tocando fora ou com Esc. A página
 * atrás não muda nem rola (nem trava a rolagem do site, que faria a barra sumir e o texto andar para o
 * lado). Ao fechar, o foco volta para onde estava.
 */
export function Caixinha({
  titulo,
  rotulo,
  onFechar,
  children,
  rodape,
  alta,
  larga,
}: {
  titulo: string;
  /** Nome para o leitor de tela, se for diferente do título. */
  rotulo?: string;
  onFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode;
  /** Tem campo para escrever: no celular fica mais para cima, livre do teclado. */
  alta?: boolean;
  /** Para ler com calma no computador (no celular é a mesma). */
  larga?: boolean;
}) {
  const fundoRef = useRef<HTMLDivElement>(null);
  const corpoRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const onFecharRef = useRef(onFechar);
  useEffect(() => {
    onFecharRef.current = onFechar;
  });

  useEffect(() => {
    const fundo = fundoRef.current!;
    // o que abriu pode já ter posto o foco aqui dentro (um campo para escrever)
    const antes = fundo.contains(document.activeElement) ? null : (document.activeElement as HTMLElement | null);
    if (antes) fecharRef.current?.focus({ preventScroll: true });
    // no captura: a seta não vira a página por trás e o Esc fecha só a caixinha
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFecharRef.current();
      if (e.key.startsWith("Arrow")) e.stopPropagation();
    };
    const segurar = (e: WheelEvent | TouchEvent) => {
      if ("touches" in e && e.touches.length > 1) return; // zoom com dois dedos
      const corpo = corpoRef.current;
      const rola = corpo && corpo.scrollHeight > corpo.clientHeight && corpo.contains(e.target as Node);
      if (!rola) e.preventDefault();
    };
    window.addEventListener("keydown", tecla, true);
    fundo.addEventListener("wheel", segurar, { passive: false });
    fundo.addEventListener("touchmove", segurar, { passive: false });
    return () => {
      window.removeEventListener("keydown", tecla, true);
      fundo.removeEventListener("wheel", segurar);
      fundo.removeEventListener("touchmove", segurar);
      antes?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      ref={fundoRef}
      className={`fixed inset-0 z-50 flex justify-center bg-navy-950/75 p-3 ${alta ? "items-start pt-[10dvh] sm:items-center sm:pt-3" : "items-center"}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={rotulo ?? titulo}
        className={`flex max-h-[85dvh] w-full ${larga ? "max-w-2xl" : "max-w-lg"} flex-col overflow-hidden rounded-2xl border border-line bg-navy-800 shadow-2xl`}
      >
        <div className="flex items-center gap-2 border-b border-line/50 py-1.5 pl-4 pr-1.5">
          <h2 className="min-w-0 flex-1 text-sm font-bold text-txt">{titulo}</h2>
          <button
            ref={fecharRef}
            type="button"
            onClick={onFechar}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-dim transition-colors hover:bg-navy-700 hover:text-txt"
            aria-label="Fechar"
          >
            <X className="size-5" />
          </button>
        </div>
        <div ref={corpoRef} className="min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {rodape && <div className="flex items-center gap-2 border-t border-line/50 p-2">{rodape}</div>}
      </div>
    </div>,
    document.body
  );
}
