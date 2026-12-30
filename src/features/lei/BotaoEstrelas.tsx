import { useEffect, useRef, useState } from "react";
import { Check, Star } from "lucide-react";
import { comEstrelas, NIVEIS } from "./estrelas";
import type { IndiceArtigo } from "./textoLei";

const quantos = (n: number) => (n === 1 ? "1 artigo" : `${n} artigos`);

/** Botão ★ da barra do leitor: mostra (e a voz lê) só os artigos com tantas questões ou mais. */
export function BotaoEstrelas({ indice, nivel, aoEscolher }: { indice: IndiceArtigo[]; nivel: number; aoEscolher: (n: number) => void }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", fora);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", fora);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        className={`flex h-9 min-w-9 cursor-pointer items-center justify-center gap-0.5 rounded-xl border px-1.5 text-xs font-bold tabular-nums transition-colors ${
          nivel ? "border-gold/60 bg-gold/15 text-gold" : "border-line/50 text-dim hover:text-txt"
        }`}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={nivel ? `Só artigos com ★ ${nivel} ou mais` : "Mostrar só os artigos mais cobrados"}
        title="Mostrar só os artigos mais cobrados"
      >
        <Star className={`size-4 ${nivel ? "fill-current" : ""}`} />
        {nivel > 0 && `${nivel}+`}
      </button>
      {aberto && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-10 w-60 overflow-hidden rounded-xl border border-line/60 bg-navy-800 py-1 shadow-pop max-sm:-right-24"
        >
          {[0, ...NIVEIS].map((n) => {
            const tem = comEstrelas(indice, n).length;
            return (
              <button
                key={n}
                type="button"
                role="menuitemradio"
                aria-checked={n === nivel}
                onClick={() => {
                  setAberto(false);
                  if (n !== nivel) aoEscolher(n);
                }}
                className={`flex h-11 w-full cursor-pointer items-center gap-2 px-3.5 text-left text-sm transition-colors hover:bg-navy-700/60 ${
                  n === nivel ? "font-bold text-gold" : "text-txt"
                }`}
              >
                <span className="flex-1">{n === 0 ? "Todos os artigos" : n === 1 ? "★ 1 ou mais" : `★ ${n} ou mais`}</span>
                <span className={`text-xs tabular-nums ${tem ? "text-mut" : "text-mut/60"}`}>{tem ? quantos(tem) : "nenhum"}</span>
                <Check className={`size-4 shrink-0 ${n === nivel ? "" : "invisible"}`} />
              </button>
            );
          })}
          <p className="border-t border-line/40 px-3.5 py-2 text-[11px] leading-snug text-mut">★ = questões reais do seu banco que cobram o artigo.</p>
        </div>
      )}
    </div>
  );
}
