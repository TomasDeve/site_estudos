import { describe, expect, it } from "vitest";
import { FATO, FATOS, exemploBalancete } from "./fatos";
import {
  balanco,
  balancete,
  classificar,
  dre,
  efeitos,
  encerramento,
  rotuloClasse,
  saldosInvertidos,
  totais,
  validar,
  type Lancamento,
} from "./motor";

let seq = 0;
const novoId = () => `t${++seq}`;
const doFato = (id: string, mes = 1): Lancamento => ({ id: novoId(), mes, historico: FATO[id].titulo, partidas: FATO[id].partidas, fato: id });
const classe = (id: string) => rotuloClasse(classificar({ partidas: FATO[id].partidas }));

describe("fatos prontos", () => {
  it("todos fecham D = C", () => {
    for (const f of FATOS) expect(validar(f.partidas), f.id).toBeNull();
  });
  it("classificação dos fatos clássicos", () => {
    expect(classe("subscricao")).toBe("Permutativo");
    expect(classe("integralizacao")).toBe("Modificativo aumentativo");
    expect(classe("compra_prazo")).toBe("Permutativo");
    expect(classe("venda_vista")).toBe("Misto aumentativo");
    expect(classe("venda_prejuizo")).toBe("Misto diminutivo");
    expect(classe("recebe_juros")).toBe("Misto aumentativo");
    expect(classe("paga_desconto")).toBe("Misto aumentativo");
    expect(classe("paga_juros")).toBe("Misto diminutivo");
    expect(classe("juros_emprestimo")).toBe("Modificativo diminutivo");
    expect(classe("depreciacao")).toBe("Modificativo diminutivo");
    expect(classe("folha")).toBe("Modificativo diminutivo");
    expect(classe("aluguel_adiantado")).toBe("Permutativo");
    expect(classe("apropria_aluguel")).toBe("Modificativo diminutivo");
    expect(classe("adiantamento_cliente")).toBe("Permutativo");
    expect(classe("baixa_pecld")).toBe("Permutativo");
  });
});

describe("validar", () => {
  it("recusa D ≠ C, valor zero e lado faltando", () => {
    expect(validar([{ conta: "caixa", tipo: "D", valor: 100 }, { conta: "capital", tipo: "C", valor: 90 }])).toMatch(/diferente/);
    expect(validar([{ conta: "caixa", tipo: "D", valor: 0 }, { conta: "capital", tipo: "C", valor: 0 }])).toMatch(/maior que zero/);
    expect(validar([{ conta: "caixa", tipo: "D", valor: 100 }])).toMatch(/crédito/);
    expect(validar([{ conta: "caixa", tipo: "D", valor: 100 }, { conta: "caixa", tipo: "C", valor: 100 }])).toMatch(/mesma conta/);
  });
});

describe("efeitos e equação", () => {
  it("venda com lucro: ativo +800 e PL +800", () => {
    const e = efeitos(doFato("venda_vista"));
    expect(e.ativo).toBe(800);
    expect(e.passivo).toBe(0);
    expect(e.pl).toBe(800);
    expect(e.contas.find((x) => x.conta.id === "estoque")?.delta).toBe(-1200);
  });
  it("depreciação: a redutora aumenta e o ativo diminui", () => {
    const e = efeitos(doFato("depreciacao"));
    expect(e.contas.find((x) => x.conta.id === "dep_acum")?.delta).toBe(20);
    expect(e.ativo).toBe(-20);
  });
  it("A = P + PL depois de todos os fatos", () => {
    const lancs = FATOS.map((f) => doFato(f.id));
    const t = totais(lancs);
    expect(t.ativo).toBeCloseTo(t.passivo + t.pl, 2);
  });
  it("acusa caixa credor", () => {
    expect(saldosInvertidos([doFato("paga_fornecedor")]).map((c) => c.id)).toEqual(["caixa", "fornecedores"]);
  });
});

describe("balancete do desenho (mês 2)", () => {
  const lancs = exemploBalancete(novoId);
  const { linhas, tot } = balancete(lancs, 2);
  it("saldos e efeito líquido", () => {
    const caixa = linhas.find((l) => l.conta.id === "caixa")!;
    expect([caixa.ini, caixa.d, caixa.c, caixa.ef, caixa.fim]).toEqual([1000, 600, 800, -200, 800]);
    const forn = linhas.find((l) => l.conta.id === "fornecedores")!;
    expect([forn.ini, forn.ef, forn.fim]).toEqual([-600, 400, -200]);
  });
  it("cada par de colunas fecha", () => {
    expect(tot).toEqual({ iniD: 1500, iniC: 1500, d: 2100, c: 2100, efD: 800, efC: 800, fimD: 1700, fimC: 1700 });
  });
});

describe("DRE e encerramento", () => {
  const base = [doFato("integralizacao"), doFato("venda_vista"), doFato("icms_venda"), doFato("aluguel_mes"), doFato("recebe_juros")];
  it("monta a DRE em escada", () => {
    const d = dre(base);
    const v = (r: string) => d.linhas.find((l) => l.rotulo.startsWith(r))?.valor;
    expect(v("Receita bruta")).toBe(2000);
    expect(v("= Receita líquida")).toBe(1640);
    expect(v("= Lucro bruto")).toBe(440);
    expect(d.resultado).toBe(140);
    expect(d.encerrado).toBe(false);
  });
  it("encerra na ARE e leva o lucro ao PL", () => {
    const enc = encerramento(base, 1, novoId);
    expect(enc).toHaveLength(3);
    const todos = [...base, ...enc];
    const b = balanco(todos);
    expect(b.resultado).toBe(0);
    expect(b.grupos.find((g) => g.grupo === "PL")?.contas.find((c) => c.conta.id === "lucros_acum")?.valor).toBe(140);
    expect(b.ativo).toBeCloseTo(b.passivo + b.pl, 2);
    const d = dre(todos);
    expect(d.encerrado).toBe(true);
    expect(d.resultado).toBe(140);
    expect(enc.every((l) => classificar(l).tipo === "encerramento")).toBe(true);
  });
  it("prejuízo vai a débito de lucros acumulados", () => {
    const enc = encerramento([doFato("aluguel_mes")], 1, novoId);
    expect(enc.at(-1)?.partidas).toEqual([
      { conta: "lucros_acum", tipo: "D", valor: 400 },
      { conta: "are", tipo: "C", valor: 400 },
    ]);
  });
});
