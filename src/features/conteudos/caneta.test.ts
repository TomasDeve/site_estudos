import { describe, expect, it } from "vitest";
import { caminho, centro, distancia, gravarTracos, impressaoDigital, lerTracos, type Traco } from "./caneta";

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
});
