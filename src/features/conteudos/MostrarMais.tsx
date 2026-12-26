import { useEffect, useRef } from "react";

/**
 * Fim da parte visível de uma lista longa: mostra mais `porVez` sozinho quando chega à
 * tela (rolagem contínua), com o botão de reserva caso o observador não dispare.
 */
export function MostrarMais({
  restantes,
  porVez,
  onMais,
}: {
  restantes: number;
  porVez: number;
  onMais: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) onMais();
      },
      { rootMargin: "400px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onMais, restantes]);
  return (
    <button
      ref={ref}
      onClick={onMais}
      className="w-full cursor-pointer rounded-xl border border-line/50 py-3 text-xs font-semibold text-dim transition-colors hover:border-line hover:bg-navy-700/60 hover:text-txt"
    >
      Mostrar mais {Math.min(restantes, porVez)} (faltam {restantes})
    </button>
  );
}
