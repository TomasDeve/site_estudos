import { describe, expect, it } from "vitest";
import { agruparPor, materiaDaBateria, nomeCurtoSimulado, questoesDosSimulados } from "./todas";

describe("nomeCurtoSimulado", () => {
  it("fica só o curso e o número", () => {
    expect(nomeCurtoSimulado("Simulado Caveira 02 Pós-edital · PC PE Agente · 20/12/2026")).toBe("Caveira 02");
    expect(nomeCurtoSimulado("Simulado EBN 01 (versão nova) · PC PE Agente · 13/12/2026")).toBe("EBN 01");
    expect(nomeCurtoSimulado("Mini Caveira 01 (Leg PE, Const e Adm) · PC PE Agente · 19/12/2026")).toBe(
      "Mini Caveira 01"
    );
  });
  it("sem número no nome, usa a data", () => {
    expect(nomeCurtoSimulado("Simulado PC PE Agente · 15/11/2026")).toBe("PC PE Agente 15/11");
    expect(nomeCurtoSimulado("Simulado")).toBe("Simulado");
  });
});

describe("questoesDosSimulados", () => {
  const baterias = [
    { id: "novo", tipo: "simulado" as const },
    { id: "port", tipo: "bateria" as const },
    { id: "velho", tipo: "simulado" as const },
  ];
  const q = (id: string, bateria_id: string | null, bateria_numero: number | null) => ({
    id,
    bateria_id,
    bateria_numero,
  });

  it("o mais recente primeiro, na ordem da prova, sem as baterias comuns", () => {
    const lista = [q("a", "velho", 1), q("b", "novo", 10), q("c", "port", 1), q("d", "novo", 2), q("e", null, null)];
    expect(questoesDosSimulados(baterias, lista).map((x) => x.id)).toEqual(["d", "b", "a"]);
  });
});

describe("agruparPor", () => {
  it("mantém a ordem de aparição", () => {
    const grupos = agruparPor(["b1", "a1", "b2"], (x) => x[0]);
    expect([...grupos]).toEqual([
      ["b", ["b1", "b2"]],
      ["a", ["a1"]],
    ]);
  });
});

describe("materiaDaBateria", () => {
  const de = (...m: (string | undefined)[]) => materiaDaBateria(m, (x) => x);

  it("é a matéria com mais da metade das questões", () => {
    expect(de("port", "port", "port", "mrpr")).toBe("port");
    expect(de("mrpr", "port", "port")).toBe("port");
  });
  it("sem maioria (ou sem questão), nenhuma", () => {
    expect(de("port", "port", "info", "rlm")).toBeNull();
    expect(de(undefined, undefined)).toBeNull();
    expect(de()).toBeNull();
  });
});
