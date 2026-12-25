import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { ArtigoLei, IndiceArtigo, Remissao } from "@/features/lei/textoLei";
import type { LeiGrifo, LeiLeitura, Tables } from "@/types/db";
import type { NovoGrifo } from "./cadernoLeitor";

/** Bloco de leitura (um assunto de uma lei) sem o texto: é o que a lista e a busca usam. */
export type BlocoLei = Omit<Tables<"lei_blocos">, "artigos" | "remissoes" | "indice" | "user_id" | "atualizado_em" | "versao" | "fonte"> & {
  indice: IndiceArtigo[];
};

/** Todos os blocos, na ordem das matérias e das leis. O texto só vem quando o bloco abre. */
export function useLeiBlocos() {
  return useQuery({
    queryKey: ["lei_blocos"],
    staleTime: 60 * 60_000,
    queryFn: async (): Promise<BlocoLei[]> => {
      const { data, error } = await supabase
        .from("lei_blocos")
        .select("id, materia_id, tambem_em, lei, lei_nome, lei_desc, ordem, titulo, faixa, indice, palavras, incidencia")
        .order("ordem");
      if (error) throw error;
      return data as unknown as BlocoLei[];
    },
  });
}

/** Matérias que têm lei seca: decide se o atalho aparece, sem baixar a lista toda. */
export function useMateriasComLei() {
  return useQuery({
    queryKey: ["lei_blocos", "materias"],
    staleTime: 60 * 60_000,
    queryFn: async (): Promise<Set<string>> => {
      const { data, error } = await supabase.from("lei_blocos").select("materia_id");
      if (error) throw error;
      return new Set(data.map((b) => b.materia_id));
    },
  });
}

interface TextoDaLei {
  artigos: ArtigoLei[];
  remissoes: Remissao[];
  fonte: string;
}

/** O texto de um bloco. Não muda durante a leitura. */
export function useLeiTexto(blocoId: string | undefined) {
  return useQuery({
    queryKey: ["lei_blocos", blocoId, "texto"],
    enabled: !!blocoId,
    staleTime: Infinity,
    queryFn: async (): Promise<TextoDaLei | null> => {
      const { data, error } = await supabase.from("lei_blocos").select("artigos, remissoes, fonte").eq("id", blocoId!).maybeSingle();
      if (error) throw error;
      return data as unknown as TextoDaLei | null;
    },
  });
}

const BALDE_AUDIO = "lei-audios";

/** Um arquivo pronto para tocar: marcas = [data-b do trecho, segundo em que começa]. */
export interface VersaoAudio {
  arquivo: string;
  url: string;
  duracao: number;
  marcas: [number, number][];
}

/** O áudio de um bloco: só a lei e, quando há caixas roxas, a lei com as ideias delas. */
export interface FaixaLei {
  blocoId: string;
  lei: VersaoAudio;
  ideias: VersaoAudio | null;
}

/** Quais blocos têm áudio gravado (sem as marcas, que só vêm com a faixa). */
export function useLeiAudios() {
  return useQuery({
    queryKey: ["lei_audios"],
    staleTime: 10 * 60_000,
    queryFn: async (): Promise<Set<string>> => {
      const { data, error } = await supabase.from("lei_audios").select("bloco_id");
      if (error) throw error;
      return new Set(data.map((a) => a.bloco_id));
    },
  });
}

