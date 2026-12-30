import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/types/db";

/** Um assunto do áudio: em que segundo começa e o nome. */
export interface ParteAudio {
  ini: number;
  titulo: string;
}

/** Áudio de um dia, sem o roteiro (o texto falado só serve para gravar de novo). */
export type AudioDoDia = Pick<Tables<"audios_do_dia">, "id" | "data" | "posicao" | "ouvido_em"> & {
  arquivo: string;
  duracao: number;
  partes: ParteAudio[];
};

/** Os áudios que ainda têm som guardado, do mais novo para o mais antigo. */
export function useAudiosDoDia() {
  return useQuery({
    queryKey: ["audios_do_dia"],
    queryFn: async (): Promise<AudioDoDia[]> => {
      const { data, error } = await supabase
        .from("audios_do_dia")
        .select("id, data, arquivo, duracao, partes, posicao, ouvido_em")
        .not("arquivo", "is", null)
        .order("data", { ascending: false });
      if (error) throw error;
      return data.map((a) => ({
        ...a,
        duracao: Number(a.duracao),
        posicao: Number(a.posicao),
        partes: a.partes as unknown as ParteAudio[],
      })) as AudioDoDia[];
    },
  });
}

/** Endereço temporário do som: o balde é privado. */
export async function enderecoDoAudioDoDia(arquivo: string): Promise<string> {
  const { data, error } = await supabase.storage.from("audios-do-dia").createSignedUrl(arquivo, 24 * 3600);
  if (error) throw error;
  return data.signedUrl;
}

/** Guarda onde ele parou (e quando ouviu até o fim). Sem internet, a posição fica só neste aparelho. */
export async function salvarAudioDoDia(id: string, m: { posicao: number; ouvido_em?: string }) {
  await supabase.from("audios_do_dia").update(m).eq("id", id);
}
