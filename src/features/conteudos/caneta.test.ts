import { describe, expect, it } from "vitest";
import { caminho, centro, distancia, ehTraco, gravarTracos, impressaoDigital, lerTracos, pontosDaForma, type Traco } from "./caneta";

function guardaFalsa(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
  };
}
const traco = (id: string): Traco => ({ id, cor: "vermelho", em: 3, fonte: 14, p: [0, 0, 10, 0] });

describe("caneta", () => {
  it("guarda por bloco, lê de volta e apaga o item quando não sobra risco", () => {
    const g = guardaFalsa();
    g.setItem("outra-coisa", "[1]");
    gravarTracos("q:1:enunciado", [traco("a"), traco("b")], g);
    expect([...lerTracos(g)]).toEqual([["q:1:enunciado", [traco("a"), traco("b")]]]);
    gravarTracos("q:1:enunciado", [], g);
    expect(lerTracos(g).size).toBe(0);
    expect(g.getItem("outra-coisa")).toBe("[1]");
  });

  it("ignora item estragado sem derrubar os outros", () => {
    const g = guardaFalsa();
    g.setItem("caneta:x", "{");
    g.setItem("caneta:y", JSON.stringify([{ id: "ruim" }, traco("bom")]));
    expect(lerTracos(g).get("y")).toEqual([traco("bom")]);
    expect(lerTracos(g).has("x")).toBe(false);
  });

  it("mede a distância até o meio do risco, não só até as pontas", () => {
    expect(distancia([0, 0, 100, 0], 50, 6)).toBe(6);
    expect(distancia([0, 0, 100, 0], 103, 4)).toBe(5);
    expect(distancia([5, 5, 5, 5], 5, 8)).toBe(3);
  });

  it("o desenho começa no primeiro ponto e acaba no último", () => {
    expect(caminho([0, 0, 10, 0])).toBe("M0 0L10 0");
    const d = caminho([1, 2, 5, 5, 9, 2]);
    expect(d.startsWith("M1 2")).toBe(true);
    expect(d.endsWith("L9 2")).toBe(true);
    expect(caminho([1, 2])).toBe("");
  });

  it("acha o meio e dá o mesmo nome ao mesmo texto", () => {
    expect(centro([0, 0, 10, 20, 4, 2])).toEqual([5, 10]);
    expect(impressaoDigital("abc")).toBe(impressaoDigital("abc"));
    expect(impressaoDigital("abc")).not.toBe(impressaoDigital("acb"));
  });

  it("o círculo cabe no que foi arrastado, fecha e nunca fica achatado", () => {
    const p = pontosDaForma("circulo", 100, 50, 20, 110);
    const xs = p.filter((_, i) => i % 2 === 0);
    const ys = p.filter((_, i) => i % 2 === 1);
    expect([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)].map(Math.round)).toEqual([20, 100, 50, 110]);
    expect(p.slice(-2)).toEqual(p.slice(0, 2));
    const reto = pontosDaForma("circulo", 0, 50, 80, 50).filter((_, i) => i % 2 === 1);
    expect(Math.max(...reto) - Math.min(...reto)).toBeCloseTo(26);
  });

  it("a seta sai de onde tocou e a ponta fica onde soltou, com as abas para trás", () => {
    const p = pontosDaForma("seta", 0, 0, 100, 0);
    expect(p.slice(0, 4)).toEqual([0, 0, 100, 0]);
    expect(Math.max(...p.filter((_, i) => i % 2 === 0))).toBe(100);
    const [cima, baixo] = [p.slice(6, 8), p.slice(-2)];
    expect(cima[0]).toBeCloseTo(baixo[0]);
    expect(cima[1]).toBeCloseTo(-baixo[1]);
    // a linha vai reta até a ponta, sem arredondar a quina
    expect(caminho(p).startsWith("M0 0Q100 0 100 0")).toBe(true);
  });

  it("a linha quase deitada ou quase em pé endireita; inclinada fica como está", () => {
    expect(pontosDaForma("reta", 10, 20, 210, 27)).toEqual([10, 20, 210, 20]);
    expect(pontosDaForma("reta", 10, 20, 14, 120)).toEqual([10, 20, 10, 120]);
    expect(pontosDaForma("reta", 0, 0, 100, 60)).toEqual([0, 0, 100, 60]);
  });

  it("voltar ao começo desiste da forma, e toda forma vale como risco guardado", () => {
    for (const f of ["circulo", "seta", "reta"] as const) {
      expect(pontosDaForma(f, 5, 5, 8, 7)).toEqual([]);
      const p = pontosDaForma(f, 0, 0, 40, 30);
      expect(p.every(Number.isFinite) && p.length % 2 === 0).toBe(true);
      expect(ehTraco({ ...traco("a"), p })).toBe(true);
    }
  });
});
