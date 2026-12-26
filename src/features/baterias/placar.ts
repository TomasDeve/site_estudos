import { acertou, estaResolvida } from "@/features/conteudos/questaoModelo";

type QuestaoDoPlacar = Parameters<typeof acertou>[0];

/** Placar de um conjunto de questões: quantas corrigidas, quantas certas e o % (null = nenhuma). */
export function placarDe(lista: QuestaoDoPlacar[]) {
  const respondidas = lista.filter((q) => estaResolvida(q));
  const acertos = respondidas.filter((q) => acertou(q)).length;
  return {
    respondidas: respondidas.length,
    acertos,
    pct: respondidas.length ? Math.round((acertos / respondidas.length) * 100) : null,
  };
}
