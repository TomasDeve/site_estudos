import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { EstrelasCaderno } from "@/features/cadernos/estrelasCaderno";
import type { CadernoGrifo, CadernoResposta } from "@/types/db";

/** Um assunto do caderno que abre direto da matéria: páginas de `pg` a `fim`, com a revisão final em `revisao`. */
export interface ParteCaderno {
  topico_id: string;
  titulo: string;
  /** Nome completo, para o filtro dentro do caderno (`titulo` é o curto, do atalho na matéria). */
  nome?: string;
  pg: number;
  fim: number;
  revisao: number | null;
}

/** Cadernos que já têm a versão para ler no site → os assuntos dele (vazio = caderno inteiro). O HTML é pesado e fica de fora. */
export function useCadernosNoSite() {
  return useQuery({
    queryKey: ["caderno_conteudos", "ids"],
    queryFn: async (): Promise<Map<string, ParteCaderno[]>> => {
      const { data, error } = await supabase.from("caderno_conteudos").select("caderno_id, partes");
      if (error) throw error;
      return new Map(data.map((d) => [d.caderno_id, (d.partes ?? []) as unknown as ParteCaderno[]]));
    },
  });
}

/** O HTML do caderno (preparado por tools/caderno-site) e as questões de cada ★. Não muda durante a leitura. */
export function useCadernoConteudo(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_conteudos", cadernoId],
    enabled: !!cadernoId,
    staleTime: Infinity,
    queryFn: async (): Promise<{ html: string; versao: string; questoes: EstrelasCaderno } | null> => {
      const { data, error } = await supabase
        .from("caderno_conteudos")
        .select("html, versao, questoes")
        .eq("caderno_id", cadernoId!)
        .maybeSingle();
      if (error) throw error;
      return data && { ...data, questoes: (data.questoes ?? {}) as EstrelasCaderno };
    },
  });
}

/**
 * Página em que a leitura parou, guardada no banco para valer em todos os aparelhos. Busca sempre de
 * novo ao abrir e ao voltar para a aba; sem rede, falha rápido e vale o que está neste aparelho.
 */
export function useCadernoLeitura(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_leitura", cadernoId],
    enabled: !!cadernoId,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    networkMode: "always",
    queryFn: async (): Promise<{ pagina: number; em: number }> => {
      const { data, error } = await supabase
        .from("cadernos")
        .select("leitura_pagina, leitura_em")
        .eq("id", cadernoId!)
        .abortSignal(AbortSignal.timeout(4000))
        .maybeSingle();
      if (error) throw error;
      return { pagina: data?.leitura_pagina ?? 0, em: data?.leitura_em ? Date.parse(data.leitura_em) : 0 };
    },
  });
}

/** Se falhar, tudo bem: a página fica neste aparelho e sobe na próxima vez que o caderno abrir. */
export async function salvarCadernoLeitura(cadernoId: string, pagina: number, em: number) {
  await supabase
    .from("cadernos")
    .update({ leitura_pagina: pagina, leitura_em: new Date(em).toISOString() })
    .eq("id", cadernoId);
}

export function useCadernoGrifos(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_grifos", cadernoId],
    enabled: !!cadernoId,
    queryFn: async (): Promise<CadernoGrifo[]> => {
      const { data, error } = await supabase
        .from("caderno_grifos")
        .select("*")
        .eq("caderno_id", cadernoId!)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

export function useCadernoRespostas(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_respostas", cadernoId],
    enabled: !!cadernoId,
    queryFn: async (): Promise<CadernoResposta[]> => {
      const { data, error } = await supabase
        .from("caderno_respostas")
        .select("*")
        .eq("caderno_id", cadernoId!);
      if (error) throw error;
      return data;
    },
  });
}

export type NovoGrifo = Pick<CadernoGrifo, "id" | "ini_b" | "ini_o" | "fim_b" | "fim_o" | "texto" | "cor" | "nota">;

/**
 * Grifos: a tela já desenhou o grifo no texto antes de salvar (resposta imediata); aqui só
 * mantém o cache do React Query em dia com o banco. O id é gerado no aparelho para a tela
 * poder apagar/editar o grifo antes de o insert voltar.
 */
export function useGrifoMutations(cadernoId: string) {
  const qc = useQueryClient();
  const chave = ["caderno_grifos", cadernoId];
  const mexer = (f: (l: CadernoGrifo[]) => CadernoGrifo[]) =>
    qc.setQueryData<CadernoGrifo[]>(chave, (l) => f(l ?? []));

  const criar = useMutation({
    mutationFn: async (g: NovoGrifo) => {
      const { error } = await supabase.from("caderno_grifos").insert({ ...g, caderno_id: cadernoId });
      if (error) throw error;
    },
    onError: () => qc.invalidateQueries({ queryKey: chave }),
    onMutate: (g) =>
      mexer((l) => [
        ...l,
        { ...g, caderno_id: cadernoId, user_id: "", created_at: new Date().toISOString() },
      ]),
  });
  const editar = useMutation({
    mutationFn: async ({ id, ...mud }: { id: string; cor?: string; nota?: string }) => {
      const { error } = await supabase.from("caderno_grifos").update(mud).eq("id", id);
      if (error) throw error;
    },
    onError: () => qc.invalidateQueries({ queryKey: chave }),
    onMutate: ({ id, ...mud }) => mexer((l) => l.map((g) => (g.id === id ? { ...g, ...mud } : g))),
  });
  const apagar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("caderno_grifos").delete().eq("id", id);
      if (error) throw error;
    },
    onError: () => qc.invalidateQueries({ queryKey: chave }),
    onMutate: (id) => mexer((l) => l.filter((g) => g.id !== id)),
  });
  return { criar, editar, apagar };
}

/** Resposta de uma questão do caderno: grava a letra (ou só as riscadas) e o acerto. */
export function useRespostaMutations(cadernoId: string) {
  const qc = useQueryClient();
  const chave = ["caderno_respostas", cadernoId];

  const salvar = useMutation({
    mutationFn: async (r: Pick<CadernoResposta, "questao" | "letra" | "certa" | "riscadas" | "respondida_em">) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("caderno_respostas").upsert(
        {
          ...r,
          user_id: u.user?.id,
          caderno_id: cadernoId,
          atualizado_em: new Date().toISOString(),
        },
        { onConflict: "user_id,caderno_id,questao" }
      );
      if (error) throw error;
    },
    onError: () => qc.invalidateQueries({ queryKey: chave }),
    onMutate: (r) =>
      qc.setQueryData<CadernoResposta[]>(chave, (l) => {
        const resto = (l ?? []).filter((x) => x.questao !== r.questao);
        return [
          ...resto,
          { ...r, caderno_id: cadernoId, user_id: "", atualizado_em: new Date().toISOString() },
        ];
      }),
  });
  const refazer = useMutation({
    mutationFn: async (questao: string) => {
      const { error } = await supabase
        .from("caderno_respostas")
        .delete()
        .eq("caderno_id", cadernoId)
        .eq("questao", questao);
      if (error) throw error;
    },
    onError: () => qc.invalidateQueries({ queryKey: chave }),
    onMutate: (questao) =>
      qc.setQueryData<CadernoResposta[]>(chave, (l) => (l ?? []).filter((x) => x.questao !== questao)),
  });
  return { salvar, refazer };
}
