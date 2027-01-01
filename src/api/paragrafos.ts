import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase, supabaseAnonKey, supabaseUrl } from "@/lib/supabase";
import type { Json, RedacaoParagrafo, TablesInsert } from "@/types/db";
import { removerFotosRedacao } from "@/api/redacoes";
import type { ParteRedacao, TipoParagrafo } from "@/features/paragrafos/paragrafos";

const CHAVE = ["redacao_paragrafos"] as const;

/** O que a IA devolve (edge function corrigir-paragrafo). */
export interface CorrecaoParagrafo {
  conceito: 0 | 1 | 2 | 3;
  veredito: string;
  /** Diagnóstico do que pesou no conceito. Correções antigas trazem pontos/max em vez de situacao. */
  criterios: {
    nome: string;
    situacao?: "ok" | "parcial" | "faltou";
    pontos?: number;
    max?: number;
    comentario: string;
  }[];
  acertos: string[];
  melhorar: string[];
  erros: { trecho: string; correcao: string; explicacao: string }[];
  reescrita: string;
  /** Gravado pelo site (não vem da IA): abriu o "Ver resposta" antes de corrigir. */
  consultou_repertorio?: boolean;
  /** Tokens e custo da correção (a edge function mede; a saída inclui o raciocínio da IA). */
  uso?: UsoIA;
}

/** Correção da redação inteira (tipo "redacao"): conceito de cada aspecto e da estrutura. */
export interface CorrecaoRedacao {
  veredito: string;
  aspecto1: AspectoCorrigido;
  aspecto2: AspectoCorrigido;
  aspecto3: AspectoCorrigido;
  estrutura: { situacao: "ok" | "parcial" | "faltou"; comentario: string };
  acertos: string[];
  melhorar: string[];
  erros: { trecho: string; correcao: string; explicacao: string }[];
  consultou_repertorio?: boolean;
  /** Gravado pelo site: os parágrafos que ele escreveu (sem o campo = os 4). */
  partes?: ParteRedacao[];
  uso?: UsoIA;
  /** A foto da folha tem os erros circulados e numerados na ordem de `erros` (correção feita no chat). */
  marcas_na_foto?: boolean;
}

export interface AspectoCorrigido {
  conceito: 0 | 1 | 2 | 3;
  comentario: string;
}

export interface UsoIA {
  modelo: string;
  esforco?: string;
  entrada: number;
  saida: number;
  custo_usd: number;
}

export interface PedidoCorrecao {
  tipo: TipoParagrafo;
  tema: string;
  textos: { texto: string; fonte: string }[];
  aspectos: string[];
  aspecto: number | null;
  texto: string;
  linhas: number;
  meta: [number, number];
  /** Caracteres por linha da folha (a largura da caixa de escrita). */
  caracteresPorLinha: number;
  repertorio: string[];
  /** Parágrafo modelo daquela parte: a régua de nota máxima para a IA. */
  paragrafoModelo: string;
  /** Modelo e esforço da IA (o nível de correção escolhido no site). */
  modelo: string;
  esforco: "low" | "medium" | "high";
  /** Só na redação inteira: valor de cada aspecto na proposta ("8,50", "10,00", "10,00"). */
  valores?: string[];
  /** Só na redação inteira: os parágrafos que ele escreveu (a IA não cobra os outros). */
  partes?: ParteRedacao[];
}

/** Corrige um parágrafo (introdução, desenvolvimento ou conclusão). */
export function corrigirParagrafo(pedido: PedidoCorrecao, signal?: AbortSignal): Promise<CorrecaoParagrafo> {
  return chamarCorrecao<CorrecaoParagrafo>(pedido, signal);
}

/** Corrige a redação inteira (tipo "redacao"). */
export function corrigirRedacao(pedido: PedidoCorrecao, signal?: AbortSignal): Promise<CorrecaoRedacao> {
  return chamarCorrecao<CorrecaoRedacao>({ ...pedido, tipo: "redacao" }, signal);
}

/** Chama a Edge Function `corrigir-paragrafo` (resposta inteira em JSON, sem streaming). */
async function chamarCorrecao<T>(pedido: PedidoCorrecao, signal?: AbortSignal): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Sessão expirada — entre de novo no site.");

  const res = await fetch(`${supabaseUrl}/functions/v1/corrigir-paragrafo`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: supabaseAnonKey,
    },
    body: JSON.stringify(pedido),
  });
  if (!res.ok) {
    const detalhe = await res.text().catch(() => "");
    throw new Error(detalhe.trim() || `A IA não respondeu (HTTP ${res.status}).`);
  }
  return (await res.json()) as T;
}

/** Os últimos parágrafos treinados (para o histórico e para o sorteio não repetir tema). */
export function useParagrafosRecentes() {
  return useQuery({
    queryKey: CHAVE,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("redacao_paragrafos")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as RedacaoParagrafo[];
    },
  });
}

/** Tokens e custo das correções do mês (só a coluna do uso, sem baixar os textos). */
export function useGastoIAMes() {
  return useQuery({
    queryKey: [...CHAVE, "gasto-mes"],
    queryFn: async () => {
      const agora = new Date();
      const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString();
      const { data, error } = await supabase
        .from("redacao_paragrafos")
        .select("uso:correcao->uso")
        .gte("created_at", inicioMes);
      if (error) throw error;
      const usos = (data as unknown as { uso: UsoIA | null }[]).map((d) => d.uso).filter((u): u is UsoIA => !!u);
      return {
        correcoes: usos.length,
        entrada: usos.reduce((s, u) => s + u.entrada, 0),
        saida: usos.reduce((s, u) => s + u.saida, 0),
        custo: usos.reduce((s, u) => s + u.custo_usd, 0),
      };
    },
  });
}

export function useSalvarParagrafo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      linha: Omit<TablesInsert<"redacao_paragrafos">, "correcao"> & { correcao: CorrecaoParagrafo }
    ) => {
      const { data, error } = await supabase
        .from("redacao_paragrafos")
        .insert({ ...linha, correcao: linha.correcao as unknown as Json })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
  });
}

export function useExcluirParagrafo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await supabase.from("redacao_paragrafos").select("fotos").eq("id", id).maybeSingle();
      const { error } = await supabase.from("redacao_paragrafos").delete().eq("id", id);
      if (error) throw error;
      // a foto da folha sai junto (best-effort: arquivo órfão não trava a tela)
      await removerFotosRedacao(data?.fotos ?? []).catch(() => {});
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
  });
}

/** Textos motivadores completos, por tema: só os das propostas que vieram de prova ou simulado. */
export function useTextosMotivadores() {
  return useQuery({
    queryKey: ["redacao_motivadores"],
    staleTime: Infinity,
    queryFn: async (): Promise<Record<string, { texto: string; fonte: string }[]>> => {
      const { data, error } = await supabase.from("redacao_motivadores").select("tema_id, textos");
      if (error) throw error;
      return Object.fromEntries(data.map((l) => [l.tema_id, l.textos as unknown as { texto: string; fonte: string }[]]));
    },
  });
}
