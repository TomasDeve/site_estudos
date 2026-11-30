import { useQuery, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { RedacaoRascunho } from "@/types/db";
import type { ParteRedacao } from "@/features/paragrafos/paragrafos";

export const CHAVE_RASCUNHOS = ["redacao_rascunhos"] as const;

/** O rascunho da redação digitada de um tema (o mesmo formato no aparelho e no banco). */
export interface RascunhoRedacao {
  temaId: string;
  texto: string;
  /** Os parágrafos marcados; null = os 4. */
  partes: ParteRedacao[] | null;
  /** Tempo escrevendo até o último salvamento. */
  segundos: number;
  /** Hora do último salvamento (ms, relógio do aparelho): o mais novo vence. */
  atualizadoEm: number;
}

function daLinha(l: RedacaoRascunho): RascunhoRedacao {
  return {
    temaId: l.tema_id,
    texto: l.texto,
    partes: (l.partes as ParteRedacao[] | null) ?? null,
    segundos: l.segundos,
    atualizadoEm: new Date(l.atualizado_em).getTime(),
  };
}

/** Os rascunhos da redação digitada (um por tema). */
export function useRascunhosRedacao() {
  return useQuery({
    queryKey: CHAVE_RASCUNHOS,
    queryFn: async () => {
      const { data, error } = await supabase.from("redacao_rascunhos").select("*");
      if (error) throw error;
      return (data as RedacaoRascunho[]).map(daLinha);
    },
  });
}

/** Guarda o rascunho no banco (um por tema) e já põe na lista em memória. */
export async function salvarRascunhoRedacao(qc: QueryClient, r: RascunhoRedacao) {
  const { error } = await supabase.from("redacao_rascunhos").upsert(
    {
      tema_id: r.temaId,
      texto: r.texto,
      partes: r.partes,
      segundos: r.segundos,
      atualizado_em: new Date(r.atualizadoEm).toISOString(),
    },
    { onConflict: "user_id,tema_id" }
  );
  if (error) throw error;
  qc.setQueryData<RascunhoRedacao[]>(CHAVE_RASCUNHOS, (antes) => [
    ...(antes ?? []).filter((x) => x.temaId !== r.temaId),
    r,
  ]);
}

/** Tira o rascunho do tema (a redação foi corrigida, ou ele apagou o texto todo). */
export async function apagarRascunhoRedacao(qc: QueryClient, temaId: string) {
  qc.setQueryData<RascunhoRedacao[]>(CHAVE_RASCUNHOS, (antes) => antes?.filter((x) => x.temaId !== temaId));
  const { error } = await supabase.from("redacao_rascunhos").delete().eq("tema_id", temaId);
  if (error) throw error;
}
