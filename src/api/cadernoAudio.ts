import { useQuery } from "@tanstack/react-query";
import { enderecoDoAudio, type FaixaLei } from "@/api/leiSeca";
import { supabase } from "@/lib/supabase";

/** Um pedaço da explicação: em que segundo começa, o que fica em destaque (data-b) e o nome dele. */
export interface TrechoFalado {
  ini: number;
  b: number[];
  nome: string;
}

const BALDE = "caderno-audios";
const PREFIXO = "caderno:";

/** O nome da página falada no tocador, que é o mesmo da Lei seca: "caderno:<id>:<página>". */
export const idDaPagina = (cadernoId: string, pagina: number) => `${PREFIXO}${cadernoId}:${pagina}`;
export const ehCaderno = (id: string | null) => !!id?.startsWith(PREFIXO);
/** A página deste caderno que está no tocador; null se ele está fechado ou com outra coisa. */
export function paginaDoAudio(id: string | null, cadernoId: string): number | null {
  const meu = `${PREFIXO}${cadernoId}:`;
  return id?.startsWith(meu) ? Number(id.slice(meu.length)) : null;
}

/** Páginas do caderno que têm áudio → duração em segundos. */
export function useCadernoAudios(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_audios", cadernoId],
    enabled: !!cadernoId,
    staleTime: 60_000,
    queryFn: async (): Promise<Map<number, number>> => {
      const { data, error } = await supabase.from("caderno_audios").select("pagina, duracao").eq("caderno_id", cadernoId!).order("pagina");
      if (error) throw error;
      return new Map(data.map((a) => [a.pagina, Number(a.duracao)]));
    },
  });
}

/** Os trechos de cada página já buscada. A marca do tocador é a posição do trecho nesta lista. */
const buscados = new Map<string, TrechoFalado[]>();
export const trechosDaPagina = (id: string) => buscados.get(id) ?? [];

export async function buscarPaginaFalada(id: string): Promise<FaixaLei | null> {
  const [cadernoId, pagina] = id.slice(PREFIXO.length).split(":");
  const { data, error } = await supabase
    .from("caderno_audios")
    .select("arquivo, duracao, trechos")
    .eq("caderno_id", cadernoId)
    .eq("pagina", Number(pagina))
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const trechos = data.trechos as unknown as TrechoFalado[];
  const url = await enderecoDoAudio(data.arquivo, BALDE);
  buscados.set(id, trechos);
  return {
    blocoId: id,
    lei: { arquivo: data.arquivo, balde: BALDE, url, duracao: Number(data.duracao), marcas: trechos.map((t, k) => [k, t.ini]) },
    ideias: null,
  };
}
