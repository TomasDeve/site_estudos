// Lançamentos e livros: partidas dobradas, fórmulas, consertos, Diário e Razão.
import { balanca, bloco, com, COR, dc, folha, GR, icone, lin, mil, p, pilha, pulso, ret, txt, vaivem } from "../motor.js";
import { calculo, cena, conta, cruz, duelo, figura, flecha, fluxo, grupo, lancamento, levar, lista, painel, palavra, recado, tag, texto, titulo, vis, visto, voa } from "../pecas.js";

const A = GR.A.cor, P = GR.P.cor, PL = GR.PL.cor;

export const cenas = [
  cena(0, (f) => {
    const ca = f("a loja comprou"), en = f("deu vinte"), fi = f("e financiou"), pf = f("para onde foi"), d = f("débito em veículos"), c1 = f("crédito em bancos"), c2 = f("crédito em financiamentos"), se = f("sessenta de"), re = f("essa é"), rp = f("repare que"), ve = f("ela também");
    return [
      grupo(0, se - 0.1, [fluxo({ ba: { g: "A", nome: "Bancos", ic: "banco", x: 50, y: 110, v: 50 }, fi: { g: "P", nome: "Financiamentos", ic: "divida", x: 50, y: 270, v: 0 }, ve: { g: "A", nome: "Veículos", ic: "carro", x: 470, y: 190, v: 0 } }, [{ t: en, de: "ba", para: "ve", v: 20, ic: "din", dur: 1.1, ate: pf }, { t: fi, de: "fi", para: "ve", v: 40, ic: "din", dur: 1.1, ate: pf }], { W: 300, H: 118 }), figura("carro", 1030, 220, 130, ca, { nome: "60.000", fs: 40 })]),
      lancamento(200, 440, 880, [["D", "Veículos", 60, d], ["C", "Bancos", 20, c1], ["C", "Financiamentos", 40, c2]], { de: pf, ate: se - 0.1, titulo: "como vai para o papel", fs: 33 }),
      (t) => { const k = vis(t, se); if (k <= 0) return; com({ a: k }, () => { const [xe, ye, xd, yd] = balanca(640, 560, 0, { luz: t > se + 1.4 ? 1 : 0 }); pilha(t, xe, ye, [{ nome: "Veículos", v: 60, g: "A", t0: se }], { px: 3.4, fs: 27, w: 260 }); pilha(t, xd, yd, [{ nome: "Financiam.", v: 40, g: "P", t0: se + 0.7 }, { nome: "Bancos", v: 20, g: "A", t0: se + 0.9 }], { px: 3.4, fs: 27, w: 260 }); }); },
      titulo("PARTIDAS DOBRADAS", re, { ate: ve - 0.1 }), texto("total dos débitos = total dos créditos", 640, 170, f("o total dos"), { fs: 36, ate: ve - 0.1 }), tag("igual é o VALOR, não a quantidade de contas", 640, 640, rp, { fs: 34, ate: ve - 0.1 }),
      titulo("MÉTODO VENEZIANO", ve), texto("do livro de Luca Pacioli", 640, 170, f("por causa do"), { fs: 36 }), figura("livro", 640, 290, 84, f("por causa do")),
    ];
  }),
  cena(1, (f) => {
    const L = [["DATA", "10 de março", f("a data")], ["CONTA DEBITADA", "D  Veículos", f("a conta debitada")], ["CONTA CREDITADA", "C  Bancos", f("a conta creditada")], ["HISTÓRICO", "compra de um carro de entrega, à vista", f("o histórico")], ["VALOR", "60.000", f("e o valor")]];
    return [titulo("Todo lançamento tem 5 partes", 0), (t) => { const k = p(t, 0.3, 0.5); com({ a: k }, () => folha(380, 170, 800, 500)); }, L.map(([n, s, q], i) => [tag(n, 190, 225 + i * 97, q, { fs: 27 }), flecha(330, 225 + i * 97, 400, 225 + i * 97, q + 0.2, { esp: 6 }), texto(s, 430, 225 + i * 97, q + 0.3, { fs: 37, fw: 900, a: "left", cor: COR.tinta, max: 730 })])];
  }),
  cena(2, (f) => {
    const Q = [["1ª", 1, 1, f("um débito e um")], ["2ª", 1, 3, f("um débito e vários")], ["3ª", 3, 1, f("vários débitos e")], ["4ª", 3, 3, f("vários dos dois")]], g = f("para não"), um = f("um dois"), te = f("a terceira é");
    return [
      titulo("Conte as contas de cada lado", 0),
      Q.map(([n, a, b, q], i) => (t) => { const k = p(t, q, 0.4), x = 40 + i * 305, foco = t > g ? (i === 1 || (i === 2 && t > te) ? 1 : 0.35) : 1; com({ a: k * foco, y: (1 - k) * 20 }, () => { ret(x, 170, 285, 370, { cor: COR.painel, r: 16, borda: i === 1 && t > g ? COR.amarelo : COR.linha, esp: 5 }); txt(`${n} fórmula`, x + 142, 212, { fs: 31, fw: 900, cor: COR.amarelo }); for (let j = 0; j < a; j++) com({ a: p(t, q + 0.3 + j * 0.15, 0.3) }, () => dc("D", x + 80, 300 + j * 80, 30)); for (let j = 0; j < b; j++) com({ a: p(t, q + 0.9 + j * 0.15, 0.3) }, () => dc("C", x + 205, 300 + j * 80, 30)); lin([[x + 142, 262], [x + 142, 515]], { cor: COR.linha, esp: 3 }); }); }),
      texto("guarde só a segunda: um, dois", 640, 600, um, { fs: 42, fw: 900, cor: COR.amarelo }), texto("um débito, dois créditos. A terceira é ela virada.", 640, 660, f("um débito dois"), { fs: 33 }),
    ];
  }),
  cena(3, (f) => {
    const s = f("os sócios"), nc = f("mas não conte"), a = f("débito em caixa"), b = f("débito em veículos"), c = f("só capital"), t3 = f("dois débitos"), fo = f("terceira fórmula");
    return [
      titulo("Conte CONTAS, não conte coisas", nc), figura("socio", 180, 300, 110, s, { nome: "sócios" }), figura("din", 420, 220, 84, s + 1, { nome: "dinheiro" }), figura("carro", 420, 430, 84, s + 1.5, { nome: "carro" }), flecha(270, 290, 340, 240, s + 0.9, { esp: 7 }), flecha(270, 330, 340, 410, s + 1.3, { esp: 7 }),
      lancamento(560, 220, 660, [["D", "Caixa", "", a], ["D", "Veículos", "", b], ["C", "Capital social", "", c]], { de: a, fs: 36, titulo: "no lançamento" }),
      texto("2 débitos, 1 crédito", 890, 520, t3, { fs: 40, fw: 900 }), tag("3ª FÓRMULA", 890, 600, fo, { fs: 50 }),
    ];
  }),
  cena(4, (f) => {
    const no = f("ninguém apaga"), la = f("lançaram uma"), er = f("está tudo"), co = f("então faça"), d = f("débito em caixa"), c = f("crédito em estoques"), vo = f("as duas contas"), es = f("estorno");
    return [
      texto("ninguém apaga nada: o conserto é um lançamento novo", 640, 104, no, { fs: 34, cor: COR.suave }),
      fluxo({ cx: { g: "A", nome: "Caixa", ic: "din", x: 90, y: 190, v: 10 }, es: { g: "A", nome: "Estoques", ic: "merc", x: 890, y: 190, v: 6 } }, [{ t: la + 0.8, de: "cx", para: "es", v: 2, dur: 1.2, ic: "din", ate: er }, { t: d, de: "es", para: "cx", v: 2, dur: 1.4, ic: "din" }], { entra: la - 0.3, W: 300, H: 120 }),
      lancamento(90, 370, 500, [["D", "Estoques", 2, la + 0.8], ["C", "Caixa", 2, la + 1.3]], { de: la, titulo: "compra que nunca aconteceu", fs: 32 }), cruz(340, 460, 66, er), lancamento(690, 370, 500, [["D", "Caixa", 2, d], ["C", "Estoques", 2, c]], { de: co, titulo: "o contrário", fs: 32 }),
      tag("TUDO ERRADO = ESTORNO", 640, 630, es, { fs: 50, cor: COR.vermelho, txtCor: "#fff" }), texto("voltam ao que eram", 640, 250, vo, { fs: 32, fw: 900, cor: "#8ce99a" }),
    ];
  }),
  cena(5, (f) => {
    const c = f("compraram um"), lv = f("e lançaram"), va = f("o valor está"), so = f("só a casa"), ti = f("tire de"), le = f("e leve"), tr = f("transferência"), ba = f("no banco ninguém"), vo = f("essa você"), no = f("no estorno volta"), na = f("na transferência só");
    return [
      titulo("A conta errada", so, { ate: vo - 0.1, y: 96, fs: 40 }), figura("pc", 140, 200, 96, c, { nome: "4.000" }),
      fluxo({ ba: { g: "A", nome: "Banco", ic: "banco", x: 300, y: 150, v: 20, brilho: ba }, ve: { g: "A", nome: "Veículos", ic: "carro", x: 300, y: 340, v: 60 }, co: { g: "A", nome: "Computadores", ic: "pc", x: 850, y: 340, v: 0 } }, [{ t: lv, de: "ba", para: "ve", v: 4, dur: 1, ic: "pc", ate: va + 1 }, { t: ti + 0.3, de: "ve", para: "co", v: 4, ic: "pc", dur: 1.9 }], { entra: c, W: 330, H: 122 }),
      texto("o valor e o banco estão certos", 1000, 210, va, { fs: 31, cor: "#8ce99a", max: 480 }), texto("só a casa está errada", 1000, 260, so, { fs: 31, cor: "#ff8787" }),
      tag("CONTA ERRADA = TRANSFERÊNCIA", 640, 540, tr, { fs: 46, cor: "#2b6cb0", txtCor: "#fff" }), texto("no banco, ninguém mexe", 640, 610, ba, { fs: 31, ate: vo - 0.1 }),
      texto("você já marcou como estorno", 640, 104, vo, { fs: 32, cor: "#ffa94d" }), texto("estorno: volta tudo", 380, 640, no, { fs: 34, fw: 900 }), texto("transferência: muda de casa", 920, 640, na, { fs: 34, fw: 900 }),
    ];
  }),
  cena(6, (f) => {
    const c = f("o cliente pagou"), l = f("e lançaram"), ce = f("as contas estão"), fa = f("só falta"), la = f("lance a"), co = f("complementação"), ma = f("se tivessem");
    return [
      titulo("O valor errado", 0, { y: 104 }), tag("o cliente pagou 10.000", 640, 170, c, { fs: 34 }),
      fluxo({ cl: { g: "A", nome: "Clientes", ic: "receber", x: 110, y: 240, v: 10 }, cx: { g: "A", nome: "Caixa", ic: "din", x: 840, y: 240, v: 0 } }, [{ t: l, de: "cl", para: "cx", v: 8, dur: 1, ate: ce }, { t: la, de: "cl", para: "cx", v: 2, dur: 1.4 }], { entra: c, W: 330, H: 122 }),
      (t) => { const k = p(t, l, 0.4); if (k <= 0) return; com({ a: k }, () => { const u = 70, v = 8 * p(t, l + 0.3, 0.8, vaivem), e = 2 * p(t, la + 0.3, 0.8, vaivem); ret(290, 430, 700, 76, { borda: COR.suave, esp: 3, traco: [9, 8], r: 10 }); ret(290, 430, u * v, 76, { cor: A, r: 10 }); txt("lançaram 8.000", 290 + 280, 469, { fs: 32, fw: 900 }); if (e) { ret(290 + u * 8 + 3, 430, u * e - 3, 76, { cor: COR.verde, r: 10 }); txt("+2.000", 290 + u * 9, 469, { fs: 30, fw: 900, max: 130 }); } }); },
      texto("contas certas, só falta valor", 640, 548, fa, { fs: 32, cor: COR.suave, ate: co }), tag("VALOR ERRADO = COMPLEMENTAÇÃO", 640, 590, co, { fs: 46, cor: COR.verde, txtCor: "#fff" }), texto("lançou a mais? A diferença vai ao contrário", 640, 662, ma, { fs: 31 }),
    ];
  }),
  cena(7, (f) => [titulo("O que está errado?", 0, { fs: 54 }), [["TUDO", "ESTORNO", "lixo", COR.vermelho, "tudo"], ["A CONTA", "TRANSFERÊNCIA", "casa", "#2b6cb0", "a conta"], ["O VALOR", "COMPLEMENTAÇÃO", "moeda", COR.verde, "o valor"]].map(([a, b, ic, cor, q], i) => { const t0 = f(q), y = 240 + i * 150; return [figura(ic, 160, y, 76, t0), texto(a, 250, y, t0, { fs: 46, fw: 900, a: "left" }), flecha(520, y, 690, y, t0 + 0.4), tag(b, 960, y, t0 + 0.7, { cor, txtCor: "#fff", fs: 46 })]; })]),
  cena(8, (f) => {
    const a = f("o diário guarda"), a2 = f("o que aconteceu"), b = f("o razão guarda"), b2 = f("quanto tem"), ba = f("é dele"), ob = f("o diário é"), ne = f("e o razão também"), pv = f("numa prova"), fa = f("ele era facultativo"), cx = f("já o livro"), q = f("e a empresa");
    return [
      duelo({ nome: "DIÁRIO: por DATA", cor: "#2b6cb0", ic: "cal", de: a, linhas: [[a2, "o que aconteceu no dia 10?"], [ob, "obrigatório", "#8ce99a"]] }, { nome: "RAZÃO: por CONTA", cor: "#862e9c", ic: "livro", de: b, linhas: [[b2, "quanto tem no banco?"], [ba, "daqui sai o balancete", COR.amarelo], [ne, "também é necessário", "#8ce99a"]] }, { y: 84, h: 400, fs: 33 }),
      palavra(540, ["o Razão é", "facultativo", ""], "NECESSÁRIO", { de: pv, tE: fa, tC: f("o veneno"), ate: cx - 0.1, fs: 46 }),
      tag("Caixa: livro AUXILIAR", 640, 550, cx, { fs: 42, cor: "#d8e6ff" }), texto("a empresa pode ter quantos auxiliares quiser", 640, 630, q, { fs: 33 }),
    ];
  }),
  cena(9, (f) => {
    const a = f("extrínseca é"), b = f("intrínseca é"), E1 = [["folhas numeradas", "folhas numeradas"], ["encadernação", "encadernação"], ["termos de abertura e encerramento", "termo de abertura"], ["assinatura e autenticação", "assinatura e"]], I = [["língua e moeda do país", "língua e"], ["ordem de data", "ordem de"], ["sem rasura", "sem rasura"], ["sem espaço em branco", "e sem espaço"]], d = f("e sempre com");
    return [
      duelo({ nome: "EXTRÍNSECA: por fora", cor: "#a0682a", ic: "livro", de: a, linhas: E1.map(([s, q]) => [f(q), s]) }, { nome: "INTRÍNSECA: por dentro", cor: "#2b8a9e", ic: "contrato", de: b, linhas: I.map(([s, q]) => [f(q), s]) }, { y: 90, h: 500, fs: 32 }),
      tag("sem documento, não existe lançamento", 640, 650, d, { fs: 42 }),
    ];
  }),
  cena(10, (f) => levar(0.01 + f("para levar"), [[f("o total"), "Total dos débitos = total dos créditos", { cor: COR.amarelo, ic: "din" }], [f("na fórmula"), "Na fórmula, conte as contas, não as coisas", { cor: A, ic: "livro" }], [f("tudo errado"), "Tudo: estorno · Conta: transferência · Valor: complementação", { cor: COR.vermelho, ic: "lupa" }], [f("diário é"), "Diário é por data, Razão é por conta", { cor: PL, ic: "cal" }]], { fs: 34 })),
];
