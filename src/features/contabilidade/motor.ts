// Motor do laboratório contábil: partidas dobradas, classificação dos fatos,
// balancete (2/4/6/8 colunas), balanço, DRE e encerramento na ARE. Tudo puro.
import { CONTA, CONTAS, ORDEM, ladoDe, type Conta, type Grupo, type Lado } from "./contas";

export type Tipo = "D" | "C";
export interface Partida {
  conta: string;
  tipo: Tipo;
  valor: number;
}
export interface Lancamento {
  id: string;
  /** Mês do lançamento (1, 2, 3…): o balancete mostra um mês por vez. */
  mes: number;
  historico: string;
  partidas: Partida[];
  /** Id do fato pronto que gerou o lançamento, se veio de um. */
  fato?: string;
  /** Saldos de abertura ou encerramento do resultado: não são fatos contábeis novos. */
  especial?: "abertura" | "encerramento";
}

export const r2 = (v: number) => Math.round(v * 100) / 100;
export const igual = (a: number, b: number) => Math.abs(a - b) < 0.005;
export const soma = (xs: number[]) => r2(xs.reduce((s, x) => s + x, 0));

/** Quanto D e C somam no total do lado da conta: ativo = D − C; passivo, PL e resultado = C − D. */
export function noLado(conta: Conta, d: number, c: number) {
  return r2(ladoDe(conta.grupo) === "ativo" ? d - c : c - d);
}

/** Variação no saldo "natural" da conta: + = aumentou, − = diminuiu. */
export function naNatureza(conta: Conta, d: number, c: number) {
  return r2(conta.natureza === "D" ? d - c : c - d);
}

export interface Mov {
  d: number;
  c: number;
}

/** Soma os débitos e créditos de cada conta. Saldo = D − C (+ devedor, − credor). */
export function movimentos(lancs: Lancamento[], filtro: (l: Lancamento) => boolean = () => true) {
  const m = new Map<string, Mov>();
  for (const l of lancs) {
    if (!filtro(l)) continue;
    for (const p of l.partidas) {
      const x = m.get(p.conta) ?? { d: 0, c: 0 };
      if (p.tipo === "D") x.d = r2(x.d + p.valor);
      else x.c = r2(x.c + p.valor);
      m.set(p.conta, x);
    }
  }
  return m;
}

export const saldoDe = (m: Mov | undefined) => (m ? r2(m.d - m.c) : 0);

/** Erro que impede o lançamento, ou null se está tudo certo. */
export function validar(partidas: Partida[]): string | null {
  if (!partidas.some((p) => p.tipo === "D")) return "Falta uma conta a débito.";
  if (!partidas.some((p) => p.tipo === "C")) return "Falta uma conta a crédito.";
  for (const p of partidas) {
    if (!CONTA[p.conta]) return "Escolha a conta de todas as linhas.";
    if (!Number.isFinite(p.valor) || p.valor <= 0) return "Todo valor tem de ser maior que zero.";
  }
  const deb = new Set(partidas.filter((p) => p.tipo === "D").map((p) => p.conta));
  if (partidas.some((p) => p.tipo === "C" && deb.has(p.conta)))
    return "A mesma conta não pode ir a débito e a crédito no mesmo lançamento.";
  const d = soma(partidas.filter((p) => p.tipo === "D").map((p) => p.valor));
  const c = soma(partidas.filter((p) => p.tipo === "C").map((p) => p.valor));
  if (!igual(d, c)) return `Débito (${fmt(d)}) diferente do crédito (${fmt(c)}): partidas dobradas exigem D = C.`;
  return null;
}

// ---------- classificação do fato ----------

export type TipoFato = "permutativo" | "modificativo" | "misto" | "abertura" | "encerramento";
export interface Classe {
  tipo: TipoFato;
  sentido?: "aumentativo" | "diminutivo";
  /** Quanto o PL (contando o resultado) mudou. */
  deltaPL: number;
}

