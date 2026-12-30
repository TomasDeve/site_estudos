import type { ParteAudio } from "@/api/audioDoDia";

/** Segundos → "7:05". */
export const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Qual assunto está tocando no segundo t. */
export function parteNoTempo(partes: ParteAudio[], t: number): number {
  let k = 0;
  while (k + 1 < partes.length && partes[k + 1].ini <= t + 0.05) k++;
  return k;
}

/** De onde continuar: quem parou quase no fim ouve de novo do começo. */
export const retomarEm = (posicao: number, duracao: number) => (posicao > 0 && posicao < duracao - 5 ? posicao : 0);
