// Conceitos: para que a contabilidade existe, o que ela estuda e as palavras que a banca troca.
import { bloco, com, COR, GR, icone, lin, mistura, p, pulso, ret, txt, vaivem } from "../motor.js";
import { cena, coluna, conta, cruz, duelo, figura, flecha, fluxo, grupo, levar, lista, loja, painel, palavra, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor;

export const cenas = [
  cena(0, (f) => {
    const abre = f("abre as"), q = f("a dona quer"), ex = f("a contabilidade existe"), ob = f("ela observa"), inf = f("e transforma"), dec = f("para alguém"), gua = f("guarde essa"), pal = f("e preste");
    return [
      grupo(0, ex - 0.1, [loja(360, 360, 0.95, 0, { abre }), [["merc", "compra", "alguém compra"], ["din", "vende", "alguém vende"], ["nota", "paga", "alguém paga"]].map(([ic, n, s], i) => figura(ic, 780 + i * 180, 220, 74, f(s), { nome: n })), recado("Estou ganhando dinheiro?", 960, 430, 520, f("estou ganhando"), { fs: 34 }), recado("Posso contratar?", 960, 530, 520, f("posso contratar"), { fs: 34 })]),
      grupo(ex, null, [titulo("Para que ela existe", ex), painel(50, 210, 340, 290, ob, { cor: PL, titulo: "PATRIMÔNIO" }), figura("din", 140, 360, 60, ob + 0.2), figura("merc", 300, 360, 60, ob + 0.4), figura("carro", 220, 440, 50, ob + 0.6), flecha(400, 355, 470, 355, inf), painel(480, 210, 320, 290, inf, { cor: "#2b8a9e", titulo: "INFORMAÇÃO" }), figura("relatorio", 640, 375, 110, inf + 0.2), flecha(810, 355, 880, 355, dec), painel(890, 210, 340, 290, dec, { cor: COR.amarelo, titulo: "DECISÃO", corTxt: COR.tinta }), figura("grafico", 1060, 375, 110, dec + 0.2)]),
      tag("informar para decidir", 640, 575, gua, { fs: 44 }), texto("a banca troca uma palavrinha", 640, 656, pal, { fs: 36, cor: COR.suave }),
    ];
  }),
  cena(1, (f) => {
    const ex = f("então parece"), nao = f("não é"), mexe = f("o patrimônio só"), por = f("por isso ela"), num = f("número é"), gen = f("gente é"), tro = f("a banca troca");
    return [
      palavra(180, ["a contabilidade é uma ciência", "exata", ""], "SOCIAL APLICADA", { de: ex, tE: nao, tC: por, fs: 46 }),
      grupo(mexe, num - 0.1, [["merc", "comprou", "alguém comprou"], ["sacola", "vendeu", "alguém vendeu"], ["din", "pagou", "alguém pagou"]].map(([ic, n, s], i) => figura(ic, 320 + i * 320, 420, 110, f(s), { nome: n, fs: 34 }))),
      grupo(num, null, [figura("cal", 400, 420, 110, num, { nome: "número: a ferramenta", fs: 33 }), figura("socio", 880, 420, 110, gen, { nome: "gente: o assunto", fs: 33, cor: COR.amarelo })]),
      tag("ciência exata", 430, 640, f("por ciência exata"), { cor: COR.vermelho, txtCor: "#fff", fs: 36 }), tag("ciência humana", 850, 640, f("ou por ciência"), { cor: COR.vermelho, txtCor: "#fff", fs: 36 }), cruz(590, 640, 22, f("por ciência exata") + 0.4), cruz(1025, 640, 22, f("ou por ciência") + 0.4),
    ];
  }),
  cena(2, (f) => {
    const med = f("pense num"), tr = f("ele trabalha"), es = f("mas estuda"), hos = f("o hospital é"), az = f("que a banca"), co = f("o corpo é"), er = f("então se"), ma = f("quem defendeu");
    return [
      titulo("O objeto é o PATRIMÔNIO", f("o patrimônio")), texto("bens, direitos e obrigações", 640, 168, f("os bens os"), { fs: 34, cor: COR.suave }),
      grupo(med, ma - 0.1, [
        painel(60, 220, 560, 300, tr, { cor: COR.linha, titulo: "ONDE TRABALHA" }), figura("hospital", 200, 380, 110, tr), flecha(290, 380, 380, 380, hos), figura("casa", 480, 370, 100, hos, { nome: "a empresa", disco: false }), tag("azienda", 480, 490, az, { fs: 30 }),
        painel(660, 220, 560, 300, es, { cor: PL, titulo: "O QUE ESTUDA" }), figura("corpo", 800, 380, 110, es), flecha(890, 380, 980, 380, co), figura("cofre", 1080, 370, 100, co, { nome: "o patrimônio" }),
        texto("“o objeto é a azienda”", 620, 612, er, { fs: 42, fw: 900 }), cruz(920, 612, 28, f("está errada")),
      ]),
      grupo(ma, null, [figura("livro", 640, 360, 120, ma), texto("Vincenzo Masi", 640, 520, f("foi vincenzo"), { fs: 54, fw: 900 }), tag("escola PATRIMONIALISTA", 640, 606, f("da escola"), { fs: 42, pisca: f("o nome da escola") })]),
    ];
  }),
  cena(3, (f) => {
    const jun = f("o patrimônio é"), b = f("bens direitos"), con = f("é o conjunto"), tire = f("tire as"), dif = f("isso é a"), pl = f("e a diferença"), c2 = f("conjunto patrimônio"), d2 = f("diferença patrimônio");
    const base = (x, de, s) => [painel(x, 160, 560, 430, de, { cor: PL, titulo: s })];
    return [
      base(50, jun, "PATRIMÔNIO"), figura("carro", 170, 320, 84, b, { nome: "bens" }), figura("receber", 330, 320, 84, b + 0.5, { nome: "direitos" }), figura("divida", 490, 320, 84, b + 1, { nome: "obrigações" }), tag("o CONJUNTO", 330, 510, con, { fs: 46, pisca: c2 }),
      base(670, tire, "PATRIMÔNIO LÍQUIDO"), figura("carro", 790, 320, 84, tire, { nome: "bens" }), figura("receber", 950, 320, 84, tire + 0.1, { nome: "direitos" }), figura("divida", 1110, 320, 84, tire + 0.2, { nome: "obrigações", apaga: tire + 0.9 }), cruz(1110, 320, 46, tire + 0.9), tag("a DIFERENÇA", 950, 510, dif, { fs: 46, pisca: [pl, d2] }),
      titulo("a mesma lista, duas ideias", jun, { y: 110, cor: COR.texto, fs: 36 }),
    ];
  }),
  cena(4, (f) => {
    const inf = f("para dar"), ctrl = f("a alternativa"), meio = f("mas isso"), fun = f("registrar controlar"), dia = f("é o trabalho"), fin = f("informar para"), onde = f("é onde");
    return [
      tag("FINALIDADE: informar para decidir", 640, 120, inf, { fs: 46, cor: COR.verde, txtCor: "#fff", pisca: fin }),
      grupo(ctrl, null, [texto("“controlar o patrimônio”", 640, 216, ctrl, { fs: 42, fw: 900, cor: "#ff8787" }), texto("controla, sim. Mas é só um MEIO", 640, 276, meio, { fs: 34, cor: COR.suave })]),
      ["registrar", "controlar", "analisar"].map((s, i) => { const q = fun + i * 0.7, x = 190 + i * 230, y = 590 - i * 70; return [(t) => { const k = p(t, q, 0.4); com({ a: k, y: (1 - k) * 30 }, () => { ret(x - 110, y, 222, 660 - y, { cor: "#2b6cb0", r: 8 }); txt(s, x, y + 32, { fs: 31, fw: 900 }); }); }]; }),
      texto("funções: o dia a dia", 420, 690, dia, { fs: 29, cor: COR.suave }), flecha(770, 440, 930, 400, fin, { esp: 10 }), figura("grafico", 1060, 430, 130, onde, { nome: "onde ela quer chegar", fs: 31, cor: COR.amarelo }),
    ];
  }),
  cena(5, (f) => {
    const inf = f("informação econômica"), soc = f("esse social"), todos = f("informação a todos"), dem = f("todos é"), us = f("é para os");
    return [
      titulo("Leia a frase até o FIM", f("leia a")),
      palavra(270, ["informação econômica, financeira e", "social", ""], "aqui estava o erro", { de: inf, tE: soc, tC: soc + 0.8, fs: 46 }),
      palavra(500, ["informação", "a todos os interessados", ""], "aos usuários da informação contábil", { de: todos, tE: dem, tC: us, fs: 46 }),
    ];
  }),
  cena(6, (f) => {
    const a = f("os de dentro"), b = f("os de fora"), dois = f("as demonstrações"), so = f("se a frase"), ger = f("e elas têm");
    return [
      duelo({ nome: "INTERNOS", cor: A, ic: "casa", de: a, linhas: [[f("gestores e"), "gestores"], [f("gestores e") + 0.7, "administradores"]] }, { nome: "EXTERNOS", cor: PL, ic: "banco", de: b, linhas: [[f("investidores"), "investidores e bancos"], [f("fornecedores e"), "fornecedores e governo"]] }, { y: 90, h: 390, fs: 36 }),
      figura("relatorio", 640, 560, 66, dois, { ate: ger - 0.1 }), flecha(580, 560, 380, 500, dois + 0.4, { ate: ger - 0.1 }), flecha(700, 560, 900, 500, dois + 0.4, { ate: ger - 0.1 }),
      palavra(660, ["as demonstrações servem", "só", "para os externos"], "", { de: so, tE: f("errou"), tC: 1e9, fs: 36, ate: ger - 0.1 }),
      tag("propósito GERAL", 640, 560, ger, { fs: 44 }), texto("não são feitas sob medida para ninguém", 640, 640, f("não são feitas"), { fs: 34 }),
    ];
  }),
  cena(7, (f) => {
    const q = f("em qualquer"), ger = f("e a contabilidade"), g = f("a geral traz"), ap = f("a aplicada leva");
    return [
      grupo(0, ger - 0.1, [titulo("Qualquer entidade que tenha PATRIMÔNIO", q, { fs: 42 }), [["predio", "empresa", "uma empresa"], ["igreja", "igreja", "uma igreja"], ["clube", "clube", "um clube"], ["fisco", "órgão público", "um órgão"], ["socio", "pessoa", "até uma"]].map(([ic, n, s], i) => figura(ic, 150 + i * 245, 340, 104, f(s), { nome: n, fs: 31 })), tag("com lucro ou sem lucro", 640, 570, f("com lucro"), { fs: 42 })]),
      grupo(ger, null, [titulo("Geral não é igual à aplicada", ger), painel(390, 180, 500, 150, g, { cor: "#2b8a9e", titulo: "GERAL" }), texto("conceitos que servem para todos", 640, 285, g + 0.2, { fs: 29, max: 480 }), [["arvore", "rural", "como a rural"], ["banco", "bancária", "a bancária"], ["fisco", "pública", "e a pública"]].map(([ic, n, s], i) => [flecha(640, 340, 280 + i * 360, 420, ap + 0.3 * i, { esp: 6 }), figura(ic, 280 + i * 360, 500, 96, f(s), { nome: n, fs: 34 })]), texto("aplicada: os conceitos num ramo", 640, 672, ap, { fs: 34, cor: COR.amarelo })]),
    ];
  }),
  cena(8, (f) => {
    const L = [["caneta", "ESCRITURAÇÃO", "registra", "a escrituração"], ["relatorio", "DEMONSTRAÇÕES", "mostram", "as demonstrações"], ["grafico", "ANÁLISE", "interpreta", "a análise"], ["lupa", "AUDITORIA", "confere", "e a auditoria"]], r = f("registrar mostrar"), tr = f("trocou o verbo");
    return [
      titulo("As quatro técnicas, em ordem", f("são quatro")), tag("aconteceu uma venda", 640, 190, f("aconteceu uma"), { fs: 32, cor: "#d8e6ff" }),
      L.map(([ic, n, v, q], i) => { const x = 175 + i * 310, a = f(q); return [figura(ic, x, 350, 110, a, { cor: COR.amarelo }), i && flecha(x - 210, 350, x - 100, 350, a - 0.1, { esp: 7 }), texto(n, x, 480, a, { fs: 31, fw: 900, max: 290 }), tag(v, x, 545, a + 0.6, { fs: 36, pisca: r + i * 0.75 })]; }),
      texto("trocou o verbo, trocou a técnica", 640, 650, tr, { fs: 40, fw: 900, cor: COR.amarelo }),
    ];
  }),
  cena(9, (f) => {
    const no = f("a norma que"), en = f("entidade"), es = f("pagou a"), fe = f("feriu a"), co = f("continuidade"), m = f("por isso a"), lei = f("e não pelo");
    return [
      texto("a norma da lista foi revogada, a ideia continua caindo", 640, 104, no, { fs: 31, cor: COR.suave }),
      painel(50, 150, 570, 530, en, { cor: PL, titulo: "ENTIDADE" }), figura("casa", 170, 290, 90, en + 0.3, { nome: "loja", disco: false }), figura("socio", 490, 290, 90, en + 0.8, { nome: "dona" }), (t) => { const k = p(t, en + 1, 0.5); if (k) lin([[330, 230], [330, 230 + 180 * k]], { cor: COR.amarelo, esp: 8, traco: [16, 12] }); }, figura("curso", 490, 500, 80, es, { nome: "escola do filho" }), voa("din", null, [170, 300], [460, 480], es + 0.6, { dur: 1.3 }), tag("feriu a entidade", 200, 520, fe, { cor: COR.vermelho, txtCor: "#fff", fs: 32 }),
      painel(660, 150, 570, 530, co, { cor: PL, titulo: "CONTINUIDADE" }), texto("a loja vai continuar funcionando", 945, 250, f("a loja vai"), { fs: 32 }), figura("maquina", 945, 370, 100, m), tag("vale o CUSTO", 820, 520, m + 0.8, { cor: COR.verde, txtCor: "#fff", fs: 34 }), figura("martelo", 1080, 510, 66, lei), texto("preço de leilão", 1080, 600, lei, { fs: 29, cor: "#ff8787" }), cruz(1080, 510, 40, lei + 0.8),
    ];
  }),
  cena(10, (f) => {
    const nao = f("não tem nada"), i = f("é informação"), co = f("completa"), h = f("e na hora"), r = f("registro pelo"), cu = f("o bem entra"), ac = f("e não pelo");
    return [
      painel(50, 90, 570, 590, 0, { cor: PL, titulo: "OPORTUNIDADE" }), texto("não é “bom negócio”", 335, 190, nao, { fs: 34, cor: "#ff8787" }), figura("relatorio", 190, 340, 100, i, { nome: "íntegra", fs: 34 }), figura("relogio", 480, 340, 100, i + 0.8, { nome: "tempestiva", fs: 34 }), tag("completa", 190, 520, co, { fs: 34 }), tag("na hora certa", 480, 520, h, { fs: 34 }),
      painel(660, 90, 570, 590, r, { cor: PL, titulo: "REGISTRO PELO VALOR ORIGINAL" }), figura("carro", 945, 250, 120, cu), tag("o que CUSTOU", 800, 450, cu + 0.7, { cor: COR.verde, txtCor: "#fff", fs: 34 }), visto(800, 530, 30, cu + 1), tag("o que a dona acha", 1085, 450, ac, { cor: COR.vermelho, txtCor: "#fff", fs: 30 }), cruz(1085, 530, 26, ac + 0.6),
    ];
  }),
  cena(11, (f) => {
    const re = f("registra quando"), np = f("e não quando"), pr = f("e prudência"), dois = f("ficou na"), esc = f("escolha o"), at = f("ativo para"), pa = f("passivo para");
    return [
      painel(50, 90, 500, 590, 0, { cor: PL, titulo: "COMPETÊNCIA" }), figura("merc", 300, 240, 100, re, { nome: "quando ACONTECE", fs: 34 }), visto(440, 240, 30, re + 0.5), figura("din", 300, 470, 100, np, { nome: "quando paga", fs: 34 }), cruz(440, 470, 28, np + 0.5), texto("tem a pág. 6 só para ela", 300, 640, f("ela tem"), { fs: 28, cor: COR.suave }),
      painel(590, 90, 640, 590, pr, { cor: PL, titulo: "PRUDÊNCIA" }), texto("dois valores igualmente aceitáveis?", 910, 180, dois, { fs: 31 }), tag("o que deixa o PL MENOR", 910, 240, esc, { fs: 35 }),
      [["ATIVO", A, at, [110, 90]], ["PASSIVO", P, pa, [110, 130]]].map(([n, cor, q, [a, b]], i) => (t) => { const k = p(t, q, 0.5), x = 760 + i * 300, m = p(t, q + 0.5, 0.7, vaivem), h = mistura(a, b, m) * 1.7; com({ a: k }, () => { ret(x - 90, 600 - 187, 180, 187, { borda: COR.suave, esp: 3, traco: [9, 8], r: 8 }); ret(x - 90, 600 - h, 180, h, { cor, r: 8 }); txt(n, x, 600 - h / 2, { fs: 31, fw: 900 }); txt(i ? "para MAIS" : "para MENOS", x, 638, { fs: 31, fw: 900, cor: COR.amarelo }); }); }),
    ];
  }),
  cena(12, (f) => {
    const nao = f("não"), com1 = f("para comparar"), bom = f("se tiver"), nota = f("e explica"), qt = f("o que derruba");
    return [
      palavra(150, ["trocar de critério", "quando quiser", ""], "", { de: 0, tE: nao, tC: 1e9, fs: 46 }),
      grupo(com1, qt - 0.1, [[["2026", 200], ["2027", 300]].map(([n, v], i) => (t) => { const k = p(t, com1 + 0.3 + i * 0.5, 0.5); com({ a: k }, () => { const x = 330 + i * 200; ret(x - 60, 560 - v * k, 120, v * k, { cor: "#2b6cb0", r: 8 }); txt(n, x, 592, { fs: 30, fw: 900 }); }); }), (t) => { const k = p(t, f("a régua"), 0.6); com({ a: k, x: 150 }, () => { ret(0, 240, 56, 320, { cor: COR.amarelo, r: 6 }); for (let i = 1; i < 10; i++) lin([[i % 2 ? 34 : 22, 240 + i * 32], [54, 240 + i * 32]], { cor: COR.tinta, esp: 3 }); }); }, texto("a mesma régua", 300, 650, f("a régua"), { fs: 34, fw: 900, cor: COR.amarelo }), painel(700, 250, 500, 330, bom, { cor: COR.verde, titulo: "PODE, SE…" }), tag("tiver um bom motivo", 950, 370, bom + 0.2, { fs: 34 }), figura("relatorio", 800, 490, 70, nota), texto("e explicar na nota", 1010, 490, nota, { fs: 34, fw: 900 })]),
      grupo(qt, null, [texto("o que derruba a frase:", 640, 350, qt, { fs: 40 }), tag("“a qualquer tempo”", 640, 460, f("a qualquer tempo"), { cor: COR.vermelho, txtCor: "#fff", fs: 66 })]),
    ];
  }),
  cena(13, (f) => [levar(0.01 + f("para levar"), [[f("o objeto é"), "Objeto: o patrimônio, e não a azienda", { cor: PL, ic: "cofre" }], [f("a finalidade é"), "Finalidade: informar para decidir, e não controlar", { cor: COR.verde, ic: "grafico" }], [f("e desconfie"), "Desconfie destas palavras:", { cor: COR.vermelho, ic: "lupa" }]], { H: 112 }), [["todos", "todos"], ["só", "só"], ["sempre", "sempre"], ["a qualquer tempo", "e a qualquer"]].map(([s, q], i) => tag(s, [250, 460, 690, 1000][i], 630, f(q), { cor: COR.vermelho, txtCor: "#fff", fs: 42 }))]),
];