export function classificar(l: Pick<Lancamento, "partidas" | "especial">): Classe {
  const deltaPL = soma(
    l.partidas.map((p) => {
      const lado = ladoDe(CONTA[p.conta].grupo);
      if (lado !== "pl" && lado !== "resultado") return 0;
      return p.tipo === "C" ? p.valor : -p.valor;
    })
  );
  if (l.especial) return { tipo: l.especial, deltaPL };
  if (igual(deltaPL, 0)) return { tipo: "permutativo", deltaPL: 0 };
  const total = soma(l.partidas.filter((p) => p.tipo === "D").map((p) => p.valor));
  const sentido = deltaPL > 0 ? "aumentativo" : "diminutivo";
  // modificativo: o valor inteiro do lançamento passa pelo PL; misto: parte é só troca
  return { tipo: igual(Math.abs(deltaPL), total) ? "modificativo" : "misto", sentido, deltaPL };
}

export function rotuloClasse(c: Pick<Classe, "tipo" | "sentido">) {
  const t = { permutativo: "Permutativo", modificativo: "Modificativo", misto: "Misto", abertura: "Abertura", encerramento: "Encerramento" }[c.tipo];
  return c.sentido ? `${t} ${c.sentido}` : t;
}

export function explicarClasse(c: Classe) {
  const v = fmt(Math.abs(c.deltaPL));
  switch (c.tipo) {
    case "permutativo":
      return "Só troca entre contas do patrimônio: o PL não muda.";
    case "modificativo":
      return c.sentido === "aumentativo"
        ? `O valor inteiro mexe no PL: o PL aumenta ${v}.`
        : `O valor inteiro mexe no PL: o PL diminui ${v}.`;
    case "misto":
      return c.sentido === "aumentativo"
        ? `Parte é troca entre contas e, junto, o PL aumenta ${v}.`
        : `Parte é troca entre contas e, junto, o PL diminui ${v}.`;
    case "abertura":
      return "Saldos que vieram do período anterior: não é fato novo.";
    case "encerramento":
      return "Zera receitas e despesas na ARE e leva o resultado ao PL: não é fato novo.";
  }
}

// ---------- efeito de um lançamento ----------

export interface EfeitoConta {
  conta: Conta;
  /** Variação no saldo natural da conta (+ aumentou, − diminuiu). */
  delta: number;
  /** Efeito no total do lado (ativo, passivo, PL/resultado). */
  noLado: number;
}

export function efeitos(l: Lancamento) {
  const m = movimentos([l]);
  const contas: EfeitoConta[] = [...m.entries()]
    .map(([id, x]) => ({ conta: CONTA[id], delta: naNatureza(CONTA[id], x.d, x.c), noLado: noLado(CONTA[id], x.d, x.c) }))
    .sort((a, b) => ORDEM[a.conta.id] - ORDEM[b.conta.id]);
  const somaLado = (...lados: Lado[]) =>
    soma(contas.filter((e) => lados.includes(ladoDe(e.conta.grupo))).map((e) => e.noLado));
  return { contas, ativo: somaLado("ativo"), passivo: somaLado("passivo"), pl: somaLado("pl", "resultado") };
}

// ---------- totais e equação patrimonial ----------

export function totais(lancs: Lancamento[]) {
  const m = movimentos(lancs);
  let ativo = 0, passivo = 0, plContas = 0, resultado = 0;
  for (const [id, x] of m) {
    const conta = CONTA[id];
    const v = noLado(conta, x.d, x.c);
    const lado = ladoDe(conta.grupo);
    if (lado === "ativo") ativo += v;
    else if (lado === "passivo") passivo += v;
    else if (lado === "pl") plContas += v;
    else resultado += v;
  }
  return { ativo: r2(ativo), passivo: r2(passivo), plContas: r2(plContas), resultado: r2(resultado), pl: r2(plContas + resultado) };
}

/** Contas com saldo do lado errado (Caixa credor, Fornecedores devedor…): sinal de erro. */
export function saldosInvertidos(lancs: Lancamento[]) {
  const m = movimentos(lancs);
  return [...m.entries()]
    .map(([id, x]) => ({ conta: CONTA[id], s: saldoDe(x) }))
    .filter(({ conta, s }) => {
      if (conta.id === "lucros_acum" || ladoDe(conta.grupo) === "resultado") return false;
      return conta.natureza === "D" ? s < -0.004 : s > 0.004;
    })
    .map(({ conta }) => conta)
    .sort((a, b) => ORDEM[a.id] - ORDEM[b.id]);
}

// ---------- balancete ----------

