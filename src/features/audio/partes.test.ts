import { describe, expect, it } from "vitest";
import { parteNoTempo, relogio, retomarEm } from "./partes";

const PARTES = [
  { ini: 0, titulo: "Abertura" },
  { ini: 25.3, titulo: "Administrativo" },
  { ini: 154, titulo: "Lógica" },
];

describe("áudio do dia", () => {
  it("escreve o tempo em minutos e segundos", () => {
    expect(relogio(0)).toBe("0:00");
    expect(relogio(65.9)).toBe("1:05");
    expect(relogio(902)).toBe("15:02");
  });

  it("acha o assunto que está tocando", () => {
    expect(parteNoTempo(PARTES, 0)).toBe(0);
    expect(parteNoTempo(PARTES, 25)).toBe(0);
    expect(parteNoTempo(PARTES, 25.27)).toBe(1); // o pulo pode cair um fio antes do começo
    expect(parteNoTempo(PARTES, 9999)).toBe(2);
  });

  it("continua de onde parou, e do começo se já tinha acabado", () => {
    expect(retomarEm(0, 900)).toBe(0);
    expect(retomarEm(300.5, 900)).toBe(300.5);
    expect(retomarEm(897, 900)).toBe(0);
  });
});
