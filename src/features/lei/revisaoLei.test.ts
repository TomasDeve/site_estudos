import { describe, expect, it } from "vitest";
import { filaDaRevisao, juntarRevisoes, parouEm, terminou, type Revisao } from "./revisaoLei";

const dia = (d: number, h = 0) => new Date(Date.UTC(2026, 11, d, h)).toISOString();
const blocos = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
const lido = (bloco_id: string, d: number, voltas = 1) => ({ bloco_id, voltas, concluido_em: dia(d), atualizado_em: dia(d) });

/** Um aparelho de mentira: revisa o primeiro da fila até o fim. */
function aparelho(leituras: ReturnType<typeof lido>[]) {
  const m = new Map<string, Revisao>();
  let h = 0;
  const fila = () => filaDaRevisao(blocos, leituras, [...m.values()]).map((x) => x.bloco.id);
  return {
    fila,
    parar: (id: string, posicao: number) => void m.set(id, parouEm(m.get(id), id, posicao, dia(20, ++h))),
    revisar: (n = 1) => {
      const feitos: string[] = [];
      while (n--) {
        const id = fila()[0];
        feitos.push(id);
        m.set(id, terminou(m.get(id), id, dia(20, ++h)));
      }
      return feitos;
    },
    ler: (id: string, d: number) => void leituras.push(lido(id, d)),
    de: (id: string) => m.get(id),
  };
}

describe("fila da revisão", () => {
  it("só entra bloco lido por completo, na ordem em que ele terminou", () => {
    expect(aparelho([lido("c", 1), lido("a", 3), lido("b", 2), lido("d", 4, 0)]).fila()).toEqual(["c", "b", "a"]);
  });

  it("primeira passada: o conteúdo novo vai para o fim do que ainda não foi revisado", () => {
    const x = aparelho([lido("a", 1), lido("b", 2), lido("c", 3)]);
    x.revisar(1);
    x.ler("d", 10);
    expect(x.fila()).toEqual(["b", "c", "d", "a"]);
    expect(x.revisar(4)).toEqual(["b", "c", "d", "a"]);
  });

  it("já revisou tudo: o conteúdo novo vem para o começo da fila", () => {
    const x = aparelho([lido("a", 1), lido("b", 2), lido("c", 3)]);
    x.revisar(3);
    expect(x.fila()).toEqual(["a", "b", "c"]);
    x.ler("d", 21);
    expect(x.fila()).toEqual(["d", "a", "b", "c"]);
    // e no meio da segunda passada também
    x.revisar(2);
    x.ler("e", 22);
    expect(x.fila()).toEqual(["e", "b", "c", "d", "a"]);
  });

  it("o que parou no meio continua em primeiro, mesmo com conteúdo novo", () => {
    const x = aparelho([lido("a", 1), lido("b", 2)]);
    x.revisar(2);
    x.parar("a", 30010);
    x.ler("c", 21);
    expect(x.fila()).toEqual(["a", "c", "b"]);
    expect(x.de("a")).toMatchObject({ posicao: 30010, vezes: 1 });
    x.revisar(1);
    expect(x.de("a")).toMatchObject({ posicao: null, vezes: 2 });
    expect(x.fila()).toEqual(["c", "b", "a"]);
  });

  it("parou dois no meio: o último em que mexeu vem antes", () => {
    const x = aparelho([lido("a", 1), lido("b", 2), lido("c", 3)]);
    x.parar("c", 10000);
    x.parar("b", 20000);
    expect(x.fila()).toEqual(["b", "c", "a"]);
  });

  it("relendo o bloco do zero, ele continua na revisão", () => {
    const relendo = { bloco_id: "a", voltas: 1, concluido_em: null, atualizado_em: dia(5) };
    expect(filaDaRevisao(blocos, [relendo, lido("b", 2)], []).map((x) => x.bloco.id)).toEqual(["b", "a"]);
  });
});

describe("dois aparelhos", () => {
  const r = (bloco_id: string, posicao: number | null, h: number): Revisao => ({ bloco_id, vezes: 0, revisado_em: null, posicao, atualizado_em: dia(20, h) });
  it("vale o mais recente de cada bloco, e só o que este aparelho tem de novo sobe", () => {
    const { todas, faltaSubir } = juntarRevisoes([r("a", 10000, 5), r("b", 20000, 1)], [r("a", 40000, 2), r("b", 50000, 3), r("c", 10000, 1)]);
    expect(Object.fromEntries(todas.map((x) => [x.bloco_id, x.posicao]))).toEqual({ a: 10000, b: 50000, c: 10000 });
    expect(faltaSubir.map((x) => x.bloco_id)).toEqual(["b", "c"]);
  });
});
