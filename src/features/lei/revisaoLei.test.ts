import { describe, expect, it } from "vitest";
import { filaDaRevisao, juntarRevisoes, parouEm, terminou, type Revisao } from "./revisaoLei";
import { filtroDaVoz, parteComEstrelas } from "./estrelas";
import { htmlDoBloco } from "./textoLei";

const dia = (d: number, h = 0) => new Date(Date.UTC(2026, 11, d, h)).toISOString();
const blocos = ["a", "b", "c", "d", "e"].map((id) => ({ id, indice: [{ n: "1", r: "" }] }));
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

describe("só os artigos com estrelas", () => {
  const indice = [
    { n: "1", r: "", q: 6, w: 100 },
    { n: "2", r: "", w: 300 },
    { n: "3", r: "", q: 3, w: 100 },
  ];
  const b = [
    { id: "x", lei: "l1", indice },
    { id: "y", lei: "l2", indice: [{ n: "9", r: "", q: 1, w: 50 }] },
  ];
  const l = (bloco_id: string, voltas: number, lidos: string[]) => ({ bloco_id, voltas, lidos, concluido_em: null, atualizado_em: dia(1) });
  const ids = (leituras: ReturnType<typeof l>[], nivel: number) => filaDaRevisao(b, leituras, [], nivel).map((x) => x.bloco.id);

  it("fica só o bloco que tem artigo do nível", () => {
    const tudo = [l("x", 1, ["1", "2", "3"]), l("y", 1, ["9"])];
    expect(ids(tudo, 0)).toEqual(["x", "y"]);
    expect(ids(tudo, 1)).toEqual(["x", "y"]);
    expect(ids(tudo, 3)).toEqual(["x"]);
    expect(ids(tudo, 10)).toEqual([]);
  });

  it("basta ter lido todos os artigos do nível", () => {
    expect(ids([l("x", 0, ["1", "3"])], 0)).toEqual([]);
    expect(ids([l("x", 0, ["1", "3"])], 3)).toEqual(["x"]);
    expect(ids([l("x", 0, ["1"])], 3)).toEqual([]);
    expect(ids([l("x", 0, ["1"])], 5)).toEqual(["x"]);
  });

  it("mede a parte que sobra e diz o que a voz lê", () => {
    expect(parteComEstrelas(indice, 0)).toBe(1);
    expect(parteComEstrelas(indice, 3)).toBeCloseTo(0.4);
    const le = filtroDaVoz(b, () => 3);
    expect([10_000, 10_020.1, 20_000, 30_005].map((t) => le("x", t))).toEqual([true, true, false, true]);
    expect(le("y", 10_000)).toBe(true); // nenhum artigo do nível: lê tudo
  });

  it("o texto leva o capítulo de quem ficou de fora para o primeiro artigo que aparece", () => {
    const html = htmlDoBloco(
      [
        { n: "1", r: "um", it: [["art", "", "a"]], c: [["Título I", "T1"], ["Capítulo I", "C1"]] },
        { n: "2", r: "dois", it: [["art", "", "b"]], c: [["Capítulo II", "C2"]] },
        { n: "3", r: "três", q: 4, it: [["art", "", "c"]] },
        { n: "4", r: "quatro", q: 1, it: [["art", "", "d"]] },
      ],
      [],
      3
    );
    expect(html.match(/<span>(T1|C1|C2)<\/span>/g)).toEqual(["<span>T1</span>", "<span>C2</span>"]);
    expect(html.match(/data-b="\d+"/g)).toEqual(['data-b="30000"']);
  });
});
