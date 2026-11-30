import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  apagarRascunhoRedacao,
  salvarRascunhoRedacao,
  useRascunhosRedacao,
  type RascunhoRedacao,
} from "@/api/redacaoRascunhos";

/**
 * Rascunho da redação digitada, um por tema. Cada tecla grava no aparelho na hora
 * (recarregar não perde nada, mesmo sem internet) e, 1,5 s depois da última, no banco
 * (sair, fechar ou abrir no outro aparelho continua de onde parou). Ao abrir, vale o mais
 * novo dos dois. Texto vazio no aparelho marca "sem rascunho" (a correção já foi feita).
 */

const chaveLocal = (temaId: string) => `redacao:digitada:${temaId}`;

export function lerRascunhoLocal(temaId: string): RascunhoRedacao | null {
  try {
    const r = JSON.parse(localStorage.getItem(chaveLocal(temaId)) ?? "null") as RascunhoRedacao | null;
    return r && typeof r.texto === "string" && typeof r.atualizadoEm === "number" ? r : null;
  } catch {
    return null;
  }
}

function gravarRascunhoLocal(r: RascunhoRedacao) {
  try {
    localStorage.setItem(chaveLocal(r.temaId), JSON.stringify(r));
  } catch {
    /* sem armazenamento: fica só o do banco */
  }
}

/** "salvando" = ainda não chegou ao banco; "so-aparelho" = o banco falhou (guardado só aqui). */
export type Salvamento = "salvando" | "salvo" | "so-aparelho" | null;

export function useRascunhoRedacao() {
  const qc = useQueryClient();
  const banco = useRascunhosRedacao();
  const [salvamento, setSalvamento] = useState<Salvamento>(null);
  const pendente = useRef<RascunhoRedacao | null>(null);
  const timer = useRef<number | undefined>(undefined);
  // um envio por vez, na ordem: um salvamento lento não passa por cima de um mais novo
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  // quando cada tema foi corrigido: um envio que falhou antes disso não volta a ser tentado
  const descartadoEm = useRef(new Map<string, number>());

  /** O rascunho mais novo do tema (do aparelho ou do banco); null ou texto vazio = nenhum. */
  const doTema = useCallback(
    (temaId: string): RascunhoRedacao | null => {
      const local = lerRascunhoLocal(temaId);
      const remoto = banco.data?.find((r) => r.temaId === temaId) ?? null;
      if (!local || !remoto) return local ?? remoto;
      return remoto.atualizadoEm > local.atualizadoEm ? remoto : local;
    },
    [banco.data]
  );

  const enviar = useCallback(() => {
    window.clearTimeout(timer.current);
    const r = pendente.current;
    pendente.current = null;
    if (!r) return;
    fila.current = fila.current
      .then(() => (r.texto.trim() ? salvarRascunhoRedacao(qc, r) : apagarRascunhoRedacao(qc, r.temaId)))
      .then(() => {
        if (!pendente.current) setSalvamento("salvo");
      })
      .catch(() => {
        // fica para a próxima tentativa (voltar a internet, sair da tela, trocar de app)
        if (!pendente.current && (descartadoEm.current.get(r.temaId) ?? 0) < r.atualizadoEm) pendente.current = r;
        setSalvamento("so-aparelho");
      });
  }, [qc]);

  /** Guarda no aparelho já e no banco 1,5 s depois da última mudança. */
  const guardar = useCallback(
    (r: RascunhoRedacao) => {
      gravarRascunhoLocal(r);
      pendente.current = r;
      setSalvamento("salvando");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(enviar, 1500);
    },
    [enviar]
  );

  /** A redação foi corrigida e está no histórico: o rascunho do tema sai. */
  const descartar = useCallback(
    (temaId: string) => {
      if (pendente.current?.temaId === temaId) {
        window.clearTimeout(timer.current);
        pendente.current = null;
      }
      descartadoEm.current.set(temaId, Date.now());
      gravarRascunhoLocal({ temaId, texto: "", partes: null, segundos: 0, atualizadoEm: Date.now() });
      setSalvamento(null);
      fila.current = fila.current.then(() => apagarRascunhoRedacao(qc, temaId)).catch(() => {});
    },
    [qc]
  );

  // Trocar de app no celular, fechar a aba ou sair da página manda o que faltava.
  useEffect(() => {
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") enviar();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    window.addEventListener("online", enviar);
    return () => {
      document.removeEventListener("visibilitychange", aoEsconder);
      window.removeEventListener("online", enviar);
      enviar();
    };
  }, [enviar]);

  return {
    doTema,
    guardar,
    enviar,
    descartar,
    salvamento,
    setSalvamento,
    /** O banco já respondeu (ou falhou): dá para comparar com o do aparelho. */
    pronto: !banco.isLoading,
  };
}
