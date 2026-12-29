import { useEffect, useMemo, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";
import type { Json } from "@/types/db";
import { RiscosCaderno, type LinhaRisco } from "./riscosCaderno";

/** Um por caderno enquanto o site está aberto: ao voltar para o caderno, os riscos já estão lá. */
const abertos = new Map<string, RiscosCaderno>();
const POR_VEZ = 1000;
const TENTAR_DE_NOVO_MS = 15_000;

function riscosDe(cadernoId: string): RiscosCaderno {
  let r = abertos.get(cadernoId);
  if (!r) {
    r = new RiscosCaderno(cadernoId, {
      salvar: async ({ dados, ...linha }) => {
        const { error } = await supabase
          .from("caderno_riscos")
          .upsert({ ...linha, caderno_id: cadernoId, dados: dados as unknown as Json }, { onConflict: "id" });
        if (error) throw error;
      },
      apagar: async (id) => {
        const { error } = await supabase.from("caderno_riscos").delete().eq("id", id);
        if (error) throw error;
      },
    });
    abertos.set(cadernoId, r);
  }
  return r;
}

/** O banco entrega no máximo mil linhas por pedido. */
async function buscar(cadernoId: string): Promise<LinhaRisco[]> {
  const linhas: LinhaRisco[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from("caderno_riscos")
      .select("id, bloco, trecho, dados")
      .eq("caderno_id", cadernoId)
      .order("created_at")
      .order("id")
      .range(linhas.length, linhas.length + POR_VEZ - 1);
    if (error) throw error;
    linhas.push(...(data as unknown as LinhaRisco[]));
    if (data.length < POR_VEZ) return linhas;
  }
}

/** Riscos, textos e observações do caderno: busca ao abrir e ao voltar para a página, e sobe o que ficou na fila. */
export function useRiscosCaderno(cadernoId: string): { riscos: RiscosCaderno; semSubir: boolean } {
  const riscos = useMemo(() => riscosDe(cadernoId), [cadernoId]);
  const semSubir = useSyncExternalStore(riscos.ouvir, () => riscos.falhou);

  useEffect(() => {
    if (!cadernoId) return;
    const atualizar = async () => {
      if (document.visibilityState === "hidden") return;
      void riscos.enviar();
      const inicio = performance.now();
      try {
        riscos.receber(await buscar(cadernoId), inicio);
      } catch {
        /* sem internet: fica o que já está na tela, e busca de novo quando ela voltar */
      }
    };
    void atualizar();
    window.addEventListener("online", atualizar);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      window.removeEventListener("online", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [riscos, cadernoId]);

  useEffect(() => {
    if (!semSubir) return;
    const t = setInterval(() => void riscos.enviar(), TENTAR_DE_NOVO_MS);
    return () => clearInterval(t);
  }, [riscos, semSubir]);

  return { riscos, semSubir };
}
