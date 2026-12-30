import { comEstrelas, estrelasLidas } from "./estrelas";
import type { IndiceArtigo } from "./textoLei";

/**
 * Revisão da lei em áudio: a fila só tem os blocos já lidos por completo e não acaba nunca. Com um nível de
 * estrelas, ficam os que têm artigo desse nível, e basta ter lido todos eles.
 * Ordem: o que parou no meio; os que ainda não foram revisados, na ordem em que ele terminou de ler; e
 * os já revisados, do que faz mais tempo para o mais recente. Por isso o bloco novo vai para o fim dos
 * que faltam na primeira passada, e para o começo quando já está tudo revisado.
 */

export interface Revisao {
  bloco_id: string;
  /** quantas vezes a revisão chegou ao fim, e quando foi a última */
  vezes: number;
  revisado_em: string | null;
  /** trecho (data-b) em que a voz parou; null = não está no meio */
  posicao: number | null;
  atualizado_em: string;
}

interface LeituraDoBloco {
  bloco_id: string;
  voltas: number;
  lidos?: string[];
  concluido_em: string | null;
  atualizado_em: string;
}

const hora = (s: string | null | undefined) => (s ? Date.parse(s) || 0 : 0);

export function filaDaRevisao<B extends { id: string; indice: IndiceArtigo[] }>(
  blocos: B[],
  leituras: LeituraDoBloco[] | undefined,
  revisoes: Revisao[] | undefined,
  estrelas = 0
): { bloco: B; revisao: Revisao | undefined }[] {
  const lido = new Map((leituras ?? []).map((l) => [l.bloco_id, l]));
  const entra = (b: B) => {
    const l = lido.get(b.id);
    if (!l || (estrelas && !comEstrelas(b.indice, estrelas).length)) return false;
    return l.voltas > 0 || (estrelas > 0 && estrelasLidas(b.indice, estrelas, l.lidos));
  };
  const porBloco = new Map((revisoes ?? []).map((r) => [r.bloco_id, r]));
  return blocos
    .filter(entra)
    .map((bloco, ordem) => {
      const revisao = porBloco.get(bloco.id);
      const l = lido.get(bloco.id)!;
      const [grupo, quando] =
        revisao && revisao.posicao !== null
          ? [0, -hora(revisao.atualizado_em)]
          : !revisao?.vezes
            ? [1, hora(l.concluido_em ?? l.atualizado_em)]
            : [2, hora(revisao.revisado_em)];
      return { bloco, revisao, grupo, quando, ordem };
    })
    .sort((a, z) => a.grupo - z.grupo || a.quando - z.quando || a.ordem - z.ordem)
    .map(({ bloco, revisao }) => ({ bloco, revisao }));
}

/** Junta o que está no banco com o que ficou neste aparelho: de cada bloco vale o mais recente. */
export function juntarRevisoes(banco: Revisao[], aqui: Revisao[]): { todas: Revisao[]; faltaSubir: Revisao[] } {
  const m = new Map(banco.map((r) => [r.bloco_id, r]));
  const faltaSubir = aqui.filter((r) => hora(r.atualizado_em) > hora(m.get(r.bloco_id)?.atualizado_em));
  for (const r of faltaSubir) m.set(r.bloco_id, r);
  return { todas: [...m.values()], faltaSubir };
}

const nova = (bloco_id: string): Revisao => ({ bloco_id, vezes: 0, revisado_em: null, posicao: null, atualizado_em: "" });

export const parouEm = (r: Revisao | undefined, bloco_id: string, posicao: number, agora: string): Revisao => ({
  ...(r ?? nova(bloco_id)),
  posicao,
  atualizado_em: agora,
});

export const terminou = (r: Revisao | undefined, bloco_id: string, agora: string): Revisao => ({
  bloco_id,
  vezes: (r?.vezes ?? 0) + 1,
  revisado_em: agora,
  posicao: null,
  atualizado_em: agora,
});
