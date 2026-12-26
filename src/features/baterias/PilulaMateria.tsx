import type { QuestaoDeBateria } from "@/api/baterias";
import { corDesempenho } from "@/features/conteudos/desempenho";
import { placarDe } from "./placar";

/** "( Português 71% )": escolhe a matéria, já com o % de acerto na cor do desempenho. */
export function PilulaMateria({
  rotulo,
  titulo,
  questoes,
  ativa,
  onClick,
}: {
  rotulo: string;
  titulo: string;
  questoes: QuestaoDeBateria[];
  ativa: boolean;
  onClick: () => void;
}) {
  const { pct } = placarDe(questoes);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativa}
      title={`${titulo} · ${questoes.length} ${questoes.length === 1 ? "questão" : "questões"}`}
      className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
        ativa
          ? "border-gold/50 bg-gold/15 text-gold"
          : "border-line/60 text-dim hover:border-line hover:bg-navy-700/60 hover:text-txt"
      }`}
    >
      {rotulo}
      {pct !== null && <span className={`tabular-nums ${corDesempenho(pct).texto}`}>{pct}%</span>}
    </button>
  );
}
