import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ListFilter } from "lucide-react";
import type { ParteCaderno } from "@/api/cadernoLeitor";

/**
 * "Filtro por assunto" na barra do caderno: abre uma caixinha logo abaixo com os assuntos para marcar um.
 * No computador ela cai embaixo do botão; no celular ocupa a largura da tela, abaixo da barra.
 */
export function FiltroAssunto({
  partes,
  marcada,
  comTodos,
  topo,
  onEscolher,
  estrelas,
}: {
  partes: ParteCaderno[];
  /** O assunto marcado; null = todos. */
  marcada: ParteCaderno | null;
  /** Na rolagem dá para voltar ao caderno inteiro; página por página, cada uma já é um assunto. */
  comTodos: boolean;
  /** Altura do cabeçalho do site e da barra do caderno, para a caixinha caber na tela. */
  topo: number;
  onEscolher: (parte: ParteCaderno | null) => void;
  /** Caixinha das ★: aqui dentro quando ela não cabe na barra (celular). */
  estrelas?: { ligadas: boolean; mudar: (v: boolean) => void };
}) {
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const caixaRef = useRef<HTMLDivElement>(null);
  const filtrando = comTodos && !!marcada;

  useEffect(() => {
    if (!aberto) return;
    const marcado = caixaRef.current?.querySelector<HTMLElement>("[aria-checked=true]");
    marcado?.focus({ preventScroll: true });
    marcado?.scrollIntoView({ block: "nearest" });
    // no captura: o Esc fecha só a caixinha
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setAberto(false);
      botaoRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [aberto]);

  const opcao = (parte: ParteCaderno | null, texto: string) => {
    const sim = parte?.pg === marcada?.pg;
    return (
      <button
        key={parte?.pg ?? 0}
        type="button"
        role="radio"
        aria-checked={sim}
        onClick={() => {
          setAberto(false);
          onEscolher(parte);
        }}
        className={`flex min-h-10 w-full scroll-mt-14 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-navy-700/60 ${
          sim ? "font-bold text-txt" : "text-dim"
        }`}
      >
        <span
          className={`flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${sim ? "border-gold" : "border-mut"}`}
          aria-hidden
        >
          {sim && <span className="size-1.5 rounded-full bg-gold" />}
        </span>
        <span className="min-w-0">{texto}</span>
      </button>
    );
  };

  return (
    <div className="shrink-0 sm:relative">
      <button
        ref={botaoRef}
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-label="Filtro por assunto"
        className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors hover:text-txt sm:px-3 ${
          aberto || filtrando ? "border-gold/70 text-gold" : "border-line/50 text-dim"
        }`}
      >
        <ListFilter className="size-4 shrink-0" />
        <span className="hidden min-[430px]:inline sm:hidden">Filtro</span>
        <span className="hidden max-w-40 truncate sm:inline lg:max-w-64">{filtrando ? nome(marcada!) : "Filtro por assunto"}</span>
      </button>
      {aberto && (
        <>
          {/* tocar fora fecha, sem clicar no caderno atrás */}
          {createPortal(<div className="fixed inset-0 z-20" onClick={() => setAberto(false)} />, document.body)}
          <div
            ref={caixaRef}
            role="dialog"
            aria-label="Filtro por assunto"
            className="absolute inset-x-4 top-full mt-1.5 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-navy-800 p-1.5 shadow-2xl sm:inset-x-auto sm:right-0 sm:mt-2 sm:w-80"
            style={{ maxHeight: `calc(100dvh - ${Math.round(topo) + 88}px)` }}
          >
            {estrelas && (
              <label className="sticky -top-1.5 z-10 -mx-1.5 -mt-1.5 mb-1.5 flex min-h-12 cursor-pointer select-none items-center gap-3 border-b border-line/60 bg-navy-800 px-4.5 text-sm text-txt @xl:hidden">
                <input
                  type="checkbox"
                  checked={estrelas.ligadas}
                  onChange={(e) => {
                    setAberto(false);
                    estrelas.mudar(e.target.checked);
                  }}
                  className="size-4 shrink-0 cursor-pointer accent-gold"
                />
                <span>
                  Mostrar as <span className="text-gold">★</span> das questões
                </span>
              </label>
            )}
            <div role="radiogroup" aria-label="Assunto">
              {comTodos && opcao(null, "Todos os assuntos")}
              {partes.map((p, i) => opcao(p, `${i + 1}. ${nome(p)}`))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Nome completo do assunto; `titulo` é o curto, dos atalhos dentro da matéria. */
function nome(p: ParteCaderno) {
  return p.nome ?? p.titulo;
}
