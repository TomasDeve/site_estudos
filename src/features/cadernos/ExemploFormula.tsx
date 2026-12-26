import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/** O exemplo resolvido de uma fórmula: já vem escondido no cartão dela, no HTML do caderno. */
export interface Exemplo {
  nome: string;
  html: string;
  /** O (!) tocado: recebe o foco de volta ao fechar. */
  botao: HTMLElement;
}

/** Lê o exemplo do cartão em que está o (!). Cópia sem `data-b`: o grifo vale só no caderno. */
// eslint-disable-next-line react-refresh/only-export-components
export function lerExemplo(botao: HTMLElement): Exemplo | null {
  const cartao = botao.closest(".rf");
  const exemplo = cartao?.querySelector(".rf-ex");
  if (!cartao || !exemplo) return null;
  const copia = document.createElement("div");
  for (const el of [cartao.querySelector(".fx"), exemplo]) if (el) copia.append(el.cloneNode(true));
  copia.querySelectorAll("[data-b]").forEach((el) => el.removeAttribute("data-b"));
  return { nome: cartao.querySelector(".rf-n")?.textContent ?? "Exemplo", html: copia.innerHTML, botao };
}

/**
 * A caixinha que o (!) abre por cima do caderno: a fórmula e o exemplo resolvido. Fecha no X,
 * tocando fora ou com Esc. A página atrás não muda nem rola (nem trava a rolagem do site, que
 * faria a barra sumir e o texto andar para o lado).
 */
export function CaixaExemplo({ exemplo, fonte, onFechar }: { exemplo: Exemplo; fonte: number; onFechar: () => void }) {
  const fundoRef = useRef<HTMLDivElement>(null);
  const corpoRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fundo = fundoRef.current!;
    fecharRef.current?.focus({ preventScroll: true });
    // no captura: a seta não vira a página por trás e o Esc fecha só a caixinha
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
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
      exemplo.botao.focus({ preventScroll: true });
    };
  }, [exemplo, onFechar]);

  return createPortal(
    <div
      ref={fundoRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Exemplo resolvido: ${exemplo.nome}`}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-navy-800 shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-line/50 py-1.5 pl-4 pr-1.5">
          <h2 className="min-w-0 flex-1 text-sm font-bold text-txt">{exemplo.nome}</h2>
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
          <div className="cad ex-caixa" style={{ fontSize: fonte }} dangerouslySetInnerHTML={{ __html: exemplo.html }} />
        </div>
      </div>
    </div>,
    document.body
  );
}
