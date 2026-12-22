import { describe, expect, it } from "vitest";
import { TEMAS } from "./paragrafos";
import { PROPOSTAS_SEMANA, posicaoDoTema } from "./semanas";

describe("as propostas", () => {
  it("são 20 temas do banco, sem repetir, todos com modelo", () => {
    expect(PROPOSTAS_SEMANA).toHaveLength(20);
    const ids = PROPOSTAS_SEMANA.map((p) => p.temaId);
    expect(new Set(ids).size).toBe(20);
    for (const id of ids) {
      const tema = TEMAS.find((t) => t.id === id);
      expect(tema, id).toBeDefined();
      expect(tema!.modelo.intro.length).toBeGreaterThan(100);
    }
    expect(posicaoDoTema("b05a")).toBe(1);
    expect(posicaoDoTema("e11")).toBe(4);
    expect(posicaoDoTema("e12")).toBe(20); // bets: rebaixado em 17/12 (MP ainda tramita)
    expect(posicaoDoTema("e1")).toBeNull();
  });
});
