import { describe, expect, it } from "vitest";
import type { Traco } from "@/features/conteudos/caneta";
import { RiscosCaderno, type LinhaRisco } from "./riscosCaderno";

function aparelhoFalso(): Storage {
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

/** Um banco de mentira, que pode ficar sem internet. */
function banco() {
  const linhas = new Map<string, LinhaRisco>();
  const b = {
    linhas,
    fora: false,
    salvar: async (l: LinhaRisco) => {
      if (b.fora) throw new Error("sem rede");
      linhas.set(l.id, l);
    },
    apagar: async (id: string) => {
      if (b.fora) throw new Error("sem rede");
      linhas.delete(id);
    },
  };
  return b;
}

const risco = (id: string): Traco => ({ id, cor: "vermelho", em: 3, fonte: 14, p: [0, 0, 10, 0] });
const texto = (id: string, t: string): Traco => ({ id, cor: "azul", em: 0, fonte: 14, p: [4, 5], tipo: "obs", texto: t });

describe("RiscosCaderno", () => {
  it("sobe o que mudou e volta igual em outro aparelho", async () => {
    const b = banco();
    const a = new RiscosCaderno("c", b, aparelhoFalso());
    a.trechoDe = () => "  Conta   sintética ";
    a.gravar("b:7", [risco("1"), texto("2", "cai muito")]);
    await a.enviar();
    expect(b.linhas.get("1")).toMatchObject({ bloco: 7, trecho: "Conta sintética" });
    const outro = new RiscosCaderno("c", b, aparelhoFalso());
    outro.receber([...b.linhas.values()], 0);
    expect(outro.tracos.get("b:7")).toEqual([risco("1"), texto("2", "cai muito")]);
  });

  it("mudar de bloco, e desfazer, não apaga o texto", async () => {
    const b = banco();
    const a = new RiscosCaderno("c", b, aparelhoFalso());
    a.gravar("b:1", [texto("x", "oi")]);
    await a.enviar();
    a.gravar("b:1", []);
    a.gravar("b:2", [texto("x", "oi")]);
    await a.enviar();
    expect(b.linhas.get("x")?.bloco).toBe(2);
    // o desfazer põe de volta no antigo antes de tirar do novo
    a.gravar("b:1", [texto("x", "oi")]);
    a.gravar("b:2", []);
    await a.enviar();
    expect(b.linhas.get("x")?.bloco).toBe(1);
  });

  it("sem internet fica na fila deste aparelho e sobe depois, mesmo fechando o site", async () => {
    const b = banco();
    const aparelho = aparelhoFalso();
    b.linhas.set("velho", { id: "velho", bloco: 3, trecho: "", dados: risco("velho") });
    const a = new RiscosCaderno("c", b, aparelho);
    a.receber([...b.linhas.values()], 0);
    b.fora = true;
    a.gravar("b:3", [texto("novo", "guarda isto")]);
    await a.enviar();
    expect(a.falhou).toBe(true);

    const reaberto = new RiscosCaderno("c", b, aparelho);
    expect(reaberto.tracos.get("b:3")).toEqual([texto("novo", "guarda isto")]);
    reaberto.receber([...b.linhas.values()], 0); // o banco ainda tem o velho, que já foi apagado aqui
    expect(reaberto.tracos.get("b:3")).toEqual([texto("novo", "guarda isto")]);
    b.fora = false;
    await reaberto.enviar();
    expect(reaberto.falhou).toBe(false);
    expect([...b.linhas.keys()]).toEqual(["novo"]);
    expect(aparelho.length).toBe(0);
  });

  it("uma busca que começou antes de subir não traz de volta o estado antigo", async () => {
    const b = banco();
    let agora = 10;
    const a = new RiscosCaderno("c", b, aparelhoFalso(), () => agora);
    a.gravar("b:1", [risco("1")]);
    agora = 20;
    await a.enviar();
    a.receber([], 15); // saiu do banco antes de o risco chegar lá
    expect(a.tracos.get("b:1")).toEqual([risco("1")]);
    a.receber([], 30); // esta já é de depois: foi apagado em outro aparelho
    expect(a.tracos.has("b:1")).toBe(false);
  });

  it("ignora linha estragada", () => {
    const a = new RiscosCaderno("c", banco(), aparelhoFalso());
    a.receber([{ id: "ruim", bloco: 1, trecho: "", dados: {} as LinhaRisco["dados"] }, { id: "1", bloco: 1, trecho: "", dados: risco("1") }], 0);
    expect(a.tracos.get("b:1")).toEqual([risco("1")]);
  });
});