/** Endereço temporário do arquivo: o balde é privado. */
export async function enderecoDoAudio(arquivo: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BALDE_AUDIO).createSignedUrl(arquivo, 24 * 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function buscarFaixa(blocoId: string): Promise<FaixaLei | null> {
  const { data, error } = await supabase.from("lei_audios").select("arquivo, duracao, marcas, ideias").eq("bloco_id", blocoId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const versao = async (v: Pick<VersaoAudio, "arquivo" | "duracao" | "marcas">): Promise<VersaoAudio> => ({
    arquivo: v.arquivo,
    url: await enderecoDoAudio(v.arquivo),
    duracao: Number(v.duracao),
    marcas: v.marcas,
  });
  const [lei, ideias] = await Promise.all([
    versao({ ...data, marcas: data.marcas as unknown as VersaoAudio["marcas"] }),
    data.ideias ? versao(data.ideias as unknown as VersaoAudio) : null,
  ]);
  return { blocoId, lei, ideias };
}

/** O progresso de todos os blocos (só tem linha quem já foi aberto). */
export function useLeiLeituras() {
  return useQuery({
    queryKey: ["lei_leituras"],
    queryFn: async (): Promise<LeiLeitura[]> => {
      const { data, error } = await supabase.from("lei_leituras").select("*");
      if (error) throw error;
      return data;
    },
  });
}

/**
 * O progresso do bloco aberto. Busca sempre de novo ao abrir e ao voltar para a aba, para continuar
 * o que foi lido em outro aparelho; sem rede, falha rápido e vale o que está neste aparelho.
 */
export function useLeiLeitura(blocoId: string | undefined) {
  return useQuery({
    queryKey: ["lei_leitura", blocoId],
    enabled: !!blocoId,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    networkMode: "always",
    queryFn: async (): Promise<LeiLeitura | null> => {
      const { data, error } = await supabase
        .from("lei_leituras")
        .select("*")
        .eq("bloco_id", blocoId!)
        .abortSignal(AbortSignal.timeout(4000))
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export type LeituraSalva = Pick<LeiLeitura, "bloco_id" | "lidos" | "voltas" | "posicao" | "concluido_em" | "atualizado_em">;

/** Se falhar, tudo bem: a leitura fica neste aparelho e sobe na próxima vez que o bloco abrir. */
export async function salvarLeiLeitura(l: LeituraSalva) {
  const { data } = await supabase.auth.getSession();
  const user_id = data.session?.user.id;
  if (!user_id) return;
  await supabase.from("lei_leituras").upsert({ ...l, user_id }, { onConflict: "user_id,bloco_id" });
}

export function useLeiGrifos(blocoId: string | undefined) {
  return useQuery({
    queryKey: ["lei_grifos", blocoId],
    enabled: !!blocoId,
    queryFn: async (): Promise<LeiGrifo[]> => {
      const { data, error } = await supabase.from("lei_grifos").select("*").eq("bloco_id", blocoId!).order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

/** Mesmo esquema dos grifos de caderno: a tela desenha na hora e o banco vem atrás. */
export function useLeiGrifoMutations(blocoId: string) {
  const qc = useQueryClient();
  const chave = ["lei_grifos", blocoId];
  const mexer = (f: (l: LeiGrifo[]) => LeiGrifo[]) => qc.setQueryData<LeiGrifo[]>(chave, (l) => f(l ?? []));
  const onError = () => qc.invalidateQueries({ queryKey: chave });

  const criar = useMutation({
    mutationFn: async (g: NovoGrifo) => {
      const { error } = await supabase.from("lei_grifos").insert({ ...g, bloco_id: blocoId });
      if (error) throw error;
    },
    onError,
    onMutate: (g) =>
      mexer((l) => [...l, { ...g, bloco_id: blocoId, user_id: "", created_at: new Date().toISOString() }]),
  });
  const editar = useMutation({
    mutationFn: async ({ id, ...mud }: { id: string; cor?: string; nota?: string }) => {
      const { error } = await supabase.from("lei_grifos").update(mud).eq("id", id);
      if (error) throw error;
    },
    onError,
    onMutate: ({ id, ...mud }) => mexer((l) => l.map((g) => (g.id === id ? { ...g, ...mud } : g))),
  });
  const apagar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lei_grifos").delete().eq("id", id);
      if (error) throw error;
    },
    onError,
    onMutate: (id) => mexer((l) => l.filter((g) => g.id !== id)),
  });
  return { criar, editar, apagar };
}
