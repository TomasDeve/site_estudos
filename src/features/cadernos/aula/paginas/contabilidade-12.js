// Balanço patrimonial, contado como uma fotografia que se monta peça por peça.
import { com, COR, folha, GR, icone, lin, mistura, p, ret, txt, vaivem } from "../motor.js";
import { calculo, calendario, cena, coluna, conta, cruz, duelo, figura, flecha, fluxo, gavetas, grupo, lancamento, levar, lista, painel, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor, N = GR.N.cor;
/** A foto: moldura de papel com o ativo de um lado e a origem do dinheiro do outro. */
const foto = (x, y, w, h, de, { ate, at = de, pa = de, pl = de, data, tremula } = {}) => (t) => {
  const k = vis(t, de, ate);
  if (k <= 0) return;
  com({ a: k, x: x + w / 2, y: y + h / 2, r: mistura(-0.06, 0, p(t, de, 0.7)) + (tremula && t > tremula && t < tremula + 1 ? Math.sin(t * 40) * 0.006 : 0) }, () => {
    folha(-w / 2, -h / 2, w, h);
    const a = w / 2 - 24, topo = -h / 2 + 18, H = h - 74;
    com({ a: p(t, at, 0.5) }, () => { ret(-w / 2 + 16, topo, a, H, { cor: A, r: 8 }); txt("ATIVO", -w / 4 - 3, topo + 34, { fs: 32, fw: 900 }); txt("o que ela tem", -w / 4 - 3, topo + H - 26, { fs: 25, fw: 600 }); icone("din", -w / 4 - 65, topo + H / 2, 62); icone("merc", -w / 4 + 5, topo + H / 2, 62); icone("carro", -w / 4 + 75, topo + H / 2 + 6, 64); });
    com({ a: p(t, pa, 0.5) }, () => { ret(8, topo, a, H * 0.58 - 4, { cor: P, r: 8 }); txt("PASSIVO", w / 4 - 4, topo + 34, { fs: 32, fw: 900 }); txt("dinheiro dos outros", w / 4 - 4, topo + H * 0.58 - 28, { fs: 25, fw: 600, max: a - 16 }); });
    com({ a: p(t, pl, 0.5) }, () => { ret(8, topo + H * 0.58 + 4, a, H * 0.42 - 4, { cor: PL, r: 8 }); txt("PATRIMÔNIO LÍQUIDO", w / 4 - 4, topo + H * 0.58 + 36, { fs: 28, fw: 900, max: a - 16 }); txt("dinheiro dos donos", w / 4 - 4, topo + H - 24, { fs: 25, fw: 600, max: a - 16 }); });
    txt(data ?? "31 de dezembro", 0, h / 2 - 28, { fs: 29, fw: 800, cor: COR.tinta });
  });
};
const GAV = [["Realizável a longo prazo", "vou receber", "receber"], ["Investimentos", "investi", "predio"], ["Imobilizado", "uso", "maquina"], ["Intangível", "não toco", "marca"]];

export const cenas = [
  cena(0, (f) => {
    const clic = f("tira a foto"), esq = f("do lado esquerdo"), pas = f("uma parte é"), pl = f("o resto é"), est = f("a foto é parada"), perg = f("em que lugar");
    return [
      figura("foto", 640, 330, 190, f("o balanço é"), { ate: clic + 0.5, nome: "o balanço é uma fotografia", fs: 40, pisca: clic }),
      (t) => { const k = p(t, clic, 0.12) * (1 - p(t, clic + 0.12, 0.5)); if (k > 0) ret(0, 58, 1280, 654, { cor: `rgba(255,255,255,${k})`, r: 0 }); },
      foto(330, 96, 620, 460, clic + 0.25, { at: esq, pa: pas, pl, tremula: est }),
      texto("de onde veio o dinheiro", 640, 612, f("do lado direito"), { ate: est - 0.2, fs: 36, cor: COR.suave }),
      tag("parada, mas não é exata: parte é estimativa", 640, 620, est, { ate: perg - 0.2, fs: 34 }),
      texto("Em que lugar da foto fica esta conta?", 640, 620, perg, { fs: 40, fw: 900, cor: COR.amarelo }),
    ];
  }),
  cena(1, (f) => {
    const q = f("realizável a longo"), ts = [q, f("investimentos"), f("imobilizado"), f("intangível")], fr = [f("o que eu vou"), f("o que eu investi"), f("o que eu uso"), f("o que eu não")], de = f("vou receber investi"), mov = f("móveis e imóveis");
    return [
      titulo("A ordem do ativo: do mais rápido ao mais lento", f("o ativo vem")),
      flecha(70, 180, 70, 660, f("embaixo"), { cor: COR.suave, esp: 10, dur: 0.9 }),
      texto("rápido", 70, 158, f("o que vira dinheiro"), { fs: 27 }), texto("lento", 70, 690, f("embaixo"), { fs: 27 }),
      painel(140, 160, 520, 130, f("a primeira parte"), { cor: A, titulo: "CIRCULANTE" }), texto("vira dinheiro em até 12 meses", 400, 250, f("a primeira parte") + 0.3, { fs: 29 }),
      painel(140, 310, 520, 382, f("a segunda é"), { cor: A, titulo: "NÃO CIRCULANTE" }),
      GAV.map(([n, , ic], i) => (t) => { const k = p(t, ts[i], 0.4); com({ a: k, x: (1 - k) * -24 }, () => { ret(158, 374 + i * 78, 484, 68, { cor: "#fff", r: 8 }); icone(ic, 200, 408 + i * 78, 50); txt(n, 240, 409 + i * 78, { fs: 30, fw: 900, a: "left", cor: COR.tinta }); }); }),
      GAV.map(([, s], i) => [flecha(662, 408 + i * 78, 742, 408 + i * 78, fr[i], { esp: 6 }), tag(`o que eu ${["vou receber", "investi", "uso", "não toco"][i]}`, 950, 408 + i * 78, fr[i], { fs: 33, pisca: de + 0.2 + i * 0.75 })]),
      grupo(mov, null, [recado("“móveis e imóveis”", 950, 190, 460, mov, { cor: COR.vermelho, fs: 34 }), cruz(1150, 190, 24, mov + 0.5), texto("não é a divisão da lei", 950, 258, f("não é a divisão"), { fs: 28, cor: COR.suave })]),
    ];
  }),
  cena(2, (f) => {
    const ts = [f("o caixa"), f("o banco"), f("os clientes"), f("os estoques")], ant = f("a loja pagou hoje"), conta12 = f("os doze meses contam"), exc = f("só existe uma");
    const cal = calendario(60, 300, 1160, ["dez", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], conta12, { ate: exc - 0.2 });
    return [
      titulo("CIRCULANTE: vira dinheiro em até 12 meses", f("no circulante entra"), { ate: conta12 - 0.2 }),
      [["din", "Caixa"], ["banco", "Banco"], ["receber", "Clientes"], ["merc", "Estoques"]].map(([ic, n], i) => figura(ic, 200 + i * 290, 270, 110, ts[i], { nome: n, cor: A, ate: conta12 - 0.2 })),
      grupo(f("e a despesa"), conta12 - 0.2, [painel(120, 440, 1040, 220, f("e a despesa"), { cor: A }), figura("escudo", 220, 530, 84, ant, { nome: "seguro" }), texto("Despesa antecipada", 700, 490, f("e a despesa"), { fs: 42, fw: 900 }), texto("tem “despesa” no nome…", 700, 552, f("tem despesa"), { fs: 32, cor: COR.suave }), tag("mas é ATIVO: ainda tem direito de usar", 700, 614, f("mas é ativo"), { fs: 32 })]),
      grupo(conta12, exc - 0.2, [titulo("12 meses a partir do dia da foto", conta12), figura("foto", cal.x(0), 210, 64, conta12 + 0.3), cal.peca, flecha(cal.x(0) + 30, 450, cal.x(12), 450, conta12 + 0.8, { dur: 1.6, esp: 9 }), texto("circulante", 640, 500, conta12 + 1.4, { fs: 38, fw: 900, cor: COR.amarelo }), texto("não conta do dia da compra", 640, 590, f("e não do dia"), { fs: 34, cor: "#ff8787" })]),
      grupo(exc, null, [titulo("A única exceção", exc), (t) => { const x = 640; com({ a: p(t, f("um estaleiro"), 0.5) }, () => { lin([[x - 230, 330], [x + 230, 330], [x + 170, 430], [x - 180, 430]], { cheio: "#4dabf7", cor: "#fff", esp: 5, fecha: true }); ret(x - 70, 250, 150, 80, { cor: "#fff", r: 6 }); ret(x + 10, 190, 36, 60, { cor: COR.vermelho, r: 4 }); }); }, tag("3 anos para fazer", 640, 490, f("três anos"), { fs: 36 }), texto("Ciclo maior que um ano? Vale o ciclo da empresa.", 640, 590, f("se o ciclo"), { fs: 40, fw: 900, max: 1180 })]),
    ];
  }),
  cena(3, (f) => {
    const c1 = f("o carro está"), c2 = f("o mesmo carro"), pr = f("com o prédio"), p1 = f("a empresa trabalha"), p2 = f("está alugado");
    const par = (ic, a, b, ta, tb, ra, rb, de, ate) => grupo(de, ate, [
      figura(ic, 640, 312, 126, de), flecha(545, 352, 330, 432, ta), flecha(735, 352, 950, 432, tb),
      texto(a, 290, 300, ta, { fs: 34, w: 400 }), texto(b, 1000, 300, tb, { fs: 34, w: 420 }),
      painel(70, 450, 480, 190, ta + 0.7, { cor: A, titulo: ra[0] }), figura(ic, 180, 575, 62, ta + 1), texto(ra[1], 380, 575, ta + 1, { fs: 30, w: 270 }),
      painel(730, 450, 480, 190, tb + 0.7, { cor: A, titulo: rb[0] }), figura(ic, 840, 575, 62, tb + 1), texto(rb[1], 1045, 575, tb + 1, { fs: 30, w: 280 }),
    ]);
    return [
      titulo("Não olhe o que é o bem.", f("não olhe"), { y: 106, cor: COR.texto, fs: 38 }), titulo("Olhe o que a empresa FAZ com ele.", f("olhe o que"), { y: 160 }),
      par("carro", "está para vender", "entrega as mercadorias", c1, c2, ["ESTOQUE", "circulante"], ["IMOBILIZADO", "não circulante: eu uso"], c1 - 0.3, pr - 0.1),
      par("predio", "a empresa trabalha nele", "alugado para outra pessoa", p1, p2, ["IMOBILIZADO", "eu uso"], ["INVESTIMENTO", "eu investi"], pr),
    ];
  }),
  cena(4, (f) => [
    titulo("INVESTIMENTOS", f("investimento é")), texto("tem, mas não usa, e não quer vender logo", 640, 172, f("mas não usa"), { fs: 34 }),
    [["acao", "parte em outra\nempresa", "a parte em"], ["aluguel", "imóvel\nalugado", "o imóvel"], ["foto", "obra\nde arte", "a obra"], ["terreno", "terreno para\no futuro", "o terreno"]].map(([ic, n, fr], i) => { const x = 180 + i * 307, q = f(fr); return [painel(x - 140, 250, 280, 370, q, { cor: A }), ic === "foto" ? quadro(x, 380, q) : figura(ic, x, 380, 120, q + 0.1), texto(n, x, 550, q + 0.1, { fs: 33, fw: 800, w: 270 })]; }),
  ]),
  cena(5, (f) => {
    const disse = f("eu disse"), pc = f("e tem um programa"), sep = f("o programa comprado");
    return [
      titulo("INTANGÍVEL: não se toca, mas vale dinheiro", f("intangível não"), { ate: pc - 0.2, fs: 40 }),
      [["marca", "marca comprada", "marca comprada"], ["contrato", "patente", "patente"], ["pc", "programa", "programa de"]].map(([ic, n, fr], i) => figura(ic, 250 + i * 390, 270, 120, f(fr), { nome: n, cor: A, ate: pc - 0.2, pisca: i ? undefined : disse })),
      grupo(disse, pc - 0.2, [painel(90, 440, 1100, 240, disse + 0.6, { cor: COR.vermelho, titulo: "FICA FORA" }), figura("marca", 190, 570, 64, f("a marca que")), texto("marca que a própria empresa criou", 440, 555, f("a marca que"), { fs: 29, w: 330 }), texto("não dá para medir o custo", 440, 638, f("porque não dá"), { fs: 25, cor: COR.suave }), figura("lupa", 750, 570, 64, f("o gasto com")), texto("gasto com pesquisa", 1000, 555, f("o gasto com"), { fs: 29, w: 330 }), texto("vai para a despesa", 1000, 620, f("vai para a despesa"), { fs: 28, cor: "#ffa94d" })]),
      grupo(pc, null, [
        titulo("O programa: veio junto ou comprou separado?", pc, { fs: 40 }),
        painel(70, 190, 540, 440, pc + 0.4, { cor: A, titulo: "IMOBILIZADO" }), figura("maquina", 260, 360, 130, f("aquele que")), figura("pc", 420, 360, 90, f("aquele que") + 0.4), texto("veio dentro da máquina", 340, 500, f("aquele que"), { fs: 33, fw: 800 }), texto("sem ele, ela nem liga", 340, 550, f("sem ele"), { fs: 29, cor: COR.suave }), tag("acompanha a máquina", 340, 600, f("esse acompanha"), { fs: 29 }),
        painel(670, 190, 540, 440, sep, { cor: A, titulo: "INTANGÍVEL" }), figura("pc", 940, 360, 130, sep + 0.2), texto("comprado separado", 940, 520, sep + 0.3, { fs: 33, fw: 800 }),
      ]),
    ];
  }),
  cena(6, (f) => {
    const um = f("o primeiro"), dois = f("o segundo");
    return [
      titulo("REALIZÁVEL A LONGO PRAZO", f("no realizável")), texto("o que eu recebo depois de 12 meses", 640, 168, f("o que eu recebo"), { fs: 33 }),
      tag("e dois que vão de qualquer jeito", 640, 222, f("e tem dois"), { fs: 32 }),
      painel(60, 270, 560, 410, um, { cor: A, titulo: "1 · EMPRÉSTIMO AOS DE CASA" }), figura("socio", 180, 400, 80, um + 0.4, { nome: "sócio" }), figura("cracha", 340, 400, 80, f("para o diretor"), { nome: "diretor" }), figura("predio", 500, 400, 80, f("para a coligada"), { nome: "coligada" }),
      texto("fora dos negócios normais", 340, 540, f("fora dos"), { fs: 30 }), texto("prometeu pagar em 30 dias?", 340, 590, f("mesmo que"), { fs: 30, cor: COR.suave }), tag("longo prazo assim mesmo", 340, 642, f("quem deve"), { fs: 30 }),
      painel(660, 270, 560, 410, dois, { cor: A, titulo: "2 · TRIBUTO DIFERIDO" }), figura("fisco", 940, 420, 110, dois + 0.4), texto("nunca fica no circulante", 940, 550, f("ele nunca"), { fs: 32, fw: 800 }), texto("crédito por prejuízo fiscal", 940, 600, f("apareceu crédito"), { fs: 30, cor: COR.suave }), tag("longo prazo", 940, 648, f("longo prazo", 2), { fs: 30 }),
    ];
  }),
  cena(7, (f) => {
    const tc = f("caixa de"), tot = f("ativo total"), nc = f("no não circulante"), menos = f("as duas contas");
    return [
      titulo("O ativo da loja", f("vamos somar"), { y: 100, fs: 38 }),
      calculo(60, 140, 560, [[tc, "Caixa", 10], [f("clientes de"), "Clientes", 30], [f("e estoques"), "Estoques", 22], [f("menos dois"), "não espera receber", "− 2.000", { cor: "#ff8787" }], [f("sessenta mil"), "Circulante", 60, { total: true }]], { de: f("no circulante"), titulo: "CIRCULANTE", fs: 34 }),
      calculo(660, 140, 560, [[f("a participação"), "Coligada", 50], [f("e o veículo"), "Veículo", 60], [f("que já perdeu"), "depreciação", "− 20.000", { cor: "#ff8787" }], [f("noventa mil"), "Não circulante", 90, { total: true }]], { de: nc, titulo: "NÃO CIRCULANTE", fs: 34 }),
      (t) => { const k = p(t, tot, 0.5); com({ a: k, y: (1 - k) * 20 }, () => { ret(300, 556, 680, 84, { cor: A, r: 14 }); txt("ATIVO TOTAL", 330, 600, { fs: 36, fw: 900, a: "left" }); txt("150.000", 950, 600, { fs: 42, fw: 900, a: "right" }); }); },
      texto("as que diminuem entram com sinal de menos", 640, 678, menos, { fs: 33, cor: "#ff8787" }),
    ];
  }),
  cena(8, (f) => {
    const peg = f("a loja pegou"), doze = f("vencem doze"), resto = f("o resto"), ano = f("e na foto"), esc = f("escorregam");
    return [
      titulo("No passivo, só o prazo decide", f("no passivo")),
      (t) => {
        const k = p(t, peg, 0.5);
        com({ a: k }, () => {
          txt("120.000 em 60 parcelas de 2.000", 640, 186, { fs: 36, fw: 800 });
          const c = p(t, doze, 0.8, vaivem), d = p(t, esc, 1, vaivem);
          for (let i = 0; i < 60; i++) { const col = i % 12, lin0 = Math.floor(i / 12), e = p(t, peg + 0.3 + i * 0.02, 0.3), cai = lin0 === 0 ? c : lin0 === 1 ? d * 0.999 : 0, some = lin0 === 0 ? d : 0; const x = mistura(230 + col * 70, 100 + col * 44, cai), y = mistura(250 + lin0 * 46, lin0 === 0 || cai ? 600 : 0, cai); com({ a: e * (1 - some) }, () => { ret(x, y, mistura(60, 38, cai), 34, { cor: lin0 === 0 || (lin0 === 1 && d > 0.5) ? "#ff8787" : P, r: 6, borda: "#fff", esp: 1.5 }); }); }
        });
      },
      tag("próximos 12 meses = 24.000", 350, 520, f("vinte e quatro"), { fs: 32, ate: ano - 0.1 }), texto("CIRCULANTE", 350, 566, f("isso é circulante"), { fs: 34, fw: 900, cor: "#ff8787" }),
      tag("o resto = 96.000", 940, 520, resto, { fs: 32, ate: ano - 0.1 }), texto("NÃO CIRCULANTE", 940, 566, resto + 1, { fs: 34, fw: 900, cor: "#ffa8a8" }),
      texto("a mesma dívida mora em dois lugares", 940, 622, f("a mesma dívida"), { fs: 29, ate: ano - 0.1 }),
      figura("foto", 800, 630, 52, ano), texto("foto do ano que vem: mais 12 escorregam", 1030, 630, ano + 0.2, { fs: 29, w: 330 }),
    ];
  }),
  cena(9, (f) => {
    const pg = f("o cliente pagou"), dev = f("mas a loja"), ent = f("o dinheiro entrou");
    return [
      titulo("O cliente pagou ANTES de receber", pg),
      figura("sacola", 250, 320, 130, pg, { nome: "cliente" }), figura("casa", 1030, 320, 130, pg, { nome: "loja", disco: false }),
      voa("din", "pagou", [360, 300], [920, 300], ent - 0.1, { dur: 1.3 }), flecha(900, 400, 380, 400, dev, { traco: [14, 12], cor: "#ff8787" }), figura("merc", 640, 400, 70, dev + 0.2), texto("falta entregar", 640, 490, dev + 0.3, { fs: 32, cor: "#ff8787" }),
      tag("adiantamento de cliente = PASSIVO", 640, 600, f("então adiantamento"), { cor: P, txtCor: "#fff", fs: 42 }),
    ];
  }),
  cena(10, (f) => {
    const luc = f("sentiu falta"), dim = f("e duas que");
    return [
      painel(60, 84, 560, 600, 0, { cor: PL, titulo: "O QUE É DOS DONOS" }),
      [["Capital social", "capital social"], ["Reservas de capital", "reservas de capital"], ["Ajustes de avaliação patrimonial", "ajustes de"], ["Reservas de lucros", "reservas de lucros"]].map(([n, q], i) => tag(`+ ${n}`, 340, 184 + i * 72, f(q), { cor: "#fff", fs: 29 })),
      [["Ações em tesouraria", "as ações em"], ["Prejuízos acumulados", "e os prejuízos"]].map(([n, q], i) => tag(`− ${n}`, 340, 500 + i * 76, f(q), { cor: "#ffc9c9", fs: 29 })), texto("diminuem", 340, 646, dim, { fs: 27, cor: "#ff8787" }),
      painel(660, 84, 560, 600, luc, { cor: COR.linha, titulo: "LUCROS ACUMULADOS?" }),
      figura("maco", 940, 220, 110, luc + 0.3), texto("na sociedade por ações, o lucro\ntem que ganhar um destino", 940, 350, f("o lucro do ano"), { fs: 30, w: 520 }),
      flecha(890, 400, 810, 460, f("vira dividendo"), { esp: 6 }), tag("dividendo", 800, 495, f("vira dividendo"), { fs: 31 }), flecha(990, 400, 1070, 460, f("ou vira"), { esp: 6 }), tag("reserva", 1080, 495, f("ou vira"), { fs: 31 }),
      texto("só o PREJUÍZO pode ficar acumulado", 940, 606, f("só o prejuízo"), { fs: 32, fw: 900, cor: COR.amarelo, w: 500 }),
    ];
  }),
  cena(11, (f) => {
    const q = f("isso foi lucro"), a = f("a ação valia"), b = f("já a reserva");
    return [
      titulo("Isso foi LUCRO?", q, { fs: 54 }),
      painel(60, 180, 560, 480, a, { cor: PL, titulo: "RESERVA DE CAPITAL" }), figura("acao", 180, 320, 100, a, { nome: "valia 1,00" }), flecha(270, 320, 360, 320, f("e o investidor"), { esp: 6 }), figura("din", 460, 320, 100, f("e o investidor"), { nome: "pagou 1,50" }),
      tag("0,50 do bolso dele", 340, 500, f("os cinquenta centavos"), { fs: 34 }), texto("NÃO foi lucro", 340, 575, f("não foi lucro"), { fs: 38, fw: 900, cor: "#ff8787" }),
      painel(660, 180, 560, 480, b, { cor: PL, titulo: "RESERVA DE LUCROS" }), figura("cofre", 940, 320, 100, b + 0.2, { nome: "reserva legal" }), tag("saiu do lucro", 940, 500, f("saiu do lucro"), { fs: 34 }), texto("FOI lucro", 940, 575, f("e guardou"), { fs: 38, fw: 900, cor: "#8ce99a" }),
    ];
  }),
  cena(12, (f) => {
    const dona = f("a nossa loja"), lucrou = f("essa empresa"), nossos = f("trinta mil são"), inv = f("o investimento cresce"), rec = f("e entra uma"), div = f("depois quando"), ent = f("o dinheiro entra"), dim = f("e o investimento diminui"), r1 = f("lucro da"), r2 = f("dividendo da");
    return [
      titulo("EQUIVALÊNCIA PATRIMONIAL", 0),
      grupo(dona, null, [figura("casa", 170, 250, 110, dona, { nome: "nossa loja", disco: false }), flecha(270, 250, 480, 250, dona + 0.6, { esp: 8 }), tag("30%", 375, 205, f("trinta por cento"), { fs: 36 }), figura("predio", 590, 250, 120, f("de outra"), { nome: "a outra empresa" })]),
      tag("lucrou 100.000", 850, 220, lucrou, { cor: COR.verde, txtCor: "#fff", fs: 34 }), tag("30.000 são nossos", 1060, 290, nossos, { fs: 34 }),
      fluxo({ inv: { g: "A", nome: "Investimento", ic: "acao", x: 480, y: 440, v: 150 }, rec: { g: "R", nome: "Receita (DRE)", ic: "moeda", x: 60, y: 440 }, cx: { g: "A", nome: "Caixa", ic: "din", x: 900, y: 440 } }, [{ t: inv, de: "rec", para: "inv", v: 30, ic: "moeda", ate: div }, { t: ent, de: "inv", para: "cx", v: 9, dur: 1.4 }], { entra: nossos + 0.5, W: 320, H: 116, fs: 29 }),
      texto("lucro da investida = RECEITA", 340, 630, r1, { fs: 35, fw: 900, cor: "#8ce99a" }), texto("dividendo da investida = TROCA", 930, 630, r2, { fs: 35, fw: 900, cor: COR.amarelo }),
    ];
  }),
  cena(13, (f) => levar(f("para levar"), [[f("a foto tem"), "A foto tem dois lados, e eles são iguais", { cor: COR.amarelo, ic: "foto" }], [f("no ativo"), "Ativo: o que a empresa faz com o bem?", { cor: A, ic: "carro" }], [f("no passivo"), "Passivo: quando vence?", { cor: P, ic: "cal" }], [f("e as quatro"), "Vou receber · investi · uso · não toco", { cor: PL, ic: "predio" }]])),
];
function quadro(x, y, de) { return (t) => { const k = p(t, de, 0.5); com({ a: k, x, y }, () => { ret(-75, -58, 150, 116, { cor: "#c98b4a", r: 4 }); ret(-60, -44, 120, 88, { cor: "#a5d8ff", r: 2 }); lin([[-60, 44], [-20, -8], [10, 24], [34, -2], [60, 44]], { cheio: "#40c057", esp: 0, fecha: true }); }); }; }
