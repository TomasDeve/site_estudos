import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { juntarRevisoes, type Revisao } from "@/features/lei/revisaoLei";
import type { ArtigoLei, IndiceArtigo, Remissao } from "@/features/lei/textoLei";
import type { LeiGrifo, LeiLeitura, Tables } from "@/types/db";
import type { NovoGrifo } from "./cadernoLeitor";

/** Bloco de leitura (um assunto de uma lei) sem o texto: é o que a lista e a busca usam. */
export type BlocoLei = Omit<Tables<"lei_blocos">, "artigos" | "remissoes" | "questoes" | "indice" | "user_id" | "atualizado_em" | "versao" | "fonte"> & {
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
  /** As questões de cada ★: {"53": [ids]} é o artigo, {"5#12": [ids]} é o item 12 do art. 5º. */
  questoes?: Record<string, string[]>;
  fonte: string;
}

/** O texto de um bloco. Não muda durante a leitura. */
export function useLeiTexto(blocoId: string | undefined) {
  return useQuery({
    queryKey: ["lei_blocos", blocoId, "texto"],
    enabled: !!blocoId,
    staleTime: Infinity,
    queryFn: async (): Promise<TextoDaLei | null> => {
      const { data, error } = await supabase.from("lei_blocos").select("artigos, remissoes, questoes, fonte").eq("id", blocoId!).maybeSingle();
      if (error) throw error;
      return data as unknown as TextoDaLei | null;
    },
  });
}

const COLUNAS_QUESTAO =
  "id, topico_id, tipo, fonte, texto_associado, contexto, enunciado, alternativas, comentario, gabarito, gabarito_letra, resposta, resposta_letra, topicos(materia_id)";

/** Uma questão da caixinha da ★. */
export type QuestaoDaLei = Pick<
  Tables<"topico_questoes">,
  | "id"
  | "topico_id"
  | "tipo"
  | "fonte"
  | "texto_associado"
  | "contexto"
  | "enunciado"
  | "alternativas"
  | "comentario"
  | "gabarito"
  | "gabarito_letra"
  | "resposta"
  | "resposta_letra"
> & { topicos: { materia_id: string } | null };

/** As questões atrás de uma ★. A lista de ids vai na URL, por isso em lotes. */
export function useQuestoesDaLei(ids: string[]) {
  return useQuery({
    queryKey: ["topico_questoes", "lei", ids],
    queryFn: async (): Promise<QuestaoDaLei[]> => {
      const lotes = Array.from({ length: Math.ceil(ids.length / 60) }, (_, i) => ids.slice(i * 60, (i + 1) * 60));
      const partes = await Promise.all(
        lotes.map(async (lote) => {
          const { data, error } = await supabase.from("topico_questoes").select(COLUNAS_QUESTAO).in("id", lote).neq("status", "arquivada");
          if (error) throw error;
          return data as unknown as QuestaoDaLei[];
        })
      );
      return partes.flat();
    },
  });
}

const BALDE_AUDIO = "lei-audios";

/** Um arquivo pronto para tocar: marcas = [data-b do trecho, segundo em que começa]. */
export interface VersaoAudio {
  arquivo: string;
  balde: string;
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

/** Quais blocos têm áudio gravado e quantos segundos dura (sem as marcas, que só vêm com a faixa). */
export function useLeiAudios() {
  return useQuery({
    queryKey: ["lei_audios"],
    staleTime: 10 * 60_000,
    queryFn: async (): Promise<Map<string, number>> => {
      const { data, error } = await supabase.from("lei_audios").select("bloco_id, duracao");
      if (error) throw error;
      return new Map(data.map((a) => [a.bloco_id, Number(a.duracao)]));
    },
  });
}

/** Endereço temporário do arquivo: o balde é privado. */
export async function enderecoDoAudio(arquivo: string, balde: string): Promise<string> {
  const { data, error } = await supabase.storage.from(balde).createSignedUrl(arquivo, 24 * 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function buscarFaixa(blocoId: string): Promise<FaixaLei | null> {
  const { data, error } = await supabase.from("lei_audios").select("arquivo, duracao, marcas, ideias").eq("bloco_id", blocoId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const versao = async (v: Pick<VersaoAudio, "arquivo" | "duracao" | "marcas">): Promise<VersaoAudio> => ({
    arquivo: v.arquivo,
    balde: BALDE_AUDIO,
    url: await enderecoDoAudio(v.arquivo, BALDE_AUDIO),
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
export function useLeiLeituras(enabled = true) {
  return useQuery({
    queryKey: ["lei_leituras"],
    enabled,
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

const CHAVE_REVISOES = "lei.revisoes";

function revisoesDaqui(): Revisao[] {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE_REVISOES) ?? "[]") as Revisao[];
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

function gravarRevisoesAqui(l: Revisao[]) {
  try {
    localStorage.setItem(CHAVE_REVISOES, JSON.stringify(l));
  } catch {
    /* sem localStorage */
  }
}

/**
 * Onde a revisão está em cada bloco. Junta o banco com este aparelho (o mais recente de cada bloco
 * vale) e sobe o que ficou só aqui; sem internet, vale o que está aqui.
 */
export function useLeiRevisoes(enabled = true) {
  return useQuery({
    queryKey: ["lei_revisoes"],
    enabled,
    staleTime: 0,
    retry: false,
    networkMode: "always",
    queryFn: async (): Promise<Revisao[]> => {
      const { data } = await supabase
        .from("lei_revisoes")
        .select("bloco_id, vezes, revisado_em, posicao, atualizado_em")
        .abortSignal(AbortSignal.timeout(6000));
      const { todas, faltaSubir } = juntarRevisoes(data ?? [], revisoesDaqui());
      if (data) {
        gravarRevisoesAqui(todas);
        faltaSubir.forEach((r) => void subirRevisao(r));
      }
      return todas;
    },
  });
}

async function subirRevisao(r: Revisao) {
  const { data } = await supabase.auth.getSession();
  const user_id = data.session?.user.id;
  if (!user_id) return;
  await supabase.from("lei_revisoes").upsert({ ...r, user_id }, { onConflict: "user_id,bloco_id" });
}

const revisoesPorSubir = new Map<string, { timer: number; r: Revisao }>();

/** Guarda neste aparelho na hora e no banco logo depois. Fora do React: a voz segue com a tela apagada. */
export function guardarRevisao(qc: QueryClient, r: Revisao) {
  const trocar = (l: Revisao[]) => [...l.filter((x) => x.bloco_id !== r.bloco_id), r];
  gravarRevisoesAqui(trocar(revisoesDaqui()));
  qc.setQueryData<Revisao[]>(["lei_revisoes"], (l) => l && trocar(l));
  clearTimeout(revisoesPorSubir.get(r.bloco_id)?.timer);
  const timer = window.setTimeout(() => {
    revisoesPorSubir.delete(r.bloco_id);
    void subirRevisao(r);
  }, 700);
  revisoesPorSubir.set(r.bloco_id, { timer, r });
}

export const revisaoDoBloco = (blocoId: string) => revisoesDaqui().find((r) => r.bloco_id === blocoId);

// trocou de aplicativo ou fechou antes de subir: sobe já
if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    for (const { timer, r } of revisoesPorSubir.values()) {
      clearTimeout(timer);
      void subirRevisao(r);
    }
    revisoesPorSubir.clear();
  });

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
