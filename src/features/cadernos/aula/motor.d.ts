import type { AulaAnimada } from "@/api/cadernoAudio";

/** Tamanho em que as aulas são desenhadas (a tela só aumenta ou diminui). */
export const L: number;
export const A: number;
export const LETRA: string;
export function usarCanvas(c: CanvasRenderingContext2D): void;
export function carregarIcones(): Promise<void>;
/** Monta as cenas da página; `desenhar` pinta o quadro do segundo t, com ou sem a barra do tempo embaixo. */
export function montarPagina(
  aula: Pick<AulaAnimada, "pagina" | "duracao" | "trechos">,
  palavras: AulaAnimada["tempos"],
  cenas: unknown[]
): { desenhar: (t: number, barra?: boolean) => void };
