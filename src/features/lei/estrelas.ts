import { useSyncExternalStore } from "react";
import { chaveArtigo, type IndiceArtigo } from "./textoLei";

/**
 * Só os artigos mais cobrados: ★ N = N questões reais do banco cobram o artigo. O nível escolhido vale
 * para o texto e para a voz. Na leitura, cada lei guarda o seu (fica para os outros blocos dela e para a
 * próxima vez); a revisão tem um só, para a fila toda. Fica neste aparelho.
 */

/** Níveis que dá para escolher; 0 = todos os artigos. */
export const NIVEIS = [1, 3, 5, 10];

const CHAVE = "lei.estrelas";

interface Escolha {
  revisao: number;
  leis: Record<string, number>;
}

function ler(): Escolha {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Partial<Escolha> | null;
    const vale = (n: unknown) => (NIVEIS.includes(n as number) ? (n as number) : 0);
    return {
      revisao: vale(e?.revisao),
      leis: Object.fromEntries(Object.entries(e?.leis ?? {}).filter(([, n]) => vale(n))),
    };
  } catch {
    return { revisao: 0, leis: {} };
  }
}

let escolha = ler();
const ouvintes = new Set<() => void>();
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};

export const useEstrelas = () => useSyncExternalStore(assinar, () => escolha);

/** Troca o nível de uma lei, ou o da revisão. */
export function escolherEstrelas(onde: { lei: string } | "revisao", nivel: number) {
  if (onde === "revisao") escolha = { ...escolha, revisao: nivel };
  else {
    const { [onde.lei]: _, ...outras } = escolha.leis;
    escolha = { ...escolha, leis: nivel ? { ...outras, [onde.lei]: nivel } : outras };
  }
  ouvintes.forEach((f) => f());
  try {
    localStorage.setItem(CHAVE, JSON.stringify(escolha));
  } catch {
    /* sem localStorage */
  }
}

/** Os artigos do bloco que têm o nível pedido. */
export const comEstrelas = (indice: IndiceArtigo[], nivel: number) => (nivel ? indice.filter((a) => (a.q ?? 0) >= nivel) : indice);

/** Todos os artigos do nível já foram lidos (e existe algum). */
export function estrelasLidas(indice: IndiceArtigo[], nivel: number, lidos: string[] | undefined): boolean {
  const s = new Set(lidos);
  const seus = comEstrelas(indice, nivel);
  return seus.length > 0 && seus.every((a) => s.has(chaveArtigo(a)));
}

/** Quanto do bloco (de 0 a 1, em palavras) fica com o nível escolhido. */
export function parteComEstrelas(indice: IndiceArtigo[], nivel: number): number {
  const palavras = (l: IndiceArtigo[]) => l.reduce((s, a) => s + (a.w ?? 0), 0);
  const todas = palavras(indice);
  return todas ? palavras(comEstrelas(indice, nivel)) / todas : 1;
}

/** O que a voz lê: diz se o trecho (data-b) de um bloco é de um artigo do nível daquele bloco. */
export function filtroDaVoz(
  blocos: { id: string; lei: string; indice: IndiceArtigo[] }[],
  nivel: (b: { id: string; lei: string }) => number
): (blocoId: string, b: number) => boolean {
  const porId = new Map(blocos.map((b) => [b.id, b]));
  return (id, b) => {
    const bloco = porId.get(id);
    const n = bloco ? nivel(bloco) : 0;
    // sem nenhum artigo do nível, lê o bloco inteiro: a voz nunca fica muda
    if (!bloco || !n || !comEstrelas(bloco.indice, n).length) return true;
    return (bloco.indice[Math.floor(b / 10_000) - 1]?.q ?? 0) >= n;
  };
}