export interface LinhaBalancete {
  conta: Conta;
  /** Saldos com sinal: + devedor, − credor. */
  ini: number;
  d: number;
  c: number;
  /** Efeito líquido do mês (D − C). */
  ef: number;
  fim: number;
}

export function balancete(lancs: Lancamento[], mes: number) {
  const antes = movimentos(lancs, (l) => l.mes < mes);
  const noMes = movimentos(lancs, (l) => l.mes === mes);
  const ids = new Set([...antes.keys(), ...noMes.keys()]);
  const linhas: LinhaBalancete[] = [...ids]
    .map((id) => {
      const ini = saldoDe(antes.get(id));
      const x = noMes.get(id) ?? { d: 0, c: 0 };
      const ef = r2(x.d - x.c);
      return { conta: CONTA[id], ini, d: x.d, c: x.c, ef, fim: r2(ini + ef) };
    })
    .filter((l) => !igual(l.ini, 0) || l.d > 0 || l.c > 0)
    .sort((a, b) => ORDEM[a.conta.id] - ORDEM[b.conta.id]);
  const dev = (v: number) => (v > 0 ? v : 0);
  const cre = (v: number) => (v < 0 ? -v : 0);
  const tot = {
    iniD: soma(linhas.map((l) => dev(l.ini))),
    iniC: soma(linhas.map((l) => cre(l.ini))),
    d: soma(linhas.map((l) => l.d)),
    c: soma(linhas.map((l) => l.c)),
    efD: soma(linhas.map((l) => dev(l.ef))),
    efC: soma(linhas.map((l) => cre(l.ef))),
    fimD: soma(linhas.map((l) => dev(l.fim))),
    fimC: soma(linhas.map((l) => cre(l.fim))),
  };
  return { linhas, tot };
}

// ---------- balanço patrimonial ----------

export interface GrupoBalanco {
  grupo: Grupo;
  contas: { conta: Conta; valor: number }[];
  total: number;
}

export function balanco(lancs: Lancamento[]) {
  const m = movimentos(lancs);
  const grupos = (["AC", "ANC", "PC", "PNC", "PL"] as Grupo[]).map((g): GrupoBalanco => {
    const contas = CONTAS.filter((c) => c.grupo === g)
      .map((c) => {
        const x = m.get(c.id);
        return { conta: c, valor: x ? noLado(c, x.d, x.c) : 0 };
      })
      .filter((x) => !igual(x.valor, 0));
    return { grupo: g, contas, total: soma(contas.map((x) => x.valor)) };
  });
  const t = totais(lancs);
  return { grupos, ...t };
}

// ---------- DRE ----------

export interface LinhaDreView {
  rotulo: string;
  valor: number;
  tipo: "conta" | "subtotal" | "resultado";
}

/**
 * DRE do exercício em aberto (lançamentos depois do último encerramento). Se ele
 * ainda não tem receita nem despesa e já houve encerramento, mostra o exercício encerrado.
 */
export function dre(lancs: Lancamento[]) {
  const blocos: Lancamento[][] = [[]];
  for (let i = 0; i < lancs.length; i++) {
    const l = lancs[i];
    if (l.especial === "encerramento") {
      if (lancs[i + 1]?.especial !== "encerramento") blocos.push([]);
      continue;
    }
    blocos[blocos.length - 1].push(l);
  }
  const temResultado = (b: Lancamento[]) =>
    b.some((l) => l.partidas.some((p) => ladoDe(CONTA[p.conta].grupo) === "resultado"));
  let encerrado = false;
  let exercicio = blocos[blocos.length - 1];
  if (!temResultado(exercicio) && blocos.length > 1) {
    exercicio = blocos[blocos.length - 2];
    encerrado = true;
  }
  const m = movimentos(exercicio);
  const valor = (c: Conta) => {
    const x = m.get(c.id);
    return x ? noLado(c, x.d, x.c) : 0;
  };
  const daLinha = (linha: Conta["dre"]) => CONTAS.filter((c) => c.dre === linha);
  const total = (linha: Conta["dre"]) => soma(daLinha(linha).map(valor));
  const contasDe = (linha: Conta["dre"]): LinhaDreView[] =>
    daLinha(linha)
      .filter((c) => !igual(valor(c), 0))
      .map((c) => ({ rotulo: c.nome.replace(/^\(−\) /, ""), valor: valor(c), tipo: "conta" }));

  const bruta = total("bruta");
  const liquida = r2(bruta + total("deducao"));
  const lucroBruto = r2(liquida + total("cmv"));
  const resultado = r2(lucroBruto + total("operacional") + total("rec_fin") + total("desp_fin"));
  const linhas: LinhaDreView[] = [
    { rotulo: "Receita bruta de vendas", valor: bruta, tipo: "subtotal" },
    ...contasDe("deducao"),
    { rotulo: "= Receita líquida", valor: liquida, tipo: "subtotal" },
    ...contasDe("cmv"),
    { rotulo: "= Lucro bruto", valor: lucroBruto, tipo: "subtotal" },
    ...contasDe("operacional"),
    ...contasDe("rec_fin"),
    ...contasDe("desp_fin"),
    { rotulo: resultado < 0 ? "= Prejuízo do período" : "= Lucro do período", valor: resultado, tipo: "resultado" },
  ];
  return { linhas, resultado, encerrado, vazio: !temResultado(exercicio) };
}

