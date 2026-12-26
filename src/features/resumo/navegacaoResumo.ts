import type { FiltroResumo } from "./itensResumo";

/**
 * As telas do quadro do resumo (a navegação do celular do GTA, sem o celular): a tela
 * inicial (um app por matéria), o app aberto (os quadradinhos das questões) e uma
 * questão aberta. `escopo` = id da matéria, ou "tudo" (os atalhos Faltam, No Anki, Todas).
 */
export type TelaResumo =
  | { tipo: "inicio" }
  | { tipo: "app"; escopo: string; filtro: FiltroResumo }
  | { tipo: "questao"; escopo: string; filtro: FiltroResumo; questaoId: string };

export const ESCOPO_TUDO = "tudo";

/** Para onde o "voltar" leva: questão → app → tela inicial. */
export function telaPai(t: TelaResumo): TelaResumo {
  if (t.tipo === "questao") return { tipo: "app", escopo: t.escopo, filtro: t.filtro };
  return { tipo: "inicio" };
}

/**
 * "Ver no quadro" (o aviso do "Adicionar ao resumo"):
 * abre a gaveta do quadro, que existe em todas as páginas de questões.
 */
export const EVENTO_ABRIR_QUADRO = "quadro-resumo:abrir";
/** Um trecho saiu do resumo pelo quadro — o botão "No resumo" da questão volta a "Adicionar". */
export const EVENTO_QUESTAO_REMOVIDA = "quadro-resumo:removida";

export interface PedidoQuadro {
  questaoId?: string;
  materiaId?: string;
}

/** A tela que um pedido "Ver no quadro" abre. */
export function telaDoPedido(p: PedidoQuadro): TelaResumo {
  if (p.questaoId)
    return { tipo: "questao", escopo: p.materiaId ?? ESCOPO_TUDO, filtro: "todas", questaoId: p.questaoId };
  if (p.materiaId) return { tipo: "app", escopo: p.materiaId, filtro: "todas" };
  return { tipo: "inicio" };
}

export function abrirQuadroResumo(pedido: PedidoQuadro = {}) {
  window.dispatchEvent(new CustomEvent<PedidoQuadro>(EVENTO_ABRIR_QUADRO, { detail: pedido }));
}

export function avisarQuestaoRemovida(questaoId: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENTO_QUESTAO_REMOVIDA, { detail: questaoId }));
}
