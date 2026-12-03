// Plano de contas do laboratório (Mercadinho da Fátima), no nível da prova da PC PE:
// só as contas que aparecem nos fatos cobrados (compras, vendas, folha, depreciação,
// PECLD, competência, empréstimos, capital e encerramento).

export type Grupo = "AC" | "ANC" | "PC" | "PNC" | "PL" | "REC" | "DESP" | "ARE";
export type Natureza = "D" | "C";
/** Em que linha da DRE a conta de resultado cai. */
export type LinhaDre = "bruta" | "deducao" | "cmv" | "operacional" | "rec_fin" | "desp_fin";
/** Onde a conta soma na equação A = P + PL (receitas e despesas entram no PL pelo resultado). */
export type Lado = "ativo" | "passivo" | "pl" | "resultado";

export interface Conta {
  id: string;
  nome: string;
  grupo: Grupo;
  /** Subgrupo do balanço (Disponível, Imobilizado…) ou o rótulo da linha da DRE. */
  sub: string;
  natureza: Natureza;
  /** Conta redutora: natureza contrária à do grupo (PECLD, depreciação acumulada…). */
  redutora?: boolean;
  dre?: LinhaDre;
  /** Não aparece para escolher (a ARE só é usada no encerramento automático). */
  interna?: boolean;
}

export const CONTAS: Conta[] = [
  // ativo circulante
  { id: "caixa", nome: "Caixa", grupo: "AC", sub: "Disponível", natureza: "D" },
  { id: "bancos", nome: "Bancos conta movimento", grupo: "AC", sub: "Disponível", natureza: "D" },
  { id: "clientes", nome: "Clientes (duplicatas a receber)", grupo: "AC", sub: "Créditos", natureza: "D" },
  { id: "pecld", nome: "(−) PECLD", grupo: "AC", sub: "Créditos", natureza: "C", redutora: true },
  { id: "estoque", nome: "Estoque de mercadorias", grupo: "AC", sub: "Estoques", natureza: "D" },
  { id: "icms_rec", nome: "ICMS a recuperar", grupo: "AC", sub: "Tributos a recuperar", natureza: "D" },
  { id: "aluguel_ant", nome: "Aluguel pago antecipadamente", grupo: "AC", sub: "Despesas antecipadas", natureza: "D" },
  // ativo não circulante
  { id: "veiculos", nome: "Veículos", grupo: "ANC", sub: "Imobilizado", natureza: "D" },
  { id: "moveis", nome: "Móveis e utensílios", grupo: "ANC", sub: "Imobilizado", natureza: "D" },
  { id: "dep_acum", nome: "(−) Depreciação acumulada", grupo: "ANC", sub: "Imobilizado", natureza: "C", redutora: true },
  // passivo circulante
  { id: "fornecedores", nome: "Fornecedores", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  { id: "emprestimos", nome: "Empréstimos a pagar", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  { id: "salarios_pagar", nome: "Salários a pagar", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  { id: "inss_recolher", nome: "INSS a recolher", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  { id: "icms_recolher", nome: "ICMS a recolher", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  { id: "adiant_clientes", nome: "Adiantamento de clientes", grupo: "PC", sub: "Passivo circulante", natureza: "C" },
  // passivo não circulante
  { id: "financiamentos", nome: "Financiamentos (longo prazo)", grupo: "PNC", sub: "Passivo não circulante", natureza: "C" },
  // patrimônio líquido
  { id: "capital", nome: "Capital social", grupo: "PL", sub: "Capital", natureza: "C" },
  { id: "capital_integ", nome: "(−) Capital a integralizar", grupo: "PL", sub: "Capital", natureza: "D", redutora: true },
  { id: "lucros_acum", nome: "Lucros ou prejuízos acumulados", grupo: "PL", sub: "Lucros acumulados", natureza: "C" },
  // receitas
  { id: "rec_vendas", nome: "Receita de vendas", grupo: "REC", sub: "Receita bruta", natureza: "C", dre: "bruta" },
  { id: "rec_juros", nome: "Receita de juros", grupo: "REC", sub: "Receitas financeiras", natureza: "C", dre: "rec_fin" },
  { id: "desc_obtidos", nome: "Descontos obtidos", grupo: "REC", sub: "Receitas financeiras", natureza: "C", dre: "rec_fin" },
  // despesas (e a dedução da receita)
  { id: "icms_vendas", nome: "(−) ICMS sobre vendas", grupo: "DESP", sub: "Deduções da receita", natureza: "D", dre: "deducao" },
  { id: "cmv", nome: "CMV (custo da mercadoria vendida)", grupo: "DESP", sub: "CMV", natureza: "D", dre: "cmv" },
  { id: "desp_salarios", nome: "Despesa de salários", grupo: "DESP", sub: "Despesas operacionais", natureza: "D", dre: "operacional" },
  { id: "desp_inss", nome: "Despesa de INSS (patronal)", grupo: "DESP", sub: "Despesas operacionais", natureza: "D", dre: "operacional" },
  { id: "desp_aluguel", nome: "Despesa de aluguel", grupo: "DESP", sub: "Despesas operacionais", natureza: "D", dre: "operacional" },
  { id: "desp_deprec", nome: "Despesa de depreciação", grupo: "DESP", sub: "Despesas operacionais", natureza: "D", dre: "operacional" },
  { id: "desp_pecld", nome: "Despesa com PECLD", grupo: "DESP", sub: "Despesas operacionais", natureza: "D", dre: "operacional" },
  { id: "desp_juros", nome: "Despesa de juros", grupo: "DESP", sub: "Despesas financeiras", natureza: "D", dre: "desp_fin" },
  { id: "desc_concedidos", nome: "Descontos concedidos", grupo: "DESP", sub: "Despesas financeiras", natureza: "D", dre: "desp_fin" },
  // encerramento
  { id: "are", nome: "ARE (apuração do resultado)", grupo: "ARE", sub: "Encerramento", natureza: "C", interna: true },
];

export const CONTA: Record<string, Conta> = Object.fromEntries(CONTAS.map((c) => [c.id, c]));
export const ORDEM: Record<string, number> = Object.fromEntries(CONTAS.map((c, i) => [c.id, i]));

export const NOME_GRUPO: Record<Grupo, string> = {
  AC: "Ativo circulante",
  ANC: "Ativo não circulante",
  PC: "Passivo circulante",
  PNC: "Passivo não circulante",
  PL: "Patrimônio líquido",
  REC: "Receitas",
  DESP: "Despesas",
  ARE: "Encerramento",
};

export function ladoDe(grupo: Grupo): Lado {
  if (grupo === "AC" || grupo === "ANC") return "ativo";
  if (grupo === "PC" || grupo === "PNC") return "passivo";
  if (grupo === "PL") return "pl";
  return "resultado";
}