// ---------- encerramento (apuração do resultado) ----------

/** Lançamentos que zeram receitas e despesas na ARE e levam o resultado a Lucros acumulados. */
export function encerramento(lancs: Lancamento[], mes: number, novoId: () => string): Lancamento[] {
  const m = movimentos(lancs);
  const contas = CONTAS.filter((c) => c.grupo === "REC" || c.grupo === "DESP")
    .map((c) => ({ c, s: saldoDe(m.get(c.id)) }))
    .filter((x) => !igual(x.s, 0));
  if (!contas.length) return [];
  const credoras = contas.filter((x) => x.s < 0);
  const devedoras = contas.filter((x) => x.s > 0);
  const totR = soma(credoras.map((x) => -x.s));
  const totD = soma(devedoras.map((x) => x.s));
  const out: Lancamento[] = [];
  const novo = (historico: string, partidas: Partida[]) =>
    out.push({ id: novoId(), mes, historico, partidas, especial: "encerramento" });
  if (credoras.length)
    novo("Encerramento das receitas na ARE", [
      ...credoras.map((x) => ({ conta: x.c.id, tipo: "D" as const, valor: -x.s })),
      { conta: "are", tipo: "C", valor: totR },
    ]);
  if (devedoras.length)
    novo("Encerramento das despesas na ARE", [
      { conta: "are", tipo: "D", valor: totD },
      ...devedoras.map((x) => ({ conta: x.c.id, tipo: "C" as const, valor: x.s })),
    ]);
  const lucro = r2(totR - totD);
  if (lucro > 0)
    novo("Lucro do período transferido para o PL", [
      { conta: "are", tipo: "D", valor: lucro },
      { conta: "lucros_acum", tipo: "C", valor: lucro },
    ]);
  else if (lucro < 0)
    novo("Prejuízo do período transferido para o PL", [
      { conta: "lucros_acum", tipo: "D", valor: -lucro },
      { conta: "are", tipo: "C", valor: -lucro },
    ]);
  return out;
}

// ---------- razonetes ----------

export interface LadoRazonete {
  n: number;
  valor: number;
}

export function razonetes(lancs: Lancamento[]) {
  const m = new Map<string, { d: LadoRazonete[]; c: LadoRazonete[] }>();
  lancs.forEach((l, i) => {
    for (const p of l.partidas) {
      const x = m.get(p.conta) ?? { d: [], c: [] };
      (p.tipo === "D" ? x.d : x.c).push({ n: i + 1, valor: p.valor });
      m.set(p.conta, x);
    }
  });
  return [...m.entries()]
    .map(([id, x]) => ({ conta: CONTA[id], ...x, saldo: r2(soma(x.d.map((e) => e.valor)) - soma(x.c.map((e) => e.valor))) }))
    .sort((a, b) => ORDEM[a.conta.id] - ORDEM[b.conta.id]);
}

// ---------- formatação ----------

export function fmt(v: number) {
  return v.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** "1.000 D" / "600 C" / "0". */
export function fmtSaldo(v: number) {
  if (igual(v, 0)) return "0";
  return `${fmt(Math.abs(v))} ${v > 0 ? "D" : "C"}`;
}
