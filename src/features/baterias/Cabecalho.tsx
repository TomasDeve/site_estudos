import type { ReactNode } from "react";
import { ArrowLeft, ListChecks } from "lucide-react";

/** O topo fixo das telas de Baterias e Simulados. */
export function Cabecalho({
  titulo,
  onVoltar,
  children,
}: {
  titulo: string;
  onVoltar: () => void;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b border-line/50 bg-navy-900/90 px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur-sm sm:gap-3 sm:px-4 sm:py-3 print:hidden">
      <button
        onClick={onVoltar}
        className="shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-txt sm:p-1.5"
        title="Voltar"
        aria-label="Voltar"
      >
        <ArrowLeft className="size-4" />
      </button>
      <ListChecks className="size-4 shrink-0 text-gold max-sm:hidden" />
      {/* No celular o nome vai em até 2 linhas: o espaço é do cronômetro e do Imprimir */}
      <h1 className="min-w-0 text-sm font-semibold leading-snug text-txt max-sm:line-clamp-2 sm:truncate sm:text-base">
        {titulo}
      </h1>
      {children}
    </header>
  );
}
