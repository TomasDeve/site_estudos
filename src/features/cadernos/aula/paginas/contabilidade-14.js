// CPC 00 e Lei 6.404: quase tudo é definição, então a aula mostra a palavra certa e a palavra que a banca põe no lugar.
import { bola, com, COR, GR, icone, lin, mil, mistura, p, pulso, ret, tanque, txt, vaivem } from "../motor.js";
import { calculo, cena, coluna, cruz, duelo, figura, flecha, gavetas, grupo, levar, lista, painel, palavra, recado, soma, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor;
/** Linha do tempo: passado, presente e futuro. */
const tempo = (y, de, ate) => (t) => {
  const k = vis(t, de, ate), q = p(t, de, 0.9, vaivem);
  if (k > 0) com({ a: k }, () => { lin([[90, y], [90 + 1100 * q, y]], { cor: COR.suave, esp: 9 }); ["PASSADO", "PRESENTE", "FUTURO"].forEach((s, i) => { const a = p(t, de + 0.25 * i, 0.4), x = 250 + i * 390; com({ a }, () => { bola(x, y, 15, "#fff", COR.suave, 5); txt(s, x, y + 44, { fs: 28, fw: 900, cor: COR.suave }); }); }); });
};
const ficha = (ic, nome, perg, x, y, w, h, tP, tR, cor, ate) => [painel(x, y, w, h, tP, { ate, cor }), (t) => { const k = vis(t, tP, ate); if (k > 0) com({ a: k }, () => icone(ic, x + 54, y + h / 2, 66)); }, texto(perg, x + 104, y + h * 0.32, tP, { ate, fs: 28, a: "left", max: w - 116 }), texto(nome, x + 104, y + h * 0.7, tR, { ate, fs: 33, fw: 900, a: "left", cor: COR.amarelo, max: w - 116 })];

export const cenas = [
  cena(0, (f) => {
    const tr = f("trocando uma"), ce = f("a palavra certa"), er = f("e a palavra");
    return [
      figura("livro", 640, 220, 120, f("tem definição"), { nome: "definição, palavra por palavra", fs: 36 }),
      palavra(460, ["a banca troca", "uma palavra", "só"], "", { de: f("e a banca"), tE: 1e9, tC: 1e9, fs: 52 }),
      tag("a certa", 430, 600, ce, { cor: COR.verde, txtCor: "#fff", fs: 46 }), visto(290, 600, 26, ce + 0.2), tag("a da banca", 850, 600, er, { cor: COR.vermelho, txtCor: "#fff", fs: 46 }), cruz(1020, 600, 22, er + 0.2),
      flecha(560, 600, 690, 600, er, { esp: 9 }), (t) => { const k = pulso(t, tr, 1); if (k) ret(520, 416, 320, 88, { borda: `rgba(255,212,59,${k})`, esp: 8, r: 16 }); },
    ];
  }),
  cena(1, (f) => {
    const ctr = f("a palavra é"), troca = f("a banca troca"), carro = f("o carro pode"), ela = f("se é a"), pass = f("a outra palavra"), cam = f("o caminhão que"), nada = f("nada aconteceu");
    return [
      titulo("ATIVO", 0, { cor: "#8fb6ff", fs: 50 }),
      texto("recurso econômico presente, controlado pela entidade,\nque veio de eventos passados", 640, 196, f("ativo é um"), { fs: 36, w: 1180 }),
      grupo(ctr, pass - 0.2, [palavra(330, ["recurso", "de propriedade", "da entidade"], "controlado", { de: troca, tE: troca + 1, tC: ctr, fs: 46 }), figura("carro", 300, 560, 100, carro), figura("banco", 620, 560, 84, carro + 0.5, { nome: "no nome do banco" }), figura("casa", 960, 560, 84, ela, { nome: "quem usa: a empresa", disco: false }), tag("é ativo DELA", 960, 470, f("é ativo dela"), { cor: A, txtCor: "#fff", fs: 34 })]),
      grupo(pass, null, [tag("eventos PASSADOS", 640, 320, pass, { cor: COR.verde, txtCor: "#fff", fs: 46 }), tempo(590, pass + 0.5), figura("caminhao", 1030, 450, 92, cam), texto("pretende comprar", 1030, 352, cam, { fs: 28, cor: COR.suave }), cruz(1130, 450, 32, f("não é ativo")), texto("nada aconteceu ainda", 480, 450, nada, { fs: 38, fw: 900, cor: "#ff8787" })]),
    ];
  }),
  cena(2, (f) => {
    const linha = f("olhe na"), a = f("o fato está"), b = f("a obrigação está"), c = f("o pagamento fica"), n = f("e a norma"), cert = f("pagamento certo");
    return [
      titulo("PASSIVO", 0, { cor: "#ff9b9b", fs: 50 }),
      texto("obrigação presente de transferir um recurso econômico,\nque veio de eventos passados", 640, 196, f("passivo é uma"), { fs: 36, w: 1180 }),
      tempo(470, linha), figura("merc", 250, 360, 84, a), texto("o fato", 250, 560, a, { fs: 33, fw: 900 }), figura("divida", 640, 360, 84, b, { cor: P }), texto("a obrigação", 640, 560, b, { fs: 33, fw: 900, cor: "#ff9b9b" }), figura("din", 1030, 360, 84, c), texto("o pagamento", 1030, 560, c, { fs: 33, fw: 900 }),
      texto("não exige certeza de que vai pagar", 640, 618, n, { fs: 31, ate: cert - 0.1 }), tag("“pagamento certo e incontestável”", 620, 656, cert, { cor: COR.vermelho, txtCor: "#fff", fs: 34 }), cruz(1010, 656, 24, cert + 1),
    ];
  }),
  cena(3, (f) => {
    const at = f("os ativos"), me = f("menos todos"), re = f("por isso"), so = f("resíduo");
    return [
      titulo("PATRIMÔNIO LÍQUIDO é o que sobra", 0),
      coluna(300, 600, 260, 3.6, [{ g: "A", nome: "Ativos", mov: [[at, 100]] }]), texto("−", 490, 420, me, { fs: 90, fw: 900 }), coluna(670, 600, 260, 3.6, [{ g: "P", nome: "Passivos", mov: [[me, 65]] }]), texto("=", 860, 420, me + 1, { fs: 90, fw: 900 }), coluna(1030, 600, 260, 3.6, [{ g: "PL", nome: "Sobra", mov: [[me + 1, 35]] }]),
      tag("interesse RESIDUAL", 640, 656, f("interesse residual"), { fs: 40, pisca: so }),
    ];
  }),
  cena(4, (f) => {
    const r1 = f("um ativo sobe"), r2 = f("ou um passivo desce"), esc = f("o caminho escondido"), ban = f("o banco perdoou"), des = f("despesa é"), d1 = f("um ativo desce"), d2 = f("ou um passivo sobe"), exc = f("e as duas"), s1 = f("o dinheiro que o"), s2 = f("o dividendo que");
    const par = (x, g, cor, nome, pl, de, a, b, ta, tb) => [painel(x, 84, 570, 330, de, { cor, titulo: nome }), texto(pl, x + 285, 178, de + 0.3, { fs: 32 }), tag(a, x + 285, 250, ta, { fs: 32, cor: "#d8e6ff" }), texto("ou", x + 285, 300, tb, { fs: 28, cor: COR.suave }), tag(b, x + 285, 350, tb, { fs: 32, cor: "#ffdede" })];
    return [
      par(50, "R", R, "RECEITA", "o patrimônio líquido AUMENTA", 0, "▲ um ativo sobe", "▼ um passivo desce", r1, r2),
      par(660, "D", D, "DESPESA", "o patrimônio líquido DIMINUI", des, "▼ um ativo desce", "▲ um passivo sobe", d1, d2),
      grupo(esc, des - 0.2, [texto("o caminho escondido", 335, 454, esc, { fs: 32, cor: COR.amarelo }), figura("banco", 200, 560, 84, ban, { nome: "banco" }), figura("divida", 470, 560, 84, ban + 0.4, { nome: "dívida perdoada" }), cruz(470, 560, 50, ban + 1.1), texto("caixa: 0", 760, 530, f("não entrou"), { fs: 38 }), tag("mesmo assim, RECEITA", 960, 600, f("e mesmo assim"), { cor: R, txtCor: "#fff", fs: 36 })]),
      grupo(exc, null, [texto("a mesma exceção: negócio com o DONO não conta", 640, 462, exc, { fs: 37, fw: 900, cor: COR.amarelo }), figura("socio", 180, 590, 84, s1), texto("sócio coloca dinheiro", 430, 570, s1, { fs: 31, w: 380 }), texto("não é receita", 430, 622, f("não é receita"), { fs: 33, fw: 900, cor: "#ff8787" }), figura("maco", 760, 590, 84, s2), texto("dividendo que ele leva", 1020, 570, s2, { fs: 31, w: 380 }), texto("não é despesa", 1020, 622, f("não é despesa"), { fs: 33, fw: 900, cor: "#ff8787" })]),
    ];
  }),
  cena(5, (f) => {
    const a = f("ativo passivo"), b = f("receita e despesa"), l = f("posição onde"), m = f("desempenho como");
    return [
      titulo("Junte os cinco", 0),
      duelo({ nome: "POSIÇÃO", cor: A, ic: "foto", de: a, brilho: l, linhas: [[a + 0.2, "ativo · passivo · PL"], [f("é onde a"), "onde a empresa ESTÁ", COR.amarelo], [f("balanço"), "BALANÇO"]] }, { nome: "DESEMPENHO", cor: D, ic: "filme", de: b, brilho: m, linhas: [[b + 0.2, "receita · despesa"], [f("é como ela"), "como ela FOI", COR.amarelo], [f("D R E"), "DRE"]] }, { fs: 37, h: 440 }),
      texto("posição: onde estou · desempenho: como fui", 640, 664, l, { fs: 38, fw: 900 }),
    ];
  }),
  cena(6, (f) => {
    const re = f("a primeira é"), fi = f("a segunda é"), troca = f("a banca troca"), ex = f("e livre de erros não");
    return [
      titulo("Sem estas duas, não serve", 0, { ate: troca - 0.1 }),
      painel(50, 160, 570, 300, re, { cor: "#2b8a9e", titulo: "RELEVÂNCIA" }), texto("faz diferença na decisão", 335, 250, f("a informação faz"), { fs: 32 }), tag("prevê", 190, 325, f("ela ajuda"), { fs: 32 }), texto("ou", 335, 325, f("ou confirma"), { fs: 38, fw: 900, pisca: f("a palavra é ou"), cor: COR.amarelo }), tag("confirma", 480, 325, f("ou confirma"), { fs: 32 }), texto("uma das duas já serve", 335, 405, f("uma das duas"), { fs: 31, cor: COR.suave }),
      painel(660, 160, 570, 300, fi, { cor: "#2b8a9e", titulo: "REPRESENTAÇÃO FIDEDIGNA" }), ["completa", "neutra", "livre de erros"].map((s, i) => tag(s, 945, 262 + i * 66, f(i ? s : "completa neutra") + (i ? 0 : 0), { fs: 33, cor: "#c3fae8" })),
      titulo("A banca põe na lista:", troca, { cor: "#ff8787" }), tag("conservadora", 370, 540, f("por conservadora"), { cor: COR.vermelho, txtCor: "#fff", fs: 34, ate: ex - 0.1 }), tag("conforme as leis do país", 850, 540, f("ou por conforme"), { cor: COR.vermelho, txtCor: "#fff", fs: 34, ate: ex - 0.1 }),
      cruz(370, 540, 40, f("nenhuma das"), { ate: ex - 0.1 }), cruz(850, 540, 40, f("nenhuma das") + 0.3, { ate: ex - 0.1 }),
      recado("livre de erros não é exata em tudo: estimativa bem explicada também é fidedigna", 640, 580, 1120, ex, { fs: 34 }),
    ];
  }),
  cena(7, (f) => {
    const it = [["relatorio", "COMPARÁVEL", "ao lado de outro ano, ou de outra empresa", "comparável"], ["lupa", "VERIFICÁVEL", "pessoas diferentes chegam a um consenso", "verificável"], ["relogio", "TEMPESTIVA", "chega a tempo", "tempestiva"], ["luz", "COMPREENSÍVEL", "está clara", "compreensível"]], n = f("elas melhoram mas");
    return [
      titulo("Outras quatro: só melhoram", 0),
      lista(110, 160, 1060, it.map(([ic, a, b, q]) => [f(q), a, { ic, sub: b, cor: "#3bc9db" }]), { H: 108, fs: 34, ate: n - 0.1 }),
      grupo(n, null, [figura("luz", 360, 320, 130, n, { nome: "clara", fs: 36 }), texto("+", 560, 320, n + 0.5, { fs: 80, fw: 900 }), figura("lixo", 760, 320, 130, f("se a informação"), { nome: "nem relevante, nem fidedigna", fs: 30 }), tag("continua sem servir", 640, 580, f("estar clara"), { cor: COR.vermelho, txtCor: "#fff", fs: 44 })]),
    ];
  }),
  cena(8, (f) => {
    const veja = f("veja"), cin = f("cinco por cento vinte"), cap = f("mas o capital"), tem = f("e ela já"), cabe = f("só cabem");
    const tk = (t) => { const k = vis(t, veja, null); if (k <= 0) return; com({ a: k }, () => { const v = 90 * p(t, tem, 0.9, vaivem) + 10 * p(t, cabe, 0.9, vaivem); tanque(750, 190, 290, 400, v, 112, PL, { t, mexe: pulso(t, tem, 1) + pulso(t, cabe, 1), rotulo: v > 5 ? mil(Math.round(v)) : "" }); const q = p(t, cap, 0.5), y = 584 - (100 / 112) * 388; com({ a: q }, () => { lin([[725, y], [1065, y]], { cor: COR.vermelho, esp: 6, traco: [14, 10] }); txt("teto", 1080, y - 16, { fs: 29, fw: 900, cor: "#ff8787", a: "left" }); txt("100.000", 1080, y + 20, { fs: 29, fw: 900, cor: "#ff8787", a: "left" }); }); }); };
    return [
      titulo("A RESERVA LEGAL", 0),
      grupo(0, veja - 0.1, [tag("5% do LUCRO", 380, 320, f("cinco por cento"), { fs: 52, cor: "#8ce99a" }), texto("todo ano", 380, 400, f("cinco por cento"), { fs: 34, cor: COR.suave }), tag("até 20% do CAPITAL", 870, 320, f("em vinte"), { fs: 52, cor: "#d0bfff" }), texto("aí a reserva está cheia", 870, 400, f("em vinte"), { fs: 34, cor: COR.suave }), texto("5 é do lucro · 20 é do capital", 640, 560, f("cinco é do"), { fs: 44, fw: 900, cor: COR.amarelo })]),
      calculo(70, 180, 620, [[f("lucro de"), "lucro", 400], [cin, "5% do lucro", 20], [cap, "capital", 500], [f("então a reserva"), "teto: 20% do capital", 100], [tem, "já tem", 90], [cabe, "só cabem", 10, { total: true }]], { de: veja, fs: 35, H: 64 }), tk,
      tag("reserva do ano = 10.000", 640, 656, f("a reserva do"), { fs: 42 }),
    ];
  }),
  cena(9, (f) => {
    const L = [["foto", "BALANÇO", "O que a empresa tem hoje?", "o que a empresa", "balanço", A], ["filme", "DRE", "Deu lucro?", "deu lucro", "D R E", R], ["din", "FLUXOS DE CAIXA", "Cadê o dinheiro?", "cadê o", "fluxos de", "#2b8a3e"], ["cofre", "LUCROS OU PREJUÍZOS ACUMULADOS", "O que mudou nos lucros acumulados?", "o que mudou nos", "a de lucros", PL], ["socio", "MUTAÇÕES DO PL", "O que mudou no PL inteiro?", "e o que mudou", "a das mutações", PL], ["grafico", "VALOR ADICIONADO", "Que riqueza criou, e quem levou?", "que riqueza", "valor adicionado", "#e0a800"]];
    const lem = f("e lembre");
    return [
      titulo("Que pergunta cada uma responde?", 0, { y: 104, fs: 40 }),
      L.map(([ic, n, q, a, b, cor], i) => ficha(ic, n, q, 40 + (i % 2) * 610, 146 + Math.floor(i / 2) * 150, 590, 136, f(a), f(b), cor)),
      tag("lucro e dinheiro não são a mesma coisa", 640, 648, lem, { fs: 38 }),
    ];
  }),
  cena(10, (f) => {
    const a = f("balanço D R E"), b = f("fluxos de caixa"), es = f("só escapa"), c = f("valor adicionado"), d = f("e o balancete");
    return [
      titulo("Quem tem que fazer?", 0),
      lista(80, 176, 1120, [[a, "Balanço, DRE e lucros acumulados", { ic: "foto", cor: A, sub: "toda sociedade anônima" }], [b, "Fluxos de caixa", { ic: "din", cor: "#2b8a3e", sub: "quase toda" }], [c, "Valor adicionado", { ic: "grafico", cor: "#e0a800", sub: "só a companhia aberta" }], [d, "Balancete", { ic: "nota", cor: COR.vermelho, sub: "ninguém: não é demonstração", ok: false, em: f("ninguém") }]], { H: 124, fs: 37 }),
      tag("escapa: fechada com PL menor que 2 milhões", 880, 355, es, { fs: 27, cor: "#ffe3e3" }),
    ];
  }),
  cena(11, (f) => {
    const L = [["nota", "Quanto eu paguei?", "CUSTO HISTÓRICO", "quanto eu paguei", "custo histórico"], ["sacola", "Quanto recebo, se vender hoje?", "VALOR JUSTO", "quanto eu recebo", "valor justo"], ["maquina", "Quanto ainda vai me render?", "VALOR EM USO", "quanto ele ainda", "valor em uso"], ["merc", "Quanto gasto num igual, agora?", "CUSTO CORRENTE", "quanto eu gasto", "custo corrente"]], dois = f("dois deles");
    return [
      titulo("Quanto vale um bem? Depende da pergunta.", 0, { ate: dois - 0.1, fs: 41 }),
      L.map(([ic, q, n, a, b], i) => ficha(ic, n, q, 40 + (i % 2) * 610, 180 + Math.floor(i / 2) * 220, 590, 180, f(a), f(b), "#2b8a9e", dois - 0.1)),
      titulo("Os dois que se confundem", dois),
      duelo({ nome: "VALOR JUSTO", cor: "#2b8a9e", ic: "sacola", de: f("valor justo", 2), linhas: [[f("é preço de saída"), "preço de SAÍDA", COR.amarelo], [f("de quem vende"), "de quem vende"]] }, { nome: "CUSTO CORRENTE", cor: "#2b6cb0", ic: "merc", de: f("custo corrente", 2), linhas: [[f("é preço de entrada"), "preço de ENTRADA", COR.amarelo], [f("de quem compra"), "de quem compra"]] }, { fs: 40, h: 420 }),
    ];
  }),
  cena(12, (f) => levar(0.01 + f("para levar"), [[f("ativo é"), "Ativo é CONTROLE, não propriedade", { cor: A, ic: "carro" }], [f("posição é"), "Posição: balanço · Desempenho: DRE", { cor: D, ic: "foto" }], [f("relevante é"), "Relevante: preditiva OU confirmatória", { cor: "#3bc9db", ic: "lupa" }], [f("fidedigna é"), "Fidedigna: completa, neutra, livre de erros", { cor: "#3bc9db", ic: "relatorio" }], [f("e na hora"), "Procure a palavra trocada", { cor: COR.amarelo, ic: "livro" }]])),
];
