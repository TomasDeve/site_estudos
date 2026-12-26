import { describe, expect, it, vi } from "vitest";
import { carregarTela, type Pagina } from "./carregarTela";

const falha = () => Promise.reject(new TypeError("Failed to fetch dynamically imported module"));

function pagina(respostas: boolean[], ultima = 0) {
  const p = {
    noAr: vi.fn(async () => respostas.shift() ?? false),
    recarregar: vi.fn(),
    ultima: () => ultima,
    anotar: vi.fn((t: number) => void (ultima = t)),
    esperar: vi.fn(async () => {}),
  };
  return p satisfies Pagina;
}
const situacao = (x: Promise<unknown>) =>
  Promise.race([x.then(() => "abriu", () => "erro"), new Promise((ok) => setTimeout(() => ok("esperando"), 20))]);

describe("carregarTela", () => {
  it("achou o arquivo: abre sem recarregar nem perguntar nada", async () => {
    const p = pagina([]);
    expect(await carregarTela(async () => 7, p)).toBe(7);
    expect(p.noAr).not.toHaveBeenCalled();
    expect(p.recarregar).not.toHaveBeenCalled();
  });

  it("site atualizado com a aba aberta: recarrega e não mostra erro", async () => {
    const p = pagina([true]);
    expect(await situacao(carregarTela(falha, p))).toBe("esperando");
    expect(p.recarregar).toHaveBeenCalledTimes(1);
  });

  it("falhou de novo logo depois de recarregar: para e mostra o aviso", async () => {
    const p = pagina([true, true]);
    await situacao(carregarTela(falha, p));
    expect(await situacao(carregarTela(falha, p))).toBe("erro");
    expect(p.recarregar).toHaveBeenCalledTimes(1);
  });

  it("no meio da publicação, espera o site voltar", async () => {
    const p = pagina([false, true]);
    expect(await situacao(carregarTela(falha, p))).toBe("esperando");
    expect(p.recarregar).toHaveBeenCalledTimes(1);
  });

  it("sem internet: não recarrega", async () => {
    const p = pagina([]);
    expect(await situacao(carregarTela(falha, p))).toBe("erro");
    expect(p.noAr).toHaveBeenCalledTimes(3);
    expect(p.recarregar).not.toHaveBeenCalled();
  });
});
