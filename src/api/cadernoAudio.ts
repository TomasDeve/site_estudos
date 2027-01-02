import { useQuery } from "@tanstack/react-query";
import { enderecoDoAudio, type FaixaLei } from "@/api/leiSeca";
import { supabase } from "@/lib/supabase";

/** Um pedaço da explicação: em que segundo começa, o que fica em destaque (data-b) e o nome dele. */
export interface TrechoFalado {
  ini: number;
  b: number[];
  nome: string;
}

/** A "página" do resumo geral: a aula do caderno inteiro, no começo dele. */
export const PAGINA_RESUMO = 0;

/** A aula animada da página: o nome do desenho, a voz e em que segundo ela diz cada palavra. */
export interface AulaAnimada {
  pagina: number;
  desenho: string;
  duracao: number;
  trechos: { ini: number; nome: string }[];
  tempos: [ini: number, fim: number, palavra: string][];
}

const BALDE = "caderno-audios";
const PREFIXO = "caderno:";
const PREFIXO_AULA = "aula:";

/** O nome da página falada no tocador, que é o mesmo da Lei seca: "caderno:<id>:<página>". */
export const idDaPagina = (cadernoId: string, pagina: number) => `${PREFIXO}${cadernoId}:${pagina}`;
/** A aula animada da mesma página toca no mesmo lugar: "aula:<id>:<página>". */
export const idDaAula = (cadernoId: string, pagina: number) => `${PREFIXO_AULA}${cadernoId}:${pagina}`;
export const ehCaderno = (id: string | null) => !!id && (id.startsWith(PREFIXO) || id.startsWith(PREFIXO_AULA));
function paginaDe(prefixo: string, id: string | null, cadernoId: string): number | null {
  const meu = `${prefixo}${cadernoId}:`;
  return id?.startsWith(meu) ? Number(id.slice(meu.length)) : null;
}
/** A página deste caderno que está no tocador; null se ele está fechado ou com outra coisa (a aula também é outra). */
export const paginaDoAudio = (id: string | null, cadernoId: string) => paginaDe(PREFIXO, id, cadernoId);
export const paginaDaAula = (id: string | null, cadernoId: string) => paginaDe(PREFIXO_AULA, id, cadernoId);

/** Duração, em segundos, do áudio e da aula animada de uma página (o resumo geral só tem a aula). */
export interface PaginaComAudio {
  audio: number | null;
  aula: number | null;
}

/** As páginas do caderno que têm áudio, e o resumo geral na página 0. */
export function useCadernoAudios(cadernoId: string | undefined) {
  return useQuery({
    queryKey: ["caderno_audios", cadernoId],
    enabled: !!cadernoId,
    staleTime: 60_000,
    queryFn: async (): Promise<Map<number, PaginaComAudio>> => {
      const [paginas, caderno] = await Promise.all([
        supabase.from("caderno_audios").select("pagina, duracao, aula_duracao:aula->duracao").eq("caderno_id", cadernoId!).order("pagina"),
        supabase.from("caderno_conteudos").select("aula_duracao:aula->duracao").eq("caderno_id", cadernoId!).maybeSingle(),
      ]);
      if (paginas.error) throw paginas.error;
      if (caderno.error) throw caderno.error;
      const tem = new Map<number, PaginaComAudio>();
      if (caderno.data?.aula_duracao) tem.set(PAGINA_RESUMO, { audio: null, aula: Number(caderno.data.aula_duracao) });
      for (const a of paginas.data) tem.set(a.pagina, { audio: Number(a.duracao), aula: a.aula_duracao ? Number(a.aula_duracao) : null });
      return tem;
    },
  });
}

/** Os trechos de cada página já buscada. A marca do tocador é a posição do trecho nesta lista. */
const buscados = new Map<string, TrechoFalado[]>();
export const trechosDaPagina = (id: string) => buscados.get(id) ?? [];

const aulas = new Map<string, AulaAnimada>();
export const aulaBuscada = (id: string) => aulas.get(id) ?? null;

async function buscarAula(id: string): Promise<FaixaLei | null> {
  const [cadernoId, pg] = id.slice(PREFIXO_AULA.length).split(":");
  const pagina = Number(pg);
  const { data, error } = await (pagina === PAGINA_RESUMO
    ? supabase.from("caderno_conteudos").select("aula").eq("caderno_id", cadernoId).maybeSingle()
    : supabase.from("caderno_audios").select("aula").eq("caderno_id", cadernoId).eq("pagina", pagina).maybeSingle());
  if (error) throw error;
  if (!data?.aula) return null;
  const { arquivo, ...aula } = data.aula as unknown as AulaAnimada & { arquivo: string };
  const url = await enderecoDoAudio(arquivo, BALDE);
  aulas.set(id, { ...aula, pagina });
  return { blocoId: id, som: { arquivo, balde: BALDE, url, duracao: aula.duracao, marcas: aula.trechos.map((t, k) => [k, t.ini]) } };
}

export async function buscarPaginaFalada(id: string): Promise<FaixaLei | null> {
  if (id.startsWith(PREFIXO_AULA)) return buscarAula(id);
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
    som: { arquivo: data.arquivo, balde: BALDE, url, duracao: Number(data.duracao), marcas: trechos.map((t, k) => [k, t.ini]) },
  };
}
