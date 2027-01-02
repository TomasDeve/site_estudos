// Resumo geral do caderno de Contabilidade: a matéria inteira numa aula só, um trecho por página. Cada trecho termina com o
// quadro completo na tela, para dar tempo de olhar (ou de pausar) antes do próximo.
import { balanca, bloco, com, COR, dc, GR, icone, inclina, lin, mil, p, ret, tanque, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, coluna, conta, cruz, duelo, figura, flecha, grupo, lista, painel, prateleira, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, R = GR.R.cor, D = GR.D.cor, CZ = "#5c677d", AM = COR.amarelo;

/** Caixa cheia com uma palavra de resposta. */
const cheia = (x, y, w, h, s, de, { cor, ate, fs = 36 } = {}) => (t) => { const k = vis(t, de, ate); if (k > 0) com({ a: k, x: (1 - k) * 24 }, () => { ret(x, y, w, h, { cor, r: 14 }); txt(s, x + w / 2, y + h / 2 + 1, { fs, fw: 900, ...(s.includes("\n") ? { w: w - 24 } : { max: w - 24 }), cor: cor === AM ? COR.tinta : "#fff" }); }); };
/** Linhas "isto → aquilo": [[segundo, de quê, segundo da resposta, resposta, cor, ícone]]. */
const rumo = (itens, { x = 60, y = 90, w = 1160, H = 140, fs = 38, meio = 0.52, ate } = {}) => itens.map(([a, s, b, r, cor, ic], i) => {
  const Y = y + i * H, h = H - 18, cx = x + w * meio, esq = cx - x - 42, tx = ic ? h * 0.95 : 0;
  return [painel(x, Y, esq, h, a, { ate }), ic && figura(ic, x + h * 0.56, Y + h / 2, h * 0.52, a, { ate, cor }), texto(s, x + tx + (esq - tx) / 2, Y + h / 2, a, { ate, fs, fw: 800, ...(s.includes("\n") ? { w: esq - tx - 20 } : { max: esq - tx - 24 }) }), flecha(cx - 32, Y + h / 2, cx + 26, Y + h / 2, b - 0.25, { ate, dur: 0.35 }), cheia(cx + 46, Y, x + w - cx - 46, h, r, b, { cor, ate, fs })];
});
/** Cartas em pé, lado a lado: faixa com o nome, desenho e a frase. itens = [[segundo, nome, frase, ícone, cor, segundo da frase]]. */
const cartas = (itens, { y = 90, h = 360, vao = 20, fs = 32, ate, tam } = {}) => itens.map(([a, nome, s, ic, cor, b = a], i) => {
  const n = itens.length, w = (1200 - vao * (n - 1)) / n, x = 40 + i * (w + vao), T = tam ?? Math.min(96, h * 0.25);
  return [painel(x, y, w, h, a, { ate, titulo: nome, cor, fs: 30 }), figura(ic, x + w / 2, y + 66 + T * 0.86, T, a + 0.1, { ate, cor }), texto(s, x + w / 2, y + 66 + T * 1.74 + (h - 66 - T * 1.74) / 2 - 4, b, { ate, fs, fw: 800, w: w - 30 })];
});
/** Quadrinhos em grade: faixa com o nome, ícone à esquerda e a frase. */
const grade = (itens, { y = 78, h = 240, cols = 3, vao = 16, fs = 29, ate } = {}) => itens.map(([a, nome, s, ic, cor], i) => {
  const w = (1200 - vao * (cols - 1)) / cols, x = 40 + (i % cols) * (w + vao), Y = y + Math.floor(i / cols) * (h + vao);
  return [painel(x, Y, w, h, a, { ate, titulo: nome, cor, fs: 29 }), figura(ic, x + 74, Y + 52 + (h - 52) / 2, 70, a + 0.1, { ate, cor }), texto(s, x + 136 + (w - 146) / 2, Y + 52 + (h - 52) / 2, a + 0.2, { ate, fs, fw: 800, w: w - 154 })];
});

export const cenas = [
  // a ideia
  cena(0, (f) => {
    const g = f("guarde uma"), a = f("de um lado"), b = f("do outro"), c = f("tudo daqui");
    return [
      grupo(0, g - 0.1, [figura("livro", 640, 300, 150, 0.2), texto("CONTABILIDADE", 640, 500, 0.3, { fs: 84, fw: 900, cor: AM }), texto("a matéria inteira, de uma vez", 640, 590, f("de uma vez"), { fs: 42 })]),
      titulo("Uma ideia só", g, { ate: c - 0.1 }),
      painel(50, 160, 560, 400, a, { titulo: "O QUE A EMPRESA TEM", cor: A, fs: 34 }), figura("din", 170, 360, 84, a + 0.2), figura("merc", 330, 360, 84, a + 0.4), figura("carro", 490, 360, 84, a + 0.6), texto("ATIVO", 330, 500, a + 0.4, { fs: 46, fw: 900, cor: "#8fb6ff" }),
      painel(670, 160, 560, 400, b, { titulo: "DE ONDE VEIO O DINHEIRO", cor: P, fs: 34 }), figura("banco", 820, 360, 84, b + 0.3), texto("PASSIVO", 820, 500, b + 0.3, { fs: 42, fw: 900, cor: "#ff9b9b" }), figura("socio", 1080, 360, 84, b + 0.7), texto("PL", 1080, 500, b + 0.7, { fs: 42, fw: 900, cor: "#cfa9f5" }),
      tag("=", 640, 360, b + 0.3, { fs: 50 }), tag("tudo daqui para a frente sai desta igualdade", 640, 638, c, { fs: 38 }),
    ];
  }),
  // 1. conceitos e princípios
  cena(1, (f) => {
    const tec = f("são quatro técnicas"), pr = f("agora os princípios"), x = f("e desconfie");
    return [
      grupo(0, tec - 0.1, lista(90, 82, 1100, [
        [f("a contabilidade é"), "Ciência SOCIAL APLICADA", { ic: "curso", cor: AM }], [f("o objeto"), "Objeto: o PATRIMÔNIO, não a azienda", { ic: "cofre", cor: PL }], [f("a finalidade"), "Finalidade: INFORMAR para alguém decidir", { ic: "relatorio", cor: R }],
        [f("registrar e"), "Registrar e controlar: só FUNÇÕES", { ic: "caneta", cor: CZ }], [f("os usuários"), "Usuários: internos E externos", { ic: "socio", cor: A }], [f("e ela serve"), "Qualquer entidade que tenha patrimônio", { ic: "igreja", cor: D }],
      ], { H: 102, fs: 38 })),
      grupo(tec, pr - 0.1, [titulo("Quatro TÉCNICAS", tec), cartas([[f("a escrituração"), "ESCRITURAÇÃO", "registra", "livro", A, f("registra")], [f("as demonstrações"), "DEMONSTRAÇÕES", "mostram", "relatorio", R, f("mostram")], [f("a análise"), "ANÁLISE", "interpreta", "grafico", PL, f("interpreta")], [f("a auditoria"), "AUDITORIA", "confere", "lupa", D, f("confere")]], { y: 180, h: 420, fs: 42, tam: 110 })]),
      grupo(pr, null, [
        titulo("Os PRINCÍPIOS", pr, { ate: f("entidade o") - 0.05, y: 340, fs: 70 }),
        grade([[f("entidade o"), "ENTIDADE", "dinheiro do dono não se mistura", "socio", A], [f("continuidade"), "CONTINUIDADE", "vai seguir funcionando", "predio", R], [f("oportunidade"), "OPORTUNIDADE", "informação completa e na hora", "relogio", "#0c8599"], [f("valor original"), "VALOR ORIGINAL", "entra pelo que custou", "nota", CZ], [f("competência"), "COMPETÊNCIA", "registra quando acontece", "folhinha", D], [f("prudência"), "PRUDÊNCIA", "na dúvida, o PL menor", "escudo", PL]]),
        texto("desconfie de:", 190, 642, x, { fs: 34, fw: 900, cor: "#ff8787" }), [["todos", f("todos"), 390], ["só", f("só"), 540], ["sempre", f("sempre"), 690], ["a qualquer tempo", f("a qualquer"), 960]].map(([s, q, xx]) => tag(s, xx, 642, q, { fs: 34, cor: "#ffc9c9" })),
      ]),
    ];
  }),
  // 2. patrimônio e situação líquida
  cena(2, (f) => {
    const eq = f("ativo é igual"), a = f("ativo são"), b = f("passivo são"), c = f("patrimônio líquido é"), cj = f("patrimônio é o"), df = f("patrimônio líquido é a"), m = f("ativo maior"), n = f("iguais"), g = f("ativo menor"), pd = f("é o passivo a"), s = f("e cuidado"), a5 = f("ativo de quinhentos"), l2 = f("patrimônio líquido de"), p5 = f("o passivo é");
    const sit = (i, t0, nome, cor, va, vp, rel) => { const x = 40 + i * 407, px = 3; return [painel(x, 90, 386, 500, t0, { titulo: nome, cor, fs: 32 }), coluna(x + 110, 510, 140, px, [{ g: "A", nome: "Ativo", mov: [[t0, va]], rot: null }], { de: t0, fs: 27 }), coluna(x + 272, 510, 140, px, [{ g: "P", nome: "Passivo", mov: [[t0, vp]], rot: null }, ...(va > vp ? [{ g: "PL", nome: "PL", mov: [[t0 + 0.3, va - vp]], rot: null }] : [])], { de: t0, fs: 27 }), texto(rel, x + 193, 552, t0 + 0.2, { fs: 31, fw: 800, max: 370 })]; };
    return [
      grupo(0, m - 0.1, [
        titulo("ATIVO = PASSIVO + PL", eq, { fs: 56 }), coluna(200, 570, 300, 3.9, [{ g: "A", nome: "ATIVO", mov: [[f("ativo"), 100]], rot: null }], { de: eq, fs: 42 }), coluna(520, 570, 300, 3.9, [{ g: "P", nome: "PASSIVO", mov: [[f("passivo"), 60]], rot: null }, { g: "PL", nome: "PL", mov: [[f("mais"), 38.9]], rot: null }], { de: f("passivo"), fs: 42 }),
        lista(710, 180, 530, [[a, "bens e direitos", { cor: A, ic: "merc" }], [b, "obrigações", { cor: P, ic: "divida", sub: "capital de TERCEIROS" }], [c, "o que sobra", { cor: PL, ic: "socio", sub: "capital PRÓPRIO" }]], { H: 134, fs: 36, foco: false }),
        cheia(50, 604, 570, 84, "PATRIMÔNIO = o conjunto", cj, { cor: AM, fs: 36 }), cheia(660, 604, 570, 84, "PL = a diferença", df, { cor: PL, fs: 36 }),
      ]),
      grupo(m, s - 0.1, [sit(0, m, "POSITIVA", COR.verde, 100, 60, "Ativo maior que Passivo"), sit(1, n, "NULA", CZ, 90, 90, "Ativo igual ao Passivo"), sit(2, g, "NEGATIVA", COR.vermelho, 60, 100, "Ativo menor que Passivo"), tag("passivo a descoberto", 1047, 642, pd, { fs: 36, cor: "#ffc9c9" })]),
      grupo(s, null, [
        titulo("Cuidado com o SINAL", s, { cor: "#ff8787" }), calculo(50, 200, 620, [[a5, "Ativo", "500"], [l2, "PL", "− 20", { cor: "#cfa9f5" }], [p5, "Passivo", "520", { total: true }]], { de: a5, fs: 44, H: 104 }),
        coluna(850, 590, 210, 0.75, [{ g: "A", nome: "Ativo", mov: [[a5, 500]], rot: "500" }], { de: a5, fs: 30 }), coluna(1090, 590, 210, 0.75, [{ g: "P", nome: "Passivo", mov: [[p5, 520]], rot: "520" }], { de: p5, fs: 30 }), texto("faltam 20", 850, 186, p5 + 0.5, { fs: 32, cor: "#cfa9f5", fw: 900 }), texto("PL negativo: o passivo é MAIOR que o ativo", 640, 656, p5 + 0.6, { fs: 36, fw: 800 }),
      ]),
    ];
  }),
  // 3. atos e fatos
  cena(3, (f) => {
    const q1 = f("o patrimônio mudou"), at = f("é ato"), ex = f("assinar"), ft = f("se mudou"), q2 = f("e o patrimônio líquido"), so = f("foi só troca"), pm = f("permutativo"), st = f("mudou sem troca"), ct = f("mudou com troca");
    const cols = [[at, "ATO", CZ, [[ex, "assinar"], [ex + 0.3, "um contrato"]]], [pm, "PERMUTATIVO", A, [[f("comprar"), "comprar"], [f("pagar uma"), "pagar uma dívida"], [f("receber de"), "receber de cliente"]]], [f("modificativo"), "MODIFICATIVO", D, [[f("a receita"), "receita ▲", "#8ce99a"], [f("a despesa"), "despesa ▼", "#ff9b9b"], [f("o dinheiro que"), "sócio coloca ▲", "#8ce99a"]]], [f("misto"), "MISTO", PL, [[f("pagou com juros"), "pagou juros ▼", "#ff9b9b"], [f("pagou com desconto"), "teve desconto ▲", "#8ce99a"], [f("vendeu com"), "vendeu com lucro ▲", "#8ce99a"]]]], X = (i) => 183 + i * 304.7;
    return [
      recado("O PATRIMÔNIO mudou?", 275, 122, 470, q1, { fs: 35, h: 84 }), recado("E o PATRIMÔNIO LÍQUIDO mudou?", 945, 122, 590, q2, { fs: 31, h: 84, cor: PL }), flecha(518, 122, 636, 122, ft), texto("sim: é FATO", 580, 88, ft, { fs: 23, fw: 900, cor: AM, max: 128 }),
      flecha(183, 166, 183, 226, f("se não mudou é")), tag("não", 183, 262, f("se não mudou é"), { fs: 30, cor: "#dfe3ec" }),
      [[1, so, "não: só troca", 780], [2, st, "sim, sem troca", 900], [3, ct, "sim, com troca", 1060]].map(([i, q, s, de]) => [flecha(de, 166, X(i), 226, q), tag(s, X(i), 262, q, { fs: 30, cor: "#dfe3ec" })]),
      cols.map(([t0, nome, cor, ls], i) => [painel(X(i) - 143, 300, 286, 320, t0, { titulo: nome, cor, fs: 29 }), ls.map(([q, s, c], j) => texto(s, X(i), 404 + j * 76, q, { fs: 31, fw: 800, cor: c, max: 268 }))]), figura("contrato", 183, 548, 50, ex),
      [[0, "patrimônio parado", at], [1, "PL parado", pm], [2, "PL muda", st + 0.5], [3, "troca + PL muda", ct + 0.5]].map(([i, s, q]) => texto(s, X(i), 656, q, { fs: 30, fw: 800, cor: COR.suave, max: 286 })),
    ];
  }),
  // 4. contas
  cena(4, (f) => {
    const d = f("débito é"), c = f("crédito é"), cr = f("e cada conta"), rd = f("a redutora troca"), pg = f("pagou antes"), pl = f("o plano de");
    return [
      grupo(0, rd - 0.1, [
        painel(50, 84, 580, 510, d, { titulo: "DÉBITO", cor: "#1864ab", fs: 34 }), texto("para ONDE FOI", 340, 180, d + 0.3, { fs: 44, fw: 900, cor: AM }), painel(650, 84, 580, 510, c, { titulo: "CRÉDITO", cor: "#862e9c", fs: 34 }), texto("de ONDE VEIO", 940, 180, c + 0.3, { fs: 44, fw: 900, cor: AM }),
        [["A", "ATIVO", f("ativo custo")], ["D", "CUSTO", f("custo")], ["D", "DESPESA", f("e despesa")]].map(([g, s, q], i) => conta(160, 236 + i * 112, g, s, { w: 360, h: 88, de: q, semValor: true, fs: 36 })), [["P", "PASSIVO", f("passivo patrimônio")], ["PL", "PATRIMÔNIO LÍQUIDO", f("patrimônio líquido")], ["R", "RECEITA", f("e receita")]].map(([g, s, q], i) => conta(760, 236 + i * 112, g, s, { w: 360, h: 88, de: q, semValor: true, fs: 32 })),
        tag("cada conta cresce do lado onde mora", 640, 650, cr, { fs: 40 }),
      ]),
      grupo(rd, pg - 0.1, [
        titulo("REDUTORA: troca de lado", rd),
        [[f("no ativo"), "no ATIVO", A, "é CREDORA", f("ela é credora"), [[f("depreciação acumulada"), "depreciação acumulada"], [f("e perdas"), "perdas estimadas"]]], [f("no passivo"), "no PASSIVO", P, "é DEVEDORA", f("é devedora"), [[f("juros a"), "juros a transcorrer"]]], [f("no patrimônio"), "no PL", PL, "é DEVEDORA", f("também é"), [[f("capital a"), "capital a integralizar"], [f("prejuízos"), "prejuízos acumulados"], [f("e ações"), "ações em tesouraria"]]]].map(([t0, nome, cor, s, q, ls], i) => { const x = 40 + i * 407; return [painel(x, 170, 386, 500, t0, { titulo: nome, cor, fs: 34 }), texto(s, x + 193, 274, q, { fs: 46, fw: 900, cor: AM }), ls.map(([k, l], j) => cheia(x + 16, 340 + j * 104, 354, 84, l, k, { cor: "#34405f", fs: 31 }))]; }),
      ]),
      grupo(pg, pl - 0.1, rumo([[pg, "Pagou antes", f("tem ativo"), "ATIVO", A, "din"], [f("recebeu antes"), "Recebeu antes", f("tem passivo"), "PASSIVO", P, "receber"], [f("imposto a"), "Imposto a RECUPERAR", f("ativo", 4), "ATIVO", A, "fisco"], [f("a recolher"), "Imposto a RECOLHER", f("passivo", 4), "PASSIVO", P, "fisco"]], { y: 96, H: 146, fs: 42 })),
      grupo(pl, null, lista(90, 96, 1100, [[pl, "PLANO DE CONTAS", { ic: "livro", cor: AM, sub: "a lista + a função + o funcionamento" }], [f("o elenco"), "ELENCO: só a lista", { ic: "relatorio", cor: CZ }], [f("a conta sintética"), "SINTÉTICA: só soma", { ic: "maco", cor: A }], [f("o lançamento vai"), "ANALÍTICA: recebe o lançamento", { ic: "caneta", cor: R }]], { H: 146, fs: 44, foco: false })),
    ];
  }),
  // 5. lançamentos, livros e correções
  cena(5, (f) => {
    const tot = f("o total dos débitos"), fo = f("nas fórmulas"), co = f("para consertar"), di = f("o diário"), ra = f("o razão"), nf = f("nenhum dos"), ex = f("formalidade"), it = f("intrínseca");
    const form = (i, t0, n, d, c) => (t) => { const k = vis(t, t0); if (k <= 0) return; const y = 216 + i * 118; com({ a: k, x: (1 - k) * -24 }, () => { ret(120, y, 1040, 102, { cor: COR.painel, borda: COR.linha, r: 16 }); txt(`${n}ª fórmula`, 300, y + 52, { fs: 42, fw: 900, cor: AM }); [[d, "D", 660], [c, "C", 960]].forEach(([q, l, x]) => { for (let j = 0; j < q; j++) dc(l, x + (j - (q - 1) / 2) * 74, y + 51, 29); }); }); };
    return [
      grupo(0, co - 0.1, [
        titulo("PARTIDAS DOBRADAS", 0.01 + f("partidas")), texto("total dos DÉBITOS = total dos CRÉDITOS", 640, 172, tot, { fs: 40, fw: 800 }),
        (t) => { const k = vis(t, tot, fo); if (k > 0) com({ a: k }, () => { const [a, b, c, d] = balanca(640, 640, 0, { luz: 1, s: 1.05 }); bloco(a - 120, b - 160, 240, 160, "A", "débitos", "100", { fs: 32 }); bloco(c - 120, d - 160, 240, 160, "P", "créditos", "100", { fs: 32 }); }); },
        form(0, f("um débito e um"), 1, 1, 1), form(1, f("um débito e vários"), 2, 1, 3), form(2, f("vários débitos"), 3, 3, 1), form(3, f("vários dos"), 4, 3, 3),
      ]),
      grupo(co, di - 0.1, [titulo("O que está ERRADO?", co), rumo([[f("tudo"), "tudo", f("estorno"), "ESTORNO", P, "lixo"], [f("a conta"), "a conta", f("transferência"), "TRANSFERÊNCIA", A, "caneta"], [f("o valor"), "o valor", f("complementação"), "COMPLEMENTAÇÃO", R, "moeda"]], { y: 180, H: 166, fs: 44, meio: 0.44 })]),
      grupo(di, null, [
        duelo({ nome: "DIÁRIO", cor: A, ic: "folhinha", de: di, linhas: [[di + 0.5, "por DATA"]] }, { nome: "RAZÃO", cor: R, ic: "livro", de: ra, linhas: [[ra + 0.5, "por CONTA"]] }, { y: 80, h: 300, fs: 46 }), tag("nenhum dos dois é facultativo", 640, 420, nf, { fs: 34 }),
        painel(50, 466, 570, 218, ex, { titulo: "EXTRÍNSECA: a de fora", cor: CZ, fs: 31 }), texto("folhas numeradas", 335, 566, f("como as folhas"), { fs: 35, fw: 800 }), texto("encadernação", 335, 628, f("e a encadernação"), { fs: 35, fw: 800 }), painel(660, 466, 570, 218, it, { titulo: "INTRÍNSECA: a de dentro", cor: PL, fs: 31 }), texto("ordem de data", 945, 566, f("como a ordem"), { fs: 35, fw: 800 }), texto("texto sem rasura", 945, 628, f("e o texto"), { fs: 35, fw: 800 }),
      ]),
    ];
  }),
  // 6. competência e caixa
  cena(6, (f) => {
    const a = f("a competência"), b = f("o caixa"), bd = f("o balanço"), pa = f("paguei antes"), e = f("e a conta"), sg = f("um seguro"), m = f("dá mil"), o = f("de outubro"), n = f("os outros");
    const c = calendario(40, 270, 1200, ["OUT", "NOV", "DEZ", "JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET"], f("por doze"), { h: 120, aceso: [...[0, 1, 2].map((i) => [i, o + i * 0.35, null, D]), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [i, n + (i - 3) * 0.12, null, A])] });
    return [
      grupo(0, pa - 0.1, [duelo({ nome: "COMPETÊNCIA", cor: A, ic: "folhinha", de: a, linhas: [[a + 0.6, "quando o FATO"], [a + 0.9, "acontece"]] }, { nome: "CAIXA", cor: R, ic: "din", de: b, linhas: [[b + 0.6, "quando o DINHEIRO"], [b + 0.9, "anda"]] }, { y: 90, h: 440, fs: 46 }), tag("Balanço e DRE usam a COMPETÊNCIA", 640, 620, bd, { fs: 44 })]),
      grupo(pa, e - 0.1, rumo([[pa, "Paguei antes", f("ativo"), "direito: ATIVO", A, "din"], [f("usei e"), "Usei e não paguei", f("passivo"), "devo: PASSIVO", P, "luz"], [f("recebi antes"), "Recebi antes", f("passivo", 2), "devo a entrega: PASSIVO", P, "receber"], [f("entreguei"), "Entreguei e\nnão recebi", f("ativo", 2), "direito: ATIVO", A, "caminhao"]], { y: 96, H: 146, fs: 40 })),
      grupo(e, null, [
        titulo("A conta que mais cai", e, { ate: sg - 0.1, y: 340, fs: 64 }), titulo("Seguro de 12.000, pago em 1º de outubro", sg), texto("1.000 por mês", 640, 196, m, { fs: 44, fw: 900 }), c.peca, Array.from({ length: 12 }, (_, i) => texto("1.000", c.x(i), 420, m + 0.2 + i * 0.05, { fs: 25, fw: 800, cor: COR.suave })),
        cheia(40, 470, 3 * c.w + 20, 150, "DESPESA\n3.000", f("três mil"), { cor: D, fs: 42 }), cheia(c.x(3) - c.w / 2, 470, 9 * c.w + 80, 150, "ainda no ATIVO: 9.000", n + 0.4, { cor: A, fs: 50 }), texto("até 31/12", 40 + (3 * c.w + 20) / 2, 656, f("três mil") + 0.3, { fs: 30, cor: COR.suave }),
      ]),
    ];
  }),
  // 7. juros, descontos e câmbio
  cena(7, (f) => {
    const a = f("o principal"), so = f("só a diferença"), d4 = f("devia quarenta"), p4 = f("pagou quarenta"), pe = f("a perda"), no = f("no nome"), dc2 = f("o desconto comercial"), fi = f("o financeiro"), jt = f("juros a transcorrer"), du = f("duplicata"), dl = f("e no dólar");
    return [
      grupo(0, no - 0.1, [
        titulo("O principal é TROCA", a), texto("só a DIFERENÇA mexe no patrimônio líquido", 640, 176, so, { fs: 38, fw: 800 }),
        (t) => { const k = vis(t, d4), q = p(t, p4, 0.6, vaivem), u = 26.5; if (k > 0) com({ a: k }, () => { txt("devia", 74, 262, { fs: 32, a: "left", cor: COR.suave }); ret(70, 288, 40 * u, 92, { cor: P, r: 10 }); txt("40.000", 70 + 20 * u, 335, { fs: 46, fw: 900 }); com({ a: q }, () => { txt("pagou", 74, 426, { fs: 32, a: "left", cor: COR.suave }); ret(70, 452, 40 * u, 92, { cor: CZ, r: 10 }); ret(72 + 40 * u, 452, u, 92, { cor: D, r: 5 }); txt("40.000 é troca", 70 + 20 * u, 499, { fs: 42, fw: 900 }); }); }); },
        texto("41.000", 1130, 426, p4 + 0.4, { fs: 34, fw: 900 }), flecha(1145, 650, 1145, 560, pe, { cor: D }), tag("PERDA: 1.000", 940, 646, pe, { cor: D, txtCor: "#fff", fs: 44 }),
      ]),
      grupo(no, dc2 - 0.1, [titulo("ATIVO no nome = a meu FAVOR", no), rumo([[f("juros ativos"), "Juros ATIVOS", f("receita"), "RECEITA", R, "juros"], [f("juros passivos"), "Juros PASSIVOS", f("despesa"), "DESPESA", D, "juros"], [f("desconto obtido"), "Desconto OBTIDO", f("receita", 2), "RECEITA", R, "din"], [f("desconto concedido"), "Desconto CONCEDIDO", f("despesa", 2), "DESPESA", D, "din"]], { y: 164, H: 132, fs: 40, meio: 0.56 })]),
      grupo(dc2, jt - 0.1, duelo({ nome: "DESCONTO COMERCIAL", cor: A, ic: "nota", de: dc2, linhas: [[f("é dado na"), "na hora da venda"], [f("e diminui"), "diminui a RECEITA BRUTA", AM]] }, { nome: "DESCONTO FINANCEIRO", cor: D, ic: "relogio", de: fi, linhas: [[f("depende de"), "depende de pagar antes"], [f("e é despesa"), "é DESPESA", AM]] }, { y: 110, h: 520, fs: 42 })),
      grupo(jt, null, [
        lista(70, 84, 1140, [[jt, "JUROS A TRANSCORRER: ainda não aconteceram", { ic: "juros", cor: P, sub: "diminuem o PASSIVO e viram despesa com o tempo" }], [du, "DUPLICATA DESCONTADA: empréstimo", { ic: "banco", cor: P, sub: "fica no PASSIVO" }]], { H: 158, fs: 40, foco: false }),
        rumo([[f("a dívida que"), "dívida em dólar cresce", f("é despesa", 2), "DESPESA", D, "dolar"], [f("o direito que"), "direito em dólar cresce", f("é receita"), "RECEITA", R, "dolar"]], { x: 70, y: 412, w: 1140, H: 146, fs: 36, meio: 0.6 }),
      ]),
    ];
  }),
  // 8. compras, vendas e tributos
  cena(8, (f) => {
    const a = f("o custo da compra"), cm = f("c m v"), ei = f("estoque inicial"), cp = f("mais compras"), ef = f("menos estoque"), v = f("a venda tem"), ic = f("o i c m s"), es = f("e o estoque");
    return [
      grupo(0, cm - 0.1, [
        calculo(40, 110, 500, [[f("é o preço"), "preço", ""], [f("menos o imposto"), "− imposto que VOLTA", "", { cor: "#ff8787" }], [f("mais o frete"), "+ frete que TRAZ", "", { cor: "#ffc078" }], [f("mais o frete") + 0.9, "= CUSTO DA COMPRA", "", { total: true }]], { de: a, fs: 38, H: 118 }),
        rumo([[f("i c m s"), "ICMS", f("volta"), "volta: FORA", A, "fisco"], [f("i p i"), "IPI (só revende)", f("não volta"), "não volta: ENTRA", D, "fisco"], [f("frete que traz é"), "frete que TRAZ", f("é custo"), "CUSTO", A, "caminhao"], [f("frete que leva"), "frete que LEVA", f("é despesa"), "DESPESA", D, "caminhao"]], { x: 560, y: 96, w: 690, H: 146, fs: 30, meio: 0.56 }),
      ]),
      grupo(cm, v - 0.1, [titulo("CMV: o que saiu da prateleira", cm), prateleira(70, 620, 460, { de: cm, cabem: 12, porFila: 4, mov: [[ei, 4], [cp, 8], [ef + 0.6, -8]] }), calculo(600, 190, 630, [[ei, "estoque INICIAL", ""], [cp, "+ compras", ""], [ef, "− estoque FINAL", "", { cor: "#ff8787" }], [ef + 1, "= CMV", "", { total: true }]], { fs: 44, H: 106 })]),
      grupo(v, null, [
        titulo("A venda em TRÊS passos", v, { ate: f("a receita pelo") - 0.05, y: 340, fs: 60 }),
        cartas([[f("a receita pelo"), "1. RECEITA", "pelo preço cheio", "din", R], [f("o custo pelo"), "2. CUSTO", "pelo que saiu da prateleira", "merc", D], [f("e o imposto"), "3. IMPOSTO", "diminui a receita", "fisco", P]], { y: 82, h: 320, fs: 33 }),
        lista(40, 424, 1200, [[ic, "ICMS do mês = o das VENDAS − o das COMPRAS", { ic: "fisco", cor: AM }], [es, "ESTOQUE: sempre pelo MENOR", { ic: "merc", cor: R, sub: "o custo ou o valor realizável líquido" }]], { H: 138, fs: 42, foco: false }),
      ]),
    ];
  }),
  // 9. folha, provisões e perdas
  cena(9, (f) => {
    const a = f("a despesa da"), de = f("o desconto do"), ad = f("e o adiantamento"), fe = f("férias e"), pr = f("agora o processo"), pv = f("provisão é"), pe = f("já a perda"), la = f("lance só"), q = f("e quando o");
    return [
      grupo(0, fe - 0.1, [
        calculo(40, 110, 590, [[f("é o salário"), "salário BRUTO", ""], [f("i n s s"), "+ INSS patronal", "", { cor: "#ffc078" }], [f("e f g t s"), "+ FGTS", "", { cor: "#ffc078" }], [f("e f g t s") + 0.9, "= DESPESA DA FOLHA", "", { total: true }]], { de: a, fs: 42, H: 118 }), texto("o que sai do bolso da EMPRESA", 335, 650, f("mais o que"), { fs: 32, cor: "#ffc078" }),
        painel(660, 110, 580, 250, de, { titulo: "DESCONTO DO EMPREGADO", cor: P }), texto("não é despesa nova", 950, 222, f("não é despesa"), { fs: 38, fw: 900 }), texto("só muda para quem se deve", 950, 296, f("só muda"), { fs: 36, fw: 700, cor: AM }), painel(660, 384, 580, 226, ad, { titulo: "ADIANTAMENTO", cor: A }), texto("só diminui o que falta pagar", 950, 520, f("só diminui"), { fs: 38, fw: 900 }),
      ]),
      grupo(fe, pr - 0.1, [titulo("Nascem um pouquinho TODO MÊS", f("nascem")), cartas([[f("e décimo"), "13º SALÁRIO", "1/12 por mês", "din", P, f("um doze")], [fe, "FÉRIAS", "1/12 por mês", "folhinha", P, f("um doze")]], { y: 170, h: 440, fs: 46, tam: 110 }), tag("+ um terço", 945, 652, f("some mais"), { fs: 38 })]),
      grupo(pr, pe - 0.1, [titulo("Processo na justiça: qual a chance de PERDER?", pr, { fs: 40 }), rumo([[f("perda provável"), "PROVÁVEL", f("registra a"), "registra a PROVISÃO", P, "martelo"], [f("possível"), "POSSÍVEL", f("só nota"), "só NOTA EXPLICATIVA", "#b08900", "nota"], [f("remota"), "REMOTA", f("não faz"), "não faz NADA", CZ, "lixo"]], { y: 166, H: 142, fs: 42, meio: 0.42 }), recado("PROVISÃO: passivo de PRAZO ou de VALOR incertos", 640, 644, 1160, pv, { fs: 40, h: 84 })]),
      grupo(pe, null, [
        titulo("PERDA ESTIMADA com clientes", pe), conta(50, 190, "A", "Clientes", { w: 340, h: 140, ic: "receber", de: pe, semValor: true, fs: 34 }), texto("−", 425, 260, pe + 0.3, { fs: 64, fw: 900 }), conta(460, 190, "A", "Perda estimada", { w: 360, h: 140, ic: "calote", red: true, de: pe + 0.4, semValor: true, fs: 30 }), texto("=", 855, 260, pe + 0.6, { fs: 64, fw: 900 }), conta(890, 190, "A", "Líquido", { w: 340, h: 140, ic: "moeda", de: pe + 0.7, semValor: true, fs: 34 }),
        lista(90, 376, 1100, [[f("diminui o ativo"), "Fica no ATIVO, diminuindo os clientes", { ic: "cofre", cor: A }], [la, "Lance só o que FALTA", { ic: "moeda", cor: AM }], [q, "Cliente quebrou: NENHUMA despesa nova", { ic: "calote", cor: R }]], { H: 106, fs: 40, foco: false }),
      ]),
    ];
  }),
  // 10. depreciação e venda de bens
  cena(10, (f) => {
    const a = f("custo menos"), tr = f("tire o"), co = f("e conte"), vc = f("o custo menos"), ve = f("na venda"), to = f("o que se toca");
    return [
      grupo(0, to - 0.1, [
        painel(40, 82, 1200, 142, a, { titulo: "DEPRECIAÇÃO POR ANO", cor: D }), texto("(custo − valor residual) ÷ vida útil", 640, 180, a + 0.2, { fs: 50, fw: 900 }), tag("tire o residual ANTES", 320, 268, tr, { fs: 34 }), tag("conte desde que ficou PRONTO", 920, 268, co, { fs: 34 }),
        painel(40, 318, 1200, 142, vc, { titulo: "VALOR CONTÁBIL", cor: A }), texto("custo − depreciação acumulada", 640, 416, vc + 0.3, { fs: 50, fw: 900 }),
        texto("na venda, compare o preço com o valor contábil", 640, 506, ve, { fs: 38, fw: 800, cor: AM }), cheia(40, 550, 590, 120, "preço maior: GANHO", f("maior"), { cor: R, fs: 44 }), cheia(650, 550, 590, 120, "preço menor: PERDA", f("menor"), { cor: P, fs: 44 }),
      ]),
      grupo(to, null, [
        cartas([[to, "DEPRECIA", "o que se TOCA", "maquina", D, to], [f("o que não se"), "AMORTIZA", "não se toca e tem PRAZO", "pc", PL, f("o que não se")], [f("o que vem"), "EXAUSTÃO", "vem da NATUREZA", "mina", "#0c8599", f("o que vem")]], { y: 82, h: 306, fs: 34 }),
        lista(90, 408, 1100, [[f("terreno"), "TERRENO não deprecia", { ic: "terreno", cor: CZ, ok: false }], [f("goodwill"), "GOODWILL não amortiza: teste todo ano", { ic: "marca", cor: CZ, ok: false }], [f("e máquina"), "MÁQUINA PARADA continua depreciando", { ic: "maquina", cor: D, ok: true }]], { H: 96, fs: 38, foco: false }),
      ]),
    ];
  }),
  // 11. balancete
  cena(11, (f) => {
    const a = f("o balancete é"), rz = f("e os saldos"), ac = f("ele acusa"), pd = f("nesses a balança pende"), na = f("ele não acusa"), rt = f("nesses a balança fica"), ab = f("aberto tem"), fc = f("fechado só"), d2 = f("duas colunas"), nd = f("e ele não é");
    const col = (x, t0, nome, cor, ls, brilho) => [painel(x, 372, 580, 318, t0, { titulo: nome, cor, fs: 31, brilho }), ls.map(([q, s], j) => texto(s, x + 290, 460 + j * (ls.length > 3 ? 62 : 76), q, { fs: 36, fw: 800 }))];
    return [
      grupo(0, ab - 0.1, [
        (t) => { const k = vis(t, a); if (k <= 0) return; com({ a: k }, () => { const ang = inclina(t, [[pd, 9], [na, 0]]), torto = p(t, pd, 0.4) * (1 - p(t, na, 0.4)), [x1, y1, x2, y2] = balanca(640, 340, ang, { s: 0.82, luz: torto > 0.5 ? -1 : 1 }); bloco(x1 - 95, y1 - 92 - 30 * torto, 190, 92 + 30 * torto, "A", "devedores", undefined, { fs: 27 }); bloco(x2 - 95, y2 - 92 + 30 * torto, 190, 92 - 30 * torto, "P", "credores", undefined, { fs: 27 }); }); },
        texto("só vê se os dois lados ficaram IGUAIS", 640, 92, f("ele só vê"), { fs: 34, fw: 800, cor: AM }), figura("livro", 1140, 160, 56, rz), texto("os saldos vêm\ndo RAZÃO", 1140, 256, rz, { fs: 28, fw: 800, w: 240 }),
        col(40, ac, "ACUSA: a balança pende", COR.vermelho, [[f("valor diferente"), "valor diferente"], [f("lado esquecido"), "um lado esquecido"], [f("e coluna"), "coluna trocada"]], pd), col(660, na, "NÃO ACUSA: fica reta", COR.verde, [[f("conta errada"), "conta errada"], [f("lançamento esquecido"), "lançamento esquecido inteiro"], [f("lançamento em"), "lançamento em dobro"], [f("nem os lados"), "lados invertidos"]], rt),
      ]),
      grupo(ab, null, [
        duelo({ nome: "ABERTO", cor: D, de: ab, linhas: [[ab + 0.4, "tem contas de RESULTADO"]] }, { nome: "FECHADO", cor: A, de: fc, linhas: [[fc + 0.4, "só contas PATRIMONIAIS"]] }, { y: 82, h: 150, fs: 38 }),
        rumo([[d2, "2 colunas", f("mostram só"), "só o saldo", CZ], [f("quatro e"), "4 e 6 colunas", f("mostram também"), "+ o movimento", A], [f("oito"), "8 colunas", f("trazem ainda"), "+ o SALDO do movimento", R]], { y: 262, H: 116, fs: 40, meio: 0.4 }), tag("NÃO é demonstração contábil", 640, 656, nd, { fs: 42, cor: "#ffc9c9" }),
      ]),
    ];
  }),
  // 12. balanço
  cena(12, (f) => {
    const a = f("o balanço é"), ci = f("no ativo o"), gv = f("depois quatro"), ol = f("olhe o"), em = f("empréstimo para"), ps = f("no passivo"), pl = f("no patrimônio líquido"), eq = f("e a equivalência"), t3 = f("tenho trinta"), lu = f("e ela lucrou"), r3 = f("trinta de receita"), dv = f("o dividendo");
    return [
      grupo(0, ol - 0.1, [
        figura("foto", 100, 124, 62, a), texto("A FOTO DE UM DIA", 180, 124, a, { fs: 42, fw: 900, cor: AM, a: "left" }), cheia(640, 84, 590, 96, "CIRCULANTE: até 12 meses", ci, { cor: A, fs: 38 }), texto("NÃO CIRCULANTE: quatro gavetas", 640, 218, gv, { fs: 34, fw: 900, cor: COR.suave }),
        rumo([[f("vou receber"), "vou RECEBER", f("realizável a"), "REALIZÁVEL A LONGO PRAZO", A, "receber"], [f("investi"), "INVESTI", f("investimentos"), "INVESTIMENTOS", A, "acao"], [f("uso"), "USO", f("imobilizado"), "IMOBILIZADO", A, "maquina"], [f("não toco"), "NÃO TOCO", f("intangível"), "INTANGÍVEL", A, "marca"]], { y: 250, H: 112, fs: 38, meio: 0.42 }),
      ]),
      grupo(ol, ps - 0.1, [
        titulo("O que a empresa FAZ com o bem?", ol), cartas([[f("carro para"), "PARA VENDER", "ESTOQUE", "carro", R, f("estoque")], [f("carro de"), "PARA ENTREGAR", "IMOBILIZADO", "carro", A, f("imobilizado")], [f("prédio alugado"), "ALUGADO", "INVESTIMENTO", "predio", PL, f("investimento")]], { y: 160, h: 290, fs: 38 }),
        painel(40, 474, 580, 200, em, { titulo: "DE QUALQUER JEITO", cor: P }), texto("empréstimo para sócio", 330, 566, em, { fs: 35, fw: 800 }), texto("tributo diferido", 330, 630, f("e tributo"), { fs: 35, fw: 800 }), flecha(636, 574, 690, 574, f("vão para") - 0.2), cheia(710, 474, 530, 200, "LONGO PRAZO", f("vão para"), { cor: A, fs: 50 }),
      ]),
      grupo(ps, eq - 0.1, [
        painel(40, 84, 590, 600, ps, { titulo: "PASSIVO: só o PRAZO decide", cor: P, fs: 31 }), figura("relogio", 335, 226, 84, ps), cheia(70, 330, 530, 140, "até 12 meses:\nCIRCULANTE", f("é circulante"), { cor: "#a61e22", fs: 38 }), cheia(70, 500, 530, 140, "o resto:\nNÃO CIRCULANTE", f("o resto"), { cor: "#a61e22", fs: 38 }),
        painel(650, 84, 590, 600, pl, { titulo: "PL: foi LUCRO?", cor: PL, fs: 31 }), figura("acao", 945, 226, 84, pl), cheia(680, 330, 530, 140, "ágio na ação: não foi\nRESERVA DE CAPITAL", f("o ágio"), { cor: "#6a359c", fs: 36 }), cheia(680, 500, 530, 140, "legal: saiu do lucro\nRESERVA DE LUCROS", f("a reserva legal"), { cor: "#6a359c", fs: 36 }),
      ]),
      grupo(eq, null, [
        titulo("EQUIVALÊNCIA PATRIMONIAL", eq), coluna(230, 620, 260, 4, [{ g: "N", nome: "dos outros", mov: [[lu, 70]], rot: "70" }, { g: "R", nome: "30% meu", mov: [[lu, 30]], rot: "30" }], { de: t3, fs: 30, hl: r3 }), texto("ela lucrou 100", 230, 184, lu, { fs: 34, fw: 800 }), texto("30% é meu", 560, 250, t3, { fs: 38, fw: 800, cor: AM }),
        conta(860, 180, "A", "Investimento", { w: 360, h: 130, ic: "acao", de: t3, semValor: true, fs: 34 }), conta(860, 350, "R", "Receita", { w: 360, h: 130, ic: "grafico", de: r3, semValor: true, fs: 34 }), voa("din", "+ 30", [360, 260], [900, 245], r3, { dur: 1.1 }), voa("din", "+ 30", [360, 290], [900, 415], r3 + 0.2, { dur: 1.1 }), tag("+ 30", 800, 245, r3 + 1.1, { fs: 32, cor: COR.verde, txtCor: "#fff" }), tag("+ 30", 800, 415, r3 + 1.3, { fs: 32, cor: COR.verde, txtCor: "#fff" }),
        recado("o DIVIDENDO depois é só troca", 830, 590, 780, dv, { fs: 38, ic: "din" }),
      ]),
    ];
  }),
  // 13. DRE
  cena(13, (f) => {
    const a = f("a d r e"), em = f("a participação"), ac = f("o dividendo"), x = f("e nenhum");
    const DEG = [[f("a receita bruta"), "RECEITA BRUTA", R], [f("receita líquida"), "RECEITA LÍQUIDA", R, f("tire as devoluções"), "− devoluções\n− descontos\n− impostos"], [f("lucro bruto"), "LUCRO BRUTO", "#2b8a9e", f("tire o custo"), "− custo do que\nfoi VENDIDO"], [f("lucro antes"), "ANTES DO IMPOSTO", "#2b6cb0", f("tire as despesas"), "− despesas\n+ outras receitas"], [f("lucro líquido"), "LUCRO LÍQUIDO", "#b08900", f("tire os tributos"), "− tributos\n− participações"]];
    return [
      grupo(0, em - 0.1, [
        texto("A escada que desce", 900, 130, a, { fs: 50, fw: 900, cor: AM }),
        (t) => { const k = vis(t, a + 0.3); if (k > 0) com({ a: k }, () => DEG.forEach(([q, nome, cor, tq, tira], i) => { const X = 40 + i * 241, Y = 170 + i * 92, s = p(t, q, 0.5); ret(X, Y, 234, 690 - Y, { cor: "#26304c", r: 10 }); com({ a: s }, () => { ret(X, Y, 234, 690 - Y, { cor, r: 10 }); txt(nome, X + 117, Y + 66, { fs: 33, fw: 900, w: 200 }); }); if (tq) com({ a: p(t, tq, 0.4) }, () => txt(tira, X + 117, Y - 24 - tira.split("\n").length * 18, { fs: 29, fw: 800, cor: "#ffc9c9", w: 260 })); })); },
        (t) => { const k = p(t, f("desça até"), 0.4); if (k > 0) ret(998, 532, 246, 164, { borda: `rgba(255,212,59,${k})`, esp: 8, r: 14 }); },
      ]),
      grupo(em, null, [
        duelo({ nome: "EMPREGADO", cor: R, de: em, linhas: [[f("entra na"), "a participação ENTRA"]] }, { nome: "ACIONISTA", cor: P, de: ac, linhas: [[f("fica fora"), "o dividendo fica FORA"]] }, { y: 84, h: 160, fs: 42 }),
        rumo([[f("gastou na"), "na FÁBRICA", f("é custo"), "CUSTO", A, "maquina"], [f("gastou no"), "no ESCRITÓRIO\nou na VENDA", f("é despesa"), "DESPESA", D, "pc"]], { y: 284, H: 160, fs: 42 }), texto("item EXTRAORDINÁRIO", 600, 648, x, { fs: 48, fw: 900, cor: "#ff8787" }), cruz(960, 648, 28, f("extraordinário")),
      ]),
    ];
  }),
  // 14. CPC 00 e Lei 6.404
  cena(14, (f) => {
    const a = f("ativo é"), ct = f("controlado e não"), pp = f("e não de"), ps = f("passivo é"), pl = f("patrimônio líquido é"), bl = f("balanço mostra"), dr = f("d r e mostra"), iu = f("informação útil"), rl = f("relevante ajuda"), fd = f("fidedigna completa"), cp = f("comparável"), rs = f("reserva legal"), fl = f("fluxos de"), va = f("valor adicionado");
    return [
      grupo(0, iu - 0.1, [
        titulo("A banca troca UMA palavra", 0.01 + f("aqui a banca"), { ate: a - 0.1, y: 340, fs: 62 }),
        lista(40, 78, 1200, [[a, "ATIVO: recurso econômico presente, CONTROLADO", { ic: "cofre", cor: A, sub: "veio de eventos passados" }], [ps, "PASSIVO: obrigação presente", { ic: "divida", cor: P, sub: "de transferir um recurso econômico" }], [pl, "PL: interesse RESIDUAL", { ic: "socio", cor: PL, sub: "o que sobra" }]], { H: 138, fs: 42, foco: false }),
        tag("controlado", 400, 536, ct, { fs: 38, cor: COR.verde, txtCor: "#fff" }), tag("de propriedade", 840, 536, pp, { fs: 38, cor: "#ffc9c9" }), cruz(1036, 536, 20, pp + 0.4), visto(242, 536, 20, ct + 0.3),
        cheia(40, 594, 590, 94, "BALANÇO = posição", bl, { cor: A, fs: 42 }), cheia(650, 594, 590, 94, "DRE = desempenho", dr, { cor: R, fs: 42 }),
      ]),
      grupo(iu, rs - 0.1, [
        titulo("Informação útil precisa das DUAS", iu), duelo({ nome: "RELEVANTE", cor: A, de: f("ser relevante") + 0.3, linhas: [[rl + 0.6, "ajuda a PREVER"], [f("ou confirma"), "ou CONFIRMA"]] }, { nome: "FIDEDIGNA", cor: R, de: f("e fidedigna"), linhas: [[f("completa"), "COMPLETA"], [f("neutra"), "NEUTRA"], [f("e livre"), "LIVRE DE ERROS"]] }, { y: 160, h: 300, fs: 42, vs: "E" }),
        texto("SÓ MELHORAM:", 640, 516, cp, { fs: 34, fw: 900, cor: COR.suave }), [["comparável", cp, 185], ["verificável", f("verificável"), 470], ["tempestiva", f("tempestiva"), 755], ["compreensível", f("e compreensível"), 1070]].map(([s, q, X]) => tag(s, X, 600, q, { fs: 36, cor: "#dfe3ec" })),
      ]),
      grupo(rs, null, [
        painel(40, 84, 580, 600, rs, { titulo: "RESERVA LEGAL", cor: PL, fs: 32 }), texto("5% do LUCRO\npor ano", 210, 290, f("cinco por"), { fs: 42, fw: 900, w: 320 }), texto("até encher:\n20% do CAPITAL", 210, 490, f("até chegar"), { fs: 38, fw: 900, cor: AM, w: 330 }),
        (t) => { const k = vis(t, rs); if (k > 0) com({ a: k }, () => { const q = f("cinco por"), n = [0, 1, 2, 3].reduce((s, i) => s + p(t, q + 0.5 + i * 0.75, 0.5, vaivem), 0); tanque(400, 210, 180, 420, n, 4.15, PL, { t, rotulo: "" }); lin([[384, 218], [596, 218]], { cor: AM, esp: 6, traco: [14, 10] }); txt("20%", 490, 180, { fs: 32, fw: 900, cor: AM }); }); },
        painel(650, 84, 590, 300, fl, { titulo: "FLUXOS DE CAIXA", cor: A, fs: 32 }), texto("só escapa:", 945, 180, f("só escapa"), { fs: 34, cor: COR.suave }), texto("companhia FECHADA com PL menor que 2 milhões", 945, 276, f("a companhia fechada"), { fs: 40, fw: 900, w: 530 }), painel(650, 408, 590, 276, va, { titulo: "VALOR ADICIONADO", cor: R, fs: 32 }), texto("só a companhia ABERTA", 945, 570, f("só a companhia"), { fs: 44, fw: 900, max: 560 }),
      ]),
    ];
  }),
  // antes de marcar
  cena(15, (f) => {
    const pr = f("pronto");
    return [
      grupo(0, pr - 0.1, [tag("ANTES DE MARCAR", 640, 122, 0.01 + f("antes de"), { fs: 46, pad: 30 }), lista(90, 196, 1100, [[f("leia a"), "Leia até a ÚLTIMA palavra", { ic: "lupa", cor: AM }], [f("veja se"), "Tem REDUTORA na lista?", { ic: "calote", cor: P }], [f("procure o"), "O mês do FATO, não o do dinheiro", { ic: "folhinha", cor: A }], [f("e desça"), "Desça a ESCADA inteira", { ic: "grafico", cor: R }]], { H: 120, fs: 44, foco: false })]),
      grupo(pr, null, [visto(640, 280, 90, pr, { esp: 26 }), texto("Agora é com você.", 640, 500, f("agora é"), { fs: 70, fw: 900, cor: AM })]),
    ];
  }),
];
