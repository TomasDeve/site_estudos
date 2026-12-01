import { describe, expect, it } from "vitest";
import { TEMAS } from "./paragrafos";
import { PROPOSTAS_SEMANA, posicaoDoTema } from "./semanas";

describe("as 15 propostas", () => {
  it("são 15 temas do banco, sem repetir, todos com modelo", () => {
    expect(PROPOSTAS_SEMANA).toHaveLength(15);
    const ids = PROPOSTAS_SEMANA.map((p) => p.temaId);
    expect(new Set(ids).size).toBe(15);
    for (const id of ids) {
      const tema = TEMAS.find((t) => t.id === id);
      expect(tema, id).toBeDefined();
      expect(tema!.modelo.intro.length).toBeGreaterThan(100);
    }
    expect(posicaoDoTema("b05a")).toBe(1);
    expect(posicaoDoTema("e1")).toBeNull();
  });
});
