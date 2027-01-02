// Juros, descontos e câmbio: o principal é troca, só a diferença mexe no patrimônio líquido.
import { com, COR, GR, lin, mil, p, ret, tanque, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, coluna, conta, cruz, duelo, figura, flecha, fluxo, grupo, lancamento, levar, medidor, painel, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;

export const cenas = [
  cena(0, (f) => {
    const dv = f("a loja devia"), pg = f("quarenta e um mil"), a = f("sai dinheiro"), tr = f("é troca"), b = f("mil e duzentos de"), pe = f("isso sim"), me = f("o patrimônio líquido caiu"), er = f("a alternativa"), pr = f("o principal é");
    return [
      titulo("Devia 40.000, pagou 41.200", dv), medidor(1010, 190, 190, 400, { v: 5, max: 8, mov: [[me, -1.2]], de: dv }),
      fluxo({ ba: { g: "A", nome: "Banco", ic: "banco", x: 60, y: 300, v: 60 }, fo: { g: "P", nome: "Fornecedores", ic: "divida", x: 590, y: 200, v: 40 }, ju: { g: "D", nome: "Juros", ic: "juros", x: 590, y: 400, v: 0 } }, [{ t: a, de: "ba", para: "fo", v: 40, ic: "din", dur: 1.2 }, { t: b, de: "ba", para: "ju", v: 1.2, ic: "din", dur: 1.2 }], { entra: dv, W: 300, H: 118 }),
      tag("41.200", 210, 250, pg, { fs: 36 }), tag("troca", 740, 352, tr, { cor: PL, txtCor: "#fff", fs: 31 }), tag("perda", 740, 552, pe, { cor: COR.vermelho, txtCor: "#fff", fs: 31 }),
      texto("“o PL caiu 41.200”", 400, 612, er, { fs: 38, ate: pr - 0.1 }), cruz(630, 612, 26, er + 1.4, { ate: pr - 0.1 }), tag("só a DIFERENÇA mexe", 470, 640, pr, { fs: 46, pisca: f("só a diferença") }),
    ];
  }),
  cena(1, (f) => {
    const a = f("juros ativos não"), b = f("juros passivos não"), m = f("ativo aqui"), c = f("passivo contra"), E = [["juros", "Juros ativos", "eu recebo", f("juros ativos eu")], ["aluguel", "Aluguel ativo", "a sala é minha", f("aluguel ativo")], ["moeda", "Desconto obtido", "eu consegui", f("e desconto obtido")]], X = [["juros", "Juros passivos", "eu pago", f("juros passivos eu")], ["aluguel", "Aluguel passivo", "sou o inquilino", f("aluguel passivo")], ["maco", "Desconto concedido", "eu dei", f("desconto concedido")]];
    const col = (x, its) => its.map(([ic, n, s, q], i) => [figura(ic, x + 74, 288 + i * 118, 60, q), texto(n, x + 136, 268 + i * 118, q, { fs: 35, fw: 900, a: "left" }), texto(s, x + 136, 310 + i * 118, q + 0.5, { fs: 29, a: "left", cor: COR.suave })]);
    return [
      titulo("Nomes que enganam", 0, { ate: m - 0.1 }),
      grupo(a, m - 0.1, [texto("JUROS ATIVOS", 330, 290, a, { fs: 46, fw: 900 }), tag("conta do ativo", 330, 380, a + 0.8, { cor: A, txtCor: "#fff", fs: 36 }), cruz(330, 380, 46, a + 1.5), texto("JUROS PASSIVOS", 950, 290, b, { fs: 46, fw: 900 }), tag("conta do passivo", 950, 380, b + 0.8, { cor: P, txtCor: "#fff", fs: 36 }), cruz(950, 380, 46, b + 1.5)]),
      painel(50, 90, 570, 500, m, { cor: R, titulo: "ATIVO = a meu favor", fs: 33 }), painel(660, 90, 570, 500, c, { cor: D, titulo: "PASSIVO = contra mim", fs: 33 }), col(60, E), col(670, X),
      tag("RECEITA", 335, 640, f("receita"), { cor: R, txtCor: "#fff", fs: 44, pisca: [f("receita", 2), f("receita", 3)] }), tag("DESPESA", 945, 640, f("despesa"), { cor: D, txtCor: "#fff", fs: 44, pisca: [f("despesa", 2), f("despesa", 3)] }),
    ];
  }),
  cena(2, (f) => {
    const dv = f("a loja devia"), i = f("a dívida sai"), b = f("do banco"), o = f("os três que"), cl = f("do outro lado"), ci = f("o direito também"), nv = f("e pagou nove"), dc = f("o mil que");
    return [
      painel(40, 84, 590, 606, dv, { cor: R, titulo: "EU paguei com desconto" }), coluna(200, 410, 210, 12, [{ g: "P", nome: "Dívida", mov: [[dv, 20]] }], { de: dv, fs: 27 }), coluna(460, 410, 210, 12, [{ g: "A", nome: "Banco", mov: [[b, 17]] }, { g: "R", nome: "Desconto", mov: [[o, 3]] }], { de: dv, fs: 27 }),
      lancamento(60, 440, 550, [["D", "Fornecedores", 20, i], ["C", "Banco", 17, b], ["C", "Desconto obtido (receita)", 3, o]], { de: i, fs: 29 }), tag("inteira", 200, 664, f("vinte mil", 2), { fs: 31, cor: "#ffdede" }), tag("RECEITA", 460, 664, f("receita"), { cor: R, txtCor: "#fff", fs: 31 }),
      painel(650, 84, 590, 606, cl, { cor: D, titulo: "O CLIENTE pagou com desconto" }), coluna(810, 410, 210, 24, [{ g: "A", nome: "Direito", mov: [[cl, 10]] }], { de: cl, fs: 27 }), coluna(1070, 410, 210, 24, [{ g: "A", nome: "Banco", mov: [[nv, 9]] }, { g: "D", nome: "Desconto", mov: [[dc, 1]] }], { de: cl, fs: 25 }),
      lancamento(670, 440, 550, [["D", "Banco", 9, nv], ["D", "Desconto concedido", 1, dc], ["C", "Clientes", 10, ci]], { de: nv, fs: 29 }), tag("inteiro", 810, 664, ci, { fs: 31, cor: "#d8e6ff" }), tag("DESPESA", 1070, 664, f("despesa"), { cor: D, txtCor: "#fff", fs: 31 }), texto("desconto 1.000", 1070, 153, dc, { fs: 25, fw: 800, cor: "#ffc078" }),
    ];
  }),
  cena(3, (f) => [
    duelo({ nome: "DESCONTO COMERCIAL", cor: R, ic: "sacola", de: 0, linhas: [[f("sem condição"), "sem condição nenhuma"], [f("ele diminui"), "diminui a receita bruta"], [f("o comercial nasce"), "nasce com a VENDA", COR.amarelo]] }, { nome: "DESCONTO FINANCEIRO", cor: D, ic: "din", de: f("o desconto financeiro"), linhas: [[f("só vale"), "só se pagar ANTES"], [f("ele é despesa"), "despesa, depois do lucro bruto"], [f("o financeiro nasce"), "nasce com o PAGAMENTO", COR.amarelo]] }, { y: 90, h: 480, fs: 35 }),
    recado("“Leve 10, e eu faço mais barato”", 335, 636, 560, f("leve dez"), { fs: 33 }), recado("“Pagou antes? Ganha desconto”", 945, 636, 560, f("se o cliente"), { fs: 33 }),
  ]),
  cena(4, (f) => {
    const a = f("a loja recebe"), b = f("e vai pagar"), q = f("esses doze"), n = f("não"), al = f("juros são"), es = f("eles ficam"), no = f("juros a transcorrer"), mo = f("ela mora"), c = f("cento e doze menos"), h = f("no primeiro dia a");
    return [
      coluna(230, 620, 320, 3.9, [{ g: "P", nome: "Vai pagar", mov: [[b, 112]] }], { de: b }), (t) => { const k = p(t, no, 0.7, vaivem), y = 620 - 112 * 3.9 - 4; if (k) com({ a: k }, () => { ret(70, y, 320, 47, { cor: "rgba(20,27,45,.85)", r: 7, borda: "#fff", esp: 4, traco: [10, 8] }); txt("a transcorrer − 12.000", 230, y + 24, { fs: 27, fw: 900, cor: "#ff8787" }); }); },
      figura("banco", 540, 180, 84, a, { nome: "banco" }), figura("casa", 1120, 180, 84, a, { nome: "loja", disco: false }), flecha(620, 180, 1040, 180, a + 0.3, { dur: 1 }), texto("recebe 100.000", 830, 145, a + 0.4, { fs: 32, fw: 900 }), texto("paga 112.000 daqui a um ano", 830, 222, b, { fs: 30, cor: "#ff9b9b" }),
      recado("12.000 já são despesa no 1º dia?", 830, 340, 720, q, { fs: 36, ate: al - 0.1 }), tag("NÃO", 830, 430, n, { cor: COR.vermelho, txtCor: "#fff", fs: 50, ate: al - 0.1 }), texto("juros são o aluguel do dinheiro", 830, 330, al, { fs: 40, fw: 900, cor: COR.amarelo }), texto("nenhum mês passou: nenhum aluguel foi gasto", 830, 392, f("se nenhum"), { fs: 31 }),
      tag("JUROS A TRANSCORRER", 830, 470, no, { fs: 40, cor: "#ffdede" }), texto("mora no PASSIVO, com saldo DEVEDOR", 830, 540, mo, { fs: 33 }), texto("112.000 − 12.000", 830, 600, c, { fs: 34 }), tag("dívida no primeiro dia: 100.000", 830, 660, h, { fs: 36 }),
    ];
  }),
  cena(5, (f) => {
    const m1 = f("mil reais"), m2 = f("mais mil"), a = f("a espera vai"), b = f("a espera acabou"), T = [m1, m2, ...Array.from({ length: 10 }, (_, i) => a + ((b - a) * i) / 10)];
    const c = calendario(60, 84, 1160, T.map((_, i) => `${i + 1}`), 0, { h: 74, aceso: T.map((s, i) => [i, s, null, COR.verde]) });
    const tq = (x, nome, v0, sinal, max, cor) => (t) => { const v = v0 + sinal * soma(t, T.map((s) => [s, 1]), 0.5); txt(nome, x + 140, 200, { fs: 32, fw: 900 }); tanque(x, 226, 280, 340, v, max, cor, { t, mexe: t > m1 && t < b + 1 ? 1 : 0, rotulo: v > 0.6 ? mil(Math.round(v)) : "" }); };
    return [c.peca, tq(80, "ESPERA", 12, -1, 13.5, "#8a93b2"), tq(500, "DESPESA", 0, 1, 13.5, D), tq(920, "DÍVIDA", 100, 1, 128, P), flecha(374, 400, 486, 400, m1, { esp: 14 }), flecha(794, 400, 906, 400, m1 + 0.5, { esp: 14 }), tag("a transcorrer = o que ainda VAI correr", 640, 616, f("a transcorrer é"), { fs: 38 }), texto("não correu, não é despesa", 640, 680, f("o que não"), { fs: 34, fw: 900 })];
  }),
  cena(6, (f) => {
    const a = f("a loja tem"), pr = f("mas precisa"), lv = f("ela leva"), r = f("e recebe dezenove"), pv = f("parece venda"), se = f("porque se"), n = f("nasce uma"), pa = f("passivo"), en = f("são encargos"), es = f("também vão");
    return [
      figura("casa", 130, 220, 110, a, { nome: "loja", disco: false }), figura("banco", 690, 220, 110, pr, { nome: "banco" }), figura("socio", 1130, 220, 100, a, { nome: "cliente" }), texto("20.000 em dois meses", 1000, 100, a + 0.5, { fs: 31, max: 420 }),
      flecha(220, 190, 590, 190, lv, { dur: 1 }), texto("duplicata de 20.000", 405, 156, lv, { fs: 30 }), voa("receber", null, [220, 190], [590, 190], lv, { dur: 1.1, alto: 10 }), flecha(590, 260, 220, 260, r, { dur: 1, cor: COR.verde }), texto("19.400", 405, 300, r, { fs: 36, fw: 900, cor: "#8ce99a" }), voa("din", null, [590, 260], [220, 260], r, { dur: 1.1, alto: 10 }),
      texto("não pagou?", 920, 200, se, { fs: 30, cor: "#ff8787" }), texto("a LOJA paga", 920, 244, f("quem paga"), { fs: 32, fw: 900, cor: "#ff8787" }),
      tag("parece venda, mas é EMPRÉSTIMO", 640, 382, pv, { fs: 40 }),
      lancamento(60, 436, 740, [["D", "Banco", 19.4, r], ["D", "Encargos a transcorrer", 0.6, en], ["C", "Duplicatas descontadas", 20, n]], { de: r, fs: 33, titulo: "no papel" }), tag("PASSIVO", 1020, 622, pa, { cor: P, txtCor: "#fff", fs: 44 }), texto("espera o tempo passar", 1020, 540, es, { fs: 32 }),
    ];
  }),
  cena(7, (f) => {
    const v = f("os seiscentos viram"), pe = f("você pensou"), ma = f("mas existe"), to = f("e toda"), ca = f("ele cai"), ne = f("nem mais");
    return [
      titulo("A despesa que já te pegou", 0), medidor(1010, 190, 190, 400, { v: 3, max: 4.5, mov: [[ca, -0.6]] }),
      fluxo({ en: { g: "P", nome: "Encargos a transcorrer", ic: "relogio", x: 50, y: 190, v: 0.6, red: true, mov: [[v, -0.6]] }, de: { g: "D", nome: "Despesa financeira", ic: "juros", x: 560, y: 190, v: 0, mov: [[v + 1.2, 0.6]] } }, [], { W: 370, H: 126 }), voa("relogio", 0.6, [120, 255], [630, 255], v, { dur: 1.4 }), tag("600 viraram despesa", 470, 370, v + 1, { cor: D, txtCor: "#fff", fs: 32, ate: pe - 0.1 }),
      recado("“Entrou dinheiro, nasceu dívida: nada mudou”", 480, 400, 860, pe, { fs: 36, cor: COR.vermelho }), cruz(880, 400, 40, ma), texto("toda DESPESA diminui o patrimônio líquido", 480, 516, to, { fs: 37, fw: 900, cor: COR.amarelo }), tag("cai 600: nem mais, nem menos", 480, 610, ca, { fs: 42, pisca: ne }),
    ];
  }),
  cena(8, (f) => {
    const c = f("a loja comprou"), dv = f("ela deve cinquenta"), d2 = f("e o dólar está"), ag = f("agora ela"), di = f("a diferença"), sp = f("mesmo sem"), mq = f("e a máquina"), co = f("continua pelos"), nx = f("o dólar não");
    return [
      figura("dolar", 170, 220, 130, c, { nome: "10.000 dólares", fs: 31 }), (t) => { const k = vis(t, c + 1.5), s = p(t, d2, 0.6, vaivem); if (k) com({ a: k }, () => { ret(40, 400, 260, 150, { cor: "#0d1322", r: 18, borda: s ? COR.vermelho : COR.verde, esp: 5 }); txt("1 dólar", 170, 436, { fs: 30, cor: COR.suave }); txt(`R$ ${(5 + s).toFixed(2).replace(".", ",")}`, 170, 496, { fs: 50, fw: 900, cor: s ? "#ff8787" : "#8ce99a" }); }); }, flecha(332, 560, 332, 400, d2, { cor: COR.vermelho, esp: 13 }),
      coluna(500, 610, 250, 6, [{ g: "A", nome: "Máquina", mov: [[c + 0.5, 50]] }], { de: c }), coluna(830, 610, 250, 6, [{ g: "P", nome: "Dívida", mov: [[dv, 50], [ag, 10]] }], { de: dv }),
      titulo("A dívida em dólar", c), tag("+ 10.000", 1090, 280, di, { cor: COR.vermelho, txtCor: "#fff", fs: 44 }), texto("DESPESA", 1090, 350, f("é despesa"), { fs: 46, fw: 900, cor: "#ffa94d" }), texto("mesmo sem\npagar nada", 1110, 425, sp, { fs: 31, w: 290 }),
      tag("continua 50.000", 500, 262, co, { cor: A, txtCor: "#fff", fs: 32 }), texto("o dólar não mexe no preço dela", 500, 660, nx, { fs: 31, cor: COR.suave }),
    ];
  }),
  cena(9, (f) => {
    const c = f("e se fosse"), s = f("então ela"), r = f("dez mil de receita"), d = f("dívida que"), e = f("direito que");
    return [
      grupo(0, d - 0.1, [titulo("E um CLIENTE que deve em dólar?", c, { fs: 42 }), figura("socio", 250, 320, 140, c, { nome: "cliente de fora", fs: 32 }), figura("dolar", 250, 540, 80, c + 1), coluna(640, 620, 260, 6, [{ g: "A", nome: "Clientes", mov: [[c + 1, 50], [s, 10]] }], { de: c }), tag("+ 10.000", 1000, 340, s + 0.6, { cor: COR.verde, txtCor: "#fff", fs: 44 }), texto("RECEITA", 1000, 420, r, { fs: 50, fw: 900, cor: "#8ce99a" })]),
      duelo({ nome: "DÍVIDA cresceu", cor: P, ic: "divida", de: d, linhas: [[d + 0.9, "piorou", COR.texto], [d + 1.3, "DESPESA", "#ffa94d"]] }, { nome: "DIREITO cresceu", cor: A, ic: "receber", de: e, linhas: [[e + 0.9, "melhorou", COR.texto], [e + 1.3, "RECEITA", "#8ce99a"]] }, { y: 150, h: 440, fs: 48 }),
    ];
  }),
  cena(10, (f) => levar(0.01 + f("para levar"), [[f("o principal é"), "O principal é troca", { cor: PL, ic: "din" }], [f("só a diferença"), "Só a diferença mexe no patrimônio líquido", { cor: COR.amarelo, ic: "juros" }], [f("juros a"), "A transcorrer: espera o tempo passar", { cor: P, ic: "relogio" }], [f("e ativo ou"), "No nome, ativo = a favor; passivo = contra", { cor: R, ic: "aluguel" }]])),
];
