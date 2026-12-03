// Fatos prontos do Mercadinho da Fátima: as operações que a prova cobra, já com o
// lançamento certo. Servem para lançar com um clique e para o modo desafio.
import type { Lancamento, Partida } from "./motor";

export interface Fato {
  id: string;
  tema: string;
  /** Rótulo curto da lista. */
  titulo: string;
  /** Enunciado no jeito de prova. */
  enunciado: string;
  partidas: Partida[];
  /** Uma linha sobre o que o fato ensina (aparece depois de lançar). */
  dica?: string;
}

const D = (conta: string, valor: number): Partida => ({ conta, tipo: "D", valor });
const C = (conta: string, valor: number): Partida => ({ conta, tipo: "C", valor });

export const FATOS: Fato[] = [
  // constituição
  {
    id: "subscricao", tema: "Capital", titulo: "Subscrição do capital",
    enunciado: "Os sócios subscrevem (prometem) capital de 20.000.",
    partidas: [D("capital_integ", 20000), C("capital", 20000)],
    dica: "Subscrever é só prometer: o PL não muda até integralizar.",
  },
  {
    id: "integralizacao", tema: "Capital", titulo: "Integralização em dinheiro",
    enunciado: "Os sócios integralizam 20.000 do capital em dinheiro.",
    partidas: [D("caixa", 20000), C("capital_integ", 20000)],
    dica: "Integralizar é entregar o prometido: entra dinheiro e o PL cresce.",
  },
  {
    id: "deposito", tema: "Capital", titulo: "Depósito no banco",
    enunciado: "Deposita 10.000 do caixa na conta do banco.",
    partidas: [D("bancos", 10000), C("caixa", 10000)],
  },
  // compras e vendas
  {
    id: "compra_vista", tema: "Compras e vendas", titulo: "Compra à vista",
    enunciado: "Compra mercadorias à vista por 3.000.",
    partidas: [D("estoque", 3000), C("caixa", 3000)],
  },
  {
    id: "compra_prazo", tema: "Compras e vendas", titulo: "Compra a prazo",
    enunciado: "Compra mercadorias a prazo por 5.000.",
    partidas: [D("estoque", 5000), C("fornecedores", 5000)],
  },
  {
    id: "compra_icms", tema: "Compras e vendas", titulo: "Compra com ICMS recuperável",
    enunciado: "Compra mercadorias a prazo por 1.000, com ICMS de 18% (180) recuperável.",
    partidas: [D("estoque", 820), D("icms_rec", 180), C("fornecedores", 1000)],
    dica: "O ICMS recuperável sai do custo do estoque e vira um direito (ativo).",
  },
  {
    id: "venda_vista", tema: "Compras e vendas", titulo: "Venda à vista com lucro",
    enunciado: "Vende à vista por 2.000 mercadorias que custaram 1.200.",
    partidas: [D("caixa", 2000), C("rec_vendas", 2000), D("cmv", 1200), C("estoque", 1200)],
    dica: "Venda com lucro: a receita aumenta o PL, o CMV diminui; sobra o lucro de 800.",
  },
  {
    id: "venda_prazo", tema: "Compras e vendas", titulo: "Venda a prazo",
    enunciado: "Vende a prazo por 3.000 mercadorias que custaram 2.000.",
    partidas: [D("clientes", 3000), C("rec_vendas", 3000), D("cmv", 2000), C("estoque", 2000)],
    dica: "Pelo regime de competência, a receita nasce na venda, mesmo sem receber.",
  },
  {
    id: "venda_prejuizo", tema: "Compras e vendas", titulo: "Venda com prejuízo",
    enunciado: "Vende à vista por 500 mercadorias que custaram 800.",
    partidas: [D("caixa", 500), C("rec_vendas", 500), D("cmv", 800), C("estoque", 800)],
  },
  {
    id: "icms_venda", tema: "Compras e vendas", titulo: "ICMS sobre a venda",
    enunciado: "Registra o ICMS de 18% sobre uma venda de 2.000 (360).",
    partidas: [D("icms_vendas", 360), C("icms_recolher", 360)],
    dica: "O ICMS sobre vendas é dedução da receita bruta, não despesa operacional.",
  },
  // recebimentos e pagamentos
  {
    id: "recebe_cliente", tema: "Recebimentos e pagamentos", titulo: "Recebe de cliente",
    enunciado: "Recebe 1.000 de clientes, depositados no banco.",
    partidas: [D("bancos", 1000), C("clientes", 1000)],
  },
  {
    id: "recebe_juros", tema: "Recebimentos e pagamentos", titulo: "Recebe com juros",
    enunciado: "Recebe em dinheiro uma duplicata de 1.000 com 100 de juros pelo atraso.",
    partidas: [D("caixa", 1100), C("clientes", 1000), C("rec_juros", 100)],
  },
  {
    id: "paga_fornecedor", tema: "Recebimentos e pagamentos", titulo: "Paga fornecedor",
    enunciado: "Paga 2.000 a fornecedores em dinheiro.",
    partidas: [D("fornecedores", 2000), C("caixa", 2000)],
  },
  {
    id: "paga_desconto", tema: "Recebimentos e pagamentos", titulo: "Paga com desconto",
    enunciado: "Paga antes do vencimento uma duplicata de 1.000 a fornecedores, com 5% de desconto.",
    partidas: [D("fornecedores", 1000), C("caixa", 950), C("desc_obtidos", 50)],
    dica: "Desconto obtido (por pagar antes) é receita financeira.",
  },
  {
    id: "paga_juros", tema: "Recebimentos e pagamentos", titulo: "Paga com juros",
    enunciado: "Paga com atraso uma duplicata de 1.000 a fornecedores, com 50 de juros.",
    partidas: [D("fornecedores", 1000), D("desp_juros", 50), C("caixa", 1050)],
    dica: "Pela doutrina é misto; a Cebraspe (PCDF 2021) já aceitou \"modificativo\" quando a frase só destaca os juros. Com a opção misto, marque misto.",
  },
  // empréstimos
  {
    id: "emprestimo", tema: "Empréstimos", titulo: "Pega empréstimo",
    enunciado: "Pega empréstimo de 5.000 no banco, para pagar em 6 meses.",
    partidas: [D("bancos", 5000), C("emprestimos", 5000)],
    dica: "Vence em até 12 meses: passivo circulante.",
  },
  {
    id: "juros_emprestimo", tema: "Empréstimos", titulo: "Juros do empréstimo",
    enunciado: "Apropria 200 de juros do empréstimo no mês (vão somar na dívida).",
    partidas: [D("desp_juros", 200), C("emprestimos", 200)],
    dica: "Juro do mês é despesa do mês, mesmo sem pagar (competência).",
  },
  {
    id: "financia_veiculo", tema: "Empréstimos", titulo: "Financia veículo",
    enunciado: "Compra um veículo de 30.000 financiado em 3 anos.",
    partidas: [D("veiculos", 30000), C("financiamentos", 30000)],
    dica: "Vence depois de 12 meses: passivo não circulante.",
  },
  // imobilizado
  {
    id: "compra_moveis", tema: "Imobilizado", titulo: "Compra móveis",
    enunciado: "Compra móveis para a loja à vista por 2.400.",
    partidas: [D("moveis", 2400), C("caixa", 2400)],
  },
  {
    id: "depreciacao", tema: "Imobilizado", titulo: "Depreciação do mês",
    enunciado: "Registra a depreciação do mês dos móveis de 2.400 (10% ao ano = 20 por mês).",
    partidas: [D("desp_deprec", 20), C("dep_acum", 20)],
    dica: "A depreciação acumulada é redutora: aumenta e o ativo diminui.",
  },
  // folha
  {
    id: "folha", tema: "Folha", titulo: "Folha de salários",
    enunciado: "Folha do mês: salários de 2.000, com 9% de INSS do empregado (180) retido.",
    partidas: [D("desp_salarios", 2000), C("salarios_pagar", 1820), C("inss_recolher", 180)],
    dica: "O INSS retido do empregado não é despesa da empresa: sai do salário dele.",
  },
  {
    id: "inss_patronal", tema: "Folha", titulo: "INSS patronal",
    enunciado: "Registra o INSS patronal de 20% sobre a folha de 2.000 (400).",
    partidas: [D("desp_inss", 400), C("inss_recolher", 400)],
    dica: "O INSS patronal é despesa da empresa (encargo).",
  },
  {
    id: "paga_salarios", tema: "Folha", titulo: "Paga salários",
    enunciado: "Paga os salários líquidos de 1.820 em dinheiro.",
    partidas: [D("salarios_pagar", 1820), C("caixa", 1820)],
  },
  // competência
  {
    id: "aluguel_adiantado", tema: "Competência", titulo: "Paga aluguel adiantado",
    enunciado: "Paga adiantado 1.200 de aluguel de 3 meses.",
    partidas: [D("aluguel_ant", 1200), C("caixa", 1200)],
    dica: "Pago antes de usar: é ativo (despesa antecipada), não despesa.",
  },
  {
    id: "apropria_aluguel", tema: "Competência", titulo: "Apropria 1 mês de aluguel",
    enunciado: "Apropria 1 mês do aluguel pago adiantado (400).",
    partidas: [D("desp_aluguel", 400), C("aluguel_ant", 400)],
    dica: "A despesa aparece no mês em que o imóvel é usado.",
  },
  {
    id: "aluguel_mes", tema: "Competência", titulo: "Paga aluguel do mês",
    enunciado: "Paga 400 de aluguel do mês em dinheiro.",
    partidas: [D("desp_aluguel", 400), C("caixa", 400)],
  },
  {
    id: "adiantamento_cliente", tema: "Competência", titulo: "Recebe adiantado de cliente",
    enunciado: "Recebe 600 em dinheiro de um cliente antes de entregar a mercadoria.",
    partidas: [D("caixa", 600), C("adiant_clientes", 600)],
    dica: "Recebeu antes de entregar: é dívida com o cliente (passivo), não receita.",
  },
  {
    id: "entrega_adiantada", tema: "Competência", titulo: "Entrega o que recebeu adiantado",
    enunciado: "Entrega a mercadoria vendida com adiantamento de 600 (ela custou 350).",
    partidas: [D("adiant_clientes", 600), C("rec_vendas", 600), D("cmv", 350), C("estoque", 350)],
  },
  // PECLD
  {
    id: "pecld", tema: "PECLD", titulo: "Constitui PECLD",
    enunciado: "Estima perda de 3% sobre clientes de 5.000 (150) e constitui a PECLD.",
    partidas: [D("desp_pecld", 150), C("pecld", 150)],
    dica: "A PECLD é redutora de clientes: o ativo diminui e nasce a despesa.",
  },
  {
    id: "baixa_pecld", tema: "PECLD", titulo: "Cliente não paga (baixa)",
    enunciado: "Um cliente de 100 não paga: a dívida é baixada contra a PECLD.",
    partidas: [D("pecld", 100), C("clientes", 100)],
    dica: "A perda já tinha virado despesa ao constituir a PECLD: a baixa é só troca.",
  },
];

export const FATO: Record<string, Fato> = Object.fromEntries(FATOS.map((f) => [f.id, f]));
export const TEMAS = [...new Set(FATOS.map((f) => f.tema))];

/** O mês do desenho do balancete: abertura no mês 1 e os 4 fatos no mês 2. */
export function exemploBalancete(novoId: () => string): Lancamento[] {
  return [
    {
      id: novoId(), mes: 1, especial: "abertura", historico: "Saldos de abertura (vindos de dezembro)",
      partidas: [D("caixa", 1000), D("estoque", 500), C("fornecedores", 600), C("capital", 900)],
    },
    { id: novoId(), mes: 2, historico: "Vende à vista por 600", partidas: [D("caixa", 600), C("rec_vendas", 600)] },
    { id: novoId(), mes: 2, historico: "Baixa o custo da venda (300)", partidas: [D("cmv", 300), C("estoque", 300)] },
    { id: novoId(), mes: 2, historico: "Compra mercadorias a prazo por 400", partidas: [D("estoque", 400), C("fornecedores", 400)] },
    { id: novoId(), mes: 2, historico: "Paga 800 a fornecedores", partidas: [D("fornecedores", 800), C("caixa", 800)] },
  ];
}
