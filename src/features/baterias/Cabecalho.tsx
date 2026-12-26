import type { ReactNode } from "react";
import { ArrowLeft, ListChecks, type LucideIcon } from "lucide-react";
import { BotaoTelaCheia, useSecaoCheia } from "@/layouts/SecaoTelaCheia";

/** O topo fixo das telas de Baterias, Simulados e Redação, com o botão de tela cheia no canto. */
export function Cabecalho({
  titulo,
  icone: Icone = ListChecks,
  onVoltar,
  children,
  faixa,
}: {
  titulo: string;
  icone?: LucideIcon;
  /** Sem ele (a tela inicial da seção) não há seta: quem troca de seção é o menu. */
  onVoltar?: () => void;
  /** Botões do canto direito, antes do de tela cheia. */
  children?: ReactNode;
  /** O que fica preso logo abaixo do topo. */
  faixa?: ReactNode;
}) {
  const { cheia } = useSecaoCheia();
  return (
    <header
      className={`sticky top-[var(--topo-site,0px)] z-10 flex min-h-13 shrink-0 items-center gap-2 border-b border-line/50 bg-navy-900/90 pb-2 pr-2 backdrop-blur-sm sm:gap-3 sm:py-2.5 sm:pr-4 print:hidden ${
        cheia ? "pt-[calc(0.5rem+env(safe-area-inset-top))]" : "pt-2"
      } ${onVoltar ? "pl-2 sm:pl-4" : "pl-4 sm:pl-6"}`}
    >
      {onVoltar && (
        <button
          onClick={onVoltar}
          className="shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-txt sm:p-1.5"
          title="Voltar"
          aria-label="Voltar"
        >
          <ArrowLeft className="size-4" />
        </button>
      )}
      <Icone className="size-4 shrink-0 text-gold max-sm:hidden" />
      {/* No celular o nome vai em até 2 linhas: o espaço é do cronômetro e do Imprimir */}
      <h1 className="min-w-0 text-sm font-semibold leading-snug text-txt max-sm:line-clamp-2 sm:truncate sm:text-base">
        {titulo}
      </h1>
      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {children}
        <BotaoTelaCheia />
      </div>
      {faixa}
    </header>
  );
}
