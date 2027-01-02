// Balancete de verificação, contado como o mês de uma loja. Os números andam em milhares (25 = 25.000) e fecham:
// capital 25, compra a prazo 50, venda 40, custo 20, pagamento 35, aluguel 10 → balancete 80 = 80, lucro 10, PL 35.
import { balanca, bloco, bola, caixinha, carimbo, cartao, certo, com, COR, ctx, dc, entre, etiqueta, folha, GR, icone, inclina, larg, lim, lin, mil, mistura, mola, p, pilha, pulso, razonete, ret, rico, seta, tanque, txt, vaivem, xis } from "../motor.js";

/** Valor que muda ao longo do tempo: [[segundo, quanto soma], …]. */
const soma = (t, mov, dur = 0.7) => mov.reduce((s, [ini, v]) => s + v * p(t, ini, dur, vaivem), 0);
/** Ícone que viaja por cima do mapa, com o rastro e o valor. */
function viaja(t, ini, dur, de, para, ic, valor, { cor = COR.amarelo, alto = 70 } = {}) {
  const k = p(t, ini, dur, vaivem), some = 1 - p(t, ini + dur - 0.05, 0.4);
  if (t < ini || some <= 0) return;
  const P = (u) => [mistura(de[0], para[0], u), mistura(de[1], para[1], u) - Math.sin(u * Math.PI) * alto];
  const [x, y] = P(k), pts = Array.from({ length: 25 }, (_, i) => P((i / 24) * k));
  com({ a: some }, () => {
    lin(pts, { cor, esp: 7, traco: [2, 15] });
    com({ x, y, s: mistura(0.6, 1, p(t, ini, 0.3)) * mistura(0.45, 1, some) * (1 + 0.1 * Math.sin(k * Math.PI)) }, () => {
      bola(0, 0, 41, "#fff", cor, 6);
      icone(ic, 0, 0, 58);
      etiqueta(mil(valor), 0, 56, { cor, fs: 25, h: 36, pad: 12 });
    });
  });
}
const armario = (x, y, w, h, g, sub, nome = GR[g].nome) => {
  ret(x, y, w, h, { cor: COR.painel, borda: GR[g].cor, esp: 4, r: 14 });
  ret(x, y, w, 40, { cor: GR[g].cor, r: 14 });
  ret(x, y + 22, w, 18, { cor: GR[g].cor, r: 0 });
  txt(nome, x + 14, y + 21, { fs: 24, fw: 900, a: "left" });
  if (sub) txt(sub, x + w - 12, y + 21, { fs: 19, fw: 600, a: "right", cor: "#fff" });
};
const totais = (xe, xd, y, e, d, fs = 36) => { txt(mil(e), xe, y, { fs, fw: 900 }); txt(mil(d), xd, y, { fs, fw: 900 }); };

/* ---------- 0. a ideia ---------- */
const ideia = {
  trechos: [0],
  monta(f) {
    const tudo = f("tudo o que mexe"), deb = f("o débito"), cre = f("o crédito"), mesmo = f("o valor é sempre"), mes = f("juntar as anotações"), igual = f("os dois lados têm"), so = f("o balancete é só"), bal = f("uma balança"), loja = f("vamos montar"), portas = f("abrindo as portas");
    const pares = [30, 14, 42, 20, 26, 12, 34, 18].map((v, i) => ({ v, t0: mes + 0.1 + i * 0.3, g: ["A", "PL", "P", "R", "D", "A", "P", "A"][i], g2: ["R", "A", "A", "A", "P", "PL", "A", "R"][i] }));
    return (t) => {
      // um fato vira duas anotações do mesmo valor
      com({ a: 1 - p(t, mes - 0.35, 0.3) }, () => {
        const abre = p(t, deb, 0.7, vaivem);
        const centro = 1 - p(t, deb - 0.75, 0.7, vaivem);
        com({ a: p(t, tudo, 0.35) * centro }, () => txt("BALANCETE DE VERIFICAÇÃO", 640, 150, { fs: 62, fw: 900, cor: COR.amarelo }));
        com({ a: p(t, tudo + 1.6, 0.4) * centro }, () => txt("mexeu com o patrimônio, anota dos dois lados", 640, 566, { fs: 38, cor: COR.suave }));
        com({ a: p(t, tudo + 0.1, 0.5), x: 640 * (1 - (1 + 0.25 * centro)), y: 170 * centro, s: 1 + 0.25 * centro }, () => {
          cartao(440, 130, 400, 130, { borda: COR.amarelo, r: 20 });
          icone("din", 520, 195, 90);
          txt("um fato", 690, 172, { fs: 30, cor: COR.suave });
          txt("100.000", 690, 216, { fs: 44, fw: 900 });
        });
        for (const [q, x, ini, nome] of [["D", 380, deb, "débito"], ["C", 900, cre, "crédito"]]) {
          const k = p(t, ini, 0.7, vaivem);
          if (k <= 0) continue;
          seta(mistura(640, x, 0.35), 272, x, 380, { k, cor: COR.suave, esp: 6 });
          com({ a: k, x: mistura(640 - x, 0, k), y: (1 - k) * -150 }, () => {
            cartao(x - 190, 400, 380, 170, { borda: "#dbe3f7", r: 20 });
            dc(q, x - 120, 485, 42);
            txt(nome, x + 45, 450, { fs: 32, cor: COR.suave });
            txt("100.000", x + 45, 505, { fs: 48, fw: 900, cor: t > mesmo ? COR.amarelo : COR.texto });
          });
        }
        if (abre) com({ x: 640, y: 485, a: p(t, mesmo, 0.3), s: mola(p(t, mesmo, 0.5, (x) => x)) }, () => txt("=", 0, 0, { fs: 110, fw: 900, cor: COR.amarelo }));
        com({ a: p(t, mesmo + 0.4, 0.4) }, () => txt("sempre o mesmo valor", 640, 640, { fs: 38, fw: 800, cor: COR.amarelo }));
      });
      // o mês inteiro cai nos dois pratos ao mesmo tempo
      const vis = p(t, mes - 0.1, 0.4) * (1 - p(t, loja - 0.3, 0.3));
      com({ a: vis }, () => {
        const [xe, ye, xd, yd] = balanca(640, 680, 0, { luz: t > igual + 0.6 ? 1 : 0 });
        pilha(t, xe, ye, pares.map((i) => ({ ...i, nome: null, valor: null, de: [xe - 120, -60, 240, i.v * 1.3] })), { px: 1.3 });
        pilha(t, xd, yd, pares.map((i) => ({ ...i, g: i.g2, nome: null, valor: null, de: [xd - 120, -60, 240, i.v * 1.3] })), { px: 1.3 });
        com({ a: 1 - p(t, so - 0.2, 0.3) }, () => txt("um mês de anotações", 640, 130, { fs: 36, cor: COR.suave }));
        const k = p(t, igual, 0.5);
        com({ a: k * (1 - p(t, so - 0.2, 0.3)), y: (1 - k) * 16 }, () => txt("os dois lados dão igual", 640, 190, { fs: 42, fw: 900, cor: COR.verde }));
        com({ a: p(t, so, 0.4) }, () => rico([["BALANC", t > bal ? COR.amarelo : COR.texto], ["ETE"]], 640, 140, { fs: 84, fw: 900 }));
        com({ a: p(t, bal, 0.4), y: (1 - p(t, bal, 0.4)) * 14 }, () => rico([["é uma "], ["BALANÇA", COR.amarelo]], 640, 222, { fs: 46, fw: 900 }));
      });
      // a loja abre as portas
      com({ a: p(t, loja - 0.05, 0.4) }, () => {
        const sobe = p(t, portas - 0.3, 1.1, vaivem);
        ret(390, 250, 500, 350, { cor: "#e9ecef", r: 6 });
        ret(440, 350, 190, 250, { cor: "#ffe8b3", r: 4 });
        ret(440, 350, 190, 250 * (1 - sobe), { cor: "#868e96", r: 4 });
        for (let y = 362; y < 350 + 250 * (1 - sobe); y += 16) lin([[444, y], [626, y]], { cor: "#5c677d", esp: 3 });
        ret(670, 370, 180, 130, { cor: "#a5d8ff", r: 6, borda: "#5c677d" });
        icone("merc", 720, 455, 74);
        icone("merc", 800, 455, 74);
        for (let i = 0; i < 10; i++) { const x = 370 + i * 54; ctx().beginPath(); ctx().moveTo(x, 200); ctx().lineTo(x + 54, 200); ctx().lineTo(x + 54, 262); ctx().arc(x + 27, 262, 27, 0, Math.PI); ctx().closePath(); ctx().fillStyle = i % 2 ? "#fff" : COR.vermelho; ctx().fill(); }
        ret(470, 120, 340, 74, { cor: COR.amarelo, r: 12 });
        txt("LOJA", 640, 158, { fs: 46, fw: 900, cor: COR.tinta });
        lin([[300, 602], [980, 602]], { cor: COR.suave, esp: 6 });
        com({ a: p(t, portas, 0.5) }, () => txt("primeiro mês", 640, 656, { fs: 34, cor: COR.suave }));
      });
    };
  },
};

/* ---------- 1 a 4. o mês da loja: o dinheiro anda entre as caixinhas ---------- */
const mes = {
  trechos: [1, 4],
  monta(f) {
    const B = { caixa: [32, 240], estoques: [32, 452], forn: [314, 240], capital: [314, 512], receita: [596, 236], custo: [596, 396], despesa: [596, 556] };
    const W = 238, H = 104, meio = (id) => [B[id][0] + H * 0.42, B[id][1] + H / 2];
    const F = [
      { n: 1, t: f("os sócios colocam"), txt: "Os sócios colocam 25.000 no caixa", v: 25, ic: "din", de: "capital", para: "caixa", voa: f("o dinheiro veio"), sai: f("do capital"), cai: f("para o caixa"), gd: "A", gc: "PL" },
      { n: 2, t: f("a loja compra"), txt: "Compra 50.000 em mercadorias, a prazo", v: 50, ic: "merc", de: "forn", para: "estoques", voa: f("a mercadoria entra"), sai: f("de uma dívida"), cai: f("no estoque"), gd: "A", gc: "P" },
      { n: 3, t: f("agora a loja vende"), txt: "Vende por 40.000, à vista", v: 40, ic: "din", de: "receita", para: "caixa", voa: f("o dinheiro vai"), sai: f("veio da receita"), cai: f("para o caixa", 2), gd: "A", gc: "R" },
      { n: 4, t: f("só que a mercadoria"), txt: "A mercadoria vendida tinha custado 20.000", v: 20, ic: "merc", de: "estoques", para: "custo", voa: f("sai do estoque"), sai: f("sai do estoque"), cai: f("vira custo"), menosDe: 1, gd: "D", gc: "A" },
      { n: 5, t: f("a loja paga"), txt: "Paga 35.000 ao fornecedor", v: 35, ic: "din", de: "caixa", para: "forn", voa: f("o caixa diminui"), sai: f("o caixa diminui"), cai: f("a dívida também"), menosDe: 1, menosPara: 1, gd: "P", gc: "A" },
      { n: 6, t: f("e paga dez"), txt: "Paga 10.000 de aluguel", v: 10, ic: "aluguel", de: "caixa", para: "despesa", voa: f("sai do caixa"), sai: f("sai do caixa"), cai: f("vira despesa"), menosDe: 1, gd: "D", gc: "A" },
    ];
    const nomes = { caixa: ["A", "Caixa", "din"], estoques: ["A", "Estoques", "merc"], forn: ["P", "Fornecedores", "divida"], capital: ["PL", "Capital", "socio"], receita: ["R", "Receita", "moeda"], custo: ["D", "Custo", "merc"], despesa: ["D", "Despesa", "aluguel"] };
    const mov = Object.fromEntries(Object.keys(B).map((id) => [id, F.flatMap((x) => [...(x.de === id ? [[x.sai, x.menosDe ? -x.v : x.v]] : []), ...(x.para === id ? [[x.cai, x.menosPara ? -x.v : x.v]] : [])])]));
    const regra = f("débito é para"), regraC = f("crédito é de"), olhe = f("olhe a balança"), seis = f("foram seis"), porque = f("o mesmo peso");
    return (t) => {
      const i = F.findLastIndex((x) => x.t <= t + 0.15), x = F[Math.max(0, i)], fim = F[i + 1]?.t ?? 1e9;
      // em cima: o fato e o lançamento
      com({ a: p(t, x.t, 0.35) * (1 - p(t, fim - 0.35, 0.2)) }, () => {
        bola(46, 92, 24, COR.amarelo);
        txt(String(x.n), 46, 94, { fs: 30, fw: 900, cor: COR.tinta });
        txt(x.txt, 84, 93, { fs: 33, fw: 800, a: "left" });
        const k = p(t, x.cai, 0.4), q = p(t, x.sai, 0.4);
        com({ a: k }, () => { dc("D", 46, 140, 17); txt(`${nomes[x.para][1]}  ${mil(x.v)}`, 76, 141, { fs: 27, a: "left" }); });
        com({ a: q }, () => { dc("C", 386, 140, 17); txt(`${nomes[x.de][1]}  ${mil(x.v)}`, 416, 141, { fs: 27, a: "left" }); });
      });
      armario(20, 172, 262, 524, "A", "bens e direitos");
      armario(302, 172, 262, 254, "P", "dívidas");
      armario(302, 442, 262, 254, "PL", "dos sócios");
      armario(584, 172, 262, 524, "N", "", "RESULTADO");
      for (const [id, [bx, by]] of Object.entries(B)) {
        const [g, nome, ic] = nomes[id], v = soma(t, mov[id]), viva = mov[id].some(([a]) => t >= a);
        const mexe = mov[id].reduce((s, [a]) => Math.max(s, entre(t, a, a + 2.4, 0.3)), 0);
        com({ a: viva ? 1 : 0.34 }, () => caixinha(bx, by, W, H, g, nome, viva ? mil(Math.round(v)) : "0", { ic, hl: mexe, fs: 25, apagada: !viva }));
        for (const [a, d] of mov[id]) { const k = entre(t, a + 0.15, a + 2.4, 0.3); if (k) com({ a: k, y: (1 - k) * (d > 0 ? 12 : -12) }, () => etiqueta(`${d > 0 ? "▲ +" : "▼ −"}${mil(Math.abs(d))}`, bx + W - 6, by - 4, { a: "right", fs: 21, h: 32, pad: 10, cor: d > 0 ? COR.verde : COR.vermelho, txtCor: "#fff" })); }
      }
      // D onde chegou, C de onde saiu
      for (const y of F) {
        const a = entre(t, y.cai, Math.min(y.cai + 5.5, (F[y.n]?.t ?? 1e9) - 0.1), 0.25), b = entre(t, y.sai, Math.min(y.sai + 5.5, (F[y.n]?.t ?? 1e9) - 0.1), 0.25);
        if (a) com({ a, x: B[y.para][0] - 2, y: B[y.para][1] + H / 2, s: 1 + 0.35 * (y.n === 1 ? pulso(t, regra, 1) : 0) }, () => dc("D", 0, 0, 21));
        if (b) com({ a: b, x: B[y.de][0] - 2, y: B[y.de][1] + H / 2, s: 1 + 0.35 * (y.n === 1 ? pulso(t, regraC, 1) : 0) }, () => dc("C", 0, 0, 21));
      }
      for (const y of F) viaja(t, y.voa, Math.max(1.1, y.cai - y.voa + 0.25), meio(y.de), meio(y.para), y.ic, y.v, { cor: y.menosDe ? "#ff922b" : COR.amarelo });
      // à direita: a balança do mês
      cartao(866, 172, 396, 524);
      txt("a balança do mês", 1064, 198, { fs: 25, cor: COR.suave });
      const pousa = F.map((y) => Math.max(y.cai, y.sai) + 0.5);
      const [xe, ye, xd, yd] = balanca(1064, 634, 0, { s: 0.56, braco: 168, prato: 262, luz: t > pousa[0] + 0.8 ? 1 : 0 });
      const P = (gr) => F.map((y, k) => ({ nome: mil(y.v), valor: null, v: y.v, g: y[gr], t0: pousa[k], de: null }));
      const e = pilha(t, xe, ye, P("gd"), { w: 142, px: 1.72, fs: 22 }), d = pilha(t, xd, yd, P("gc"), { w: 142, px: 1.72, fs: 22 });
      totais(970, 1158, 668, e.total, d.total, 30);
      if (t > olhe) { const k = pulso(t, olhe, 1.2) + pulso(t, porque, 1.6); ret(866, 172, 396, 524, { borda: `rgba(255,212,59,${lim(k)})`, esp: 7, r: 18 }); }
      // a regra do D e do C
      const r = entre(t, regra - 0.15, F[1].t - 0.15, 0.3);
      com({ a: r }, () => {
        ret(302, 172, 544, 254, { cor: "#0d1322", r: 14, borda: COR.amarelo, esp: 4 });
        dc("D", 360, 245, 34);
        txt("débito: para onde foi", 412, 246, { fs: 36, fw: 800, a: "left" });
        com({ a: p(t, regraC, 0.3) }, () => { dc("C", 360, 345, 34); txt("crédito: de onde veio", 412, 346, { fs: 36, fw: 800, a: "left" }); });
      });
      const s = entre(t, seis, 1e9, 0.4);
      com({ a: s }, () => { ret(20, 66, 830, 98, { cor: COR.fundo, r: 0 }); rico([["6 anotações", COR.amarelo], [" e a balança continua reta"]], 436, 96, { fs: 36 }); com({ a: p(t, porque - 0.6, 0.4) }, () => txt("cada uma põe o mesmo peso nos dois pratos", 436, 141, { fs: 29, cor: COR.suave })); });
    };
  },
};

/* ---------- 5. quanto sobrou no caixa ---------- */
const TX = 50, TY = 84, TW = 760, TH = 520;
const conta = (trecho, { nome, g, tenho, saldo, D, C, max }) => ({
  trechos: [trecho],
  monta(f) {
    const q = (l) => l.map(([frase, v, rotulo, ic]) => ({ t: f(frase), v, rotulo, ic }));
    const d = q(D), cc = q(C), m = [...d.map((x) => [x.t + 0.35, saldo.lado === "D" ? x.v : -x.v]), ...cc.map((x) => [x.t + 0.35, saldo.lado === "C" ? x.v : -x.v])];
    const extra = tenho(f);
    return (t) => {
      const some = extra.fim ? 1 - p(t, extra.fim, 0.35) : 1;
      com({ a: some }, () => {
        const linha = (x) => { const k = p(t, x.t, 0.45); return [`${mil(x.v)}  ${x.rotulo}`, COR.texto, k, (1 - k) * -26]; };
        const tot = (s, k) => [`= ${mil(s)}`, COR.amarelo, k];
        razonete(TX, TY, TW, TH, nome, { D: [...d.map(linha), ...(extra.somaD ? [tot(d.reduce((s, x) => s + x.v, 0), p(t, extra.somaD, 0.4))] : [])], C: [...cc.map(linha), ...(extra.somaC ? [tot(cc.reduce((s, x) => s + x.v, 0), p(t, extra.somaC, 0.4))] : [])] }, { cor: GR[g].cor, fs: 37, saldo: [saldo.lado, mil(saldo.v), p(t, extra.saldo, 0.4)] });
        const v = soma(t, m, 0.8), mexe = m.reduce((s, [a]) => Math.max(s, entre(t, a, a + 1.6, 0.5)), 0);
        tanque(890, 130, 300, 420, v, max, GR[g].cor, { t, mexe, rotulo: v < 1 ? "" : mil(Math.round(v)) });
        txt(extra.tanque, 1040, 98, { fs: 30, cor: COR.suave });
        for (const [l, lado] of [[d, "D"], [cc, "C"]]) l.forEach((x, i) => {
          const linha = [TX + (lado === "D" ? TW / 4 : (TW * 3) / 4), TY + 168 + i * 65], tq = [1040, 440], vem = lado === saldo.lado;
          viaja(t, x.t + 0.15, 0.85, vem ? linha : tq, vem ? tq : linha, x.ic, x.v, { cor: vem ? COR.amarelo : "#ff922b", alto: 40 });
        });
        extra.pinta?.(t);
        com({ a: p(t, extra.lado, 0.35), x: 1040, y: 606, s: mistura(0.8, 1, mola(p(t, extra.lado, 0.5, (x) => x))) }, () => etiqueta(saldo.lado === "D" ? "SALDO DEVEDOR" : "SALDO CREDOR", 0, 0, { fs: 34 }));
        com({ a: p(t, extra.saldo, 0.4) }, () => txt(extra.frase, TX + TW / 2, 650, { fs: 32, fw: 800 }));
      });
      extra.depois?.(t);
    };
  },
});
const caixa = conta(5, {
  nome: "CAIXA", g: "A", max: 72, saldo: { lado: "D", v: 20 },
  D: [["vinte e cinco", 25, "sócios", "din"], ["e quarenta", 40, "venda", "din"]],
  C: [["trinta e cinco", 35, "fornecedor", "din"], ["e dez", 10, "aluguel", "din"]],
  tenho(f) {
    const abrir = f("vamos abrir"), deb = f("no débito"), cre = f("no crédito");
    return {
      somaD: f("sessenta e cinco"), somaC: f("quarenta e cinco"), saldo: f("sobraram vinte"), lado: f("o saldo é devedor"), tanque: "dinheiro no caixa", frase: "65.000 − 45.000 = 20.000",
      pinta(t) {
        for (const [q, x, ini] of [["entrou", TX + TW / 4, deb], ["saiu", TX + (TW * 3) / 4, cre]]) com({ a: p(t, ini, 0.3) }, () => txt(q, x + 84, TY + 97, { fs: 30, cor: COR.suave }));
        const k = 1 - p(t, abrir + 0.2, 0.7, vaivem);
        if (k > 0) { ret(0, 58, 1280, 654, { cor: COR.fundo, r: 0 }); com({ x: 640, y: 360, s: mistura(3.2, 1.9, k), a: lim(k * 2.5) }, () => caixinha(-111, -52, 222, 104, "A", "Caixa", "?", { ic: "din", fs: 25, hl: t > abrir ? 1 : 0 })); if (k >= 1) txt("fim do mês", 640, 150, { fs: 42, cor: COR.suave }); }
      },
    };
  },
});
const fornecedor = conta(6, {
  nome: "FORNECEDORES", g: "P", max: 56, saldo: { lado: "C", v: 15 },
  D: [["trinta e cinco", 35, "pagou", "divida"]],
  C: [["cinquenta", 50, "comprou", "divida"]],
  tenho(f) {
    const esp = f("ela é o espelho"), decore = f("por isso"), ativo = f("o ativo cresce"), div = f("a dívida cresce");
    return {
      saldo: f("ainda faltam"), lado: f("saldo credor"), tanque: "dívida", frase: "50.000 − 35.000 = 15.000 a pagar", fim: decore - 0.35,
      pinta(t) {
        const k = entre(t, esp - 0.1, esp + 1.7, 0.3);
        com({ a: k }, () => { const m = TX + TW / 2; ret(m - 240, TY + 190, 480, 150, { cor: "#0d1322", r: 16, borda: COR.amarelo, esp: 4 }); txt("o espelho do caixa", m, TY + 236, { fs: 36, fw: 900, cor: COR.amarelo }); seta(m - 20, TY + 295, m - 150, TY + 295, { k: p(t, esp, 0.6) }); seta(m + 20, TY + 295, m + 150, TY + 295, { k: p(t, esp, 0.6) }); });
      },
      depois(t) {
        const a = p(t, decore, 0.4);
        com({ a }, () => {
          txt("De que lado a conta cresce?", 640, 116, { fs: 46, fw: 900, cor: COR.amarelo });
          for (const [x, g, nome, ini, mais] of [[70, "A", "ATIVO", ativo, "D"], [670, "P", "DÍVIDA (passivo)", div, "C"]]) {
            razonete(x, 176, 540, 420, nome, {}, { cor: GR[g].cor });
            const k = p(t, ini + 0.4, 0.6, vaivem), xm = x + (mais === "D" ? 135 : 405), xn = x + (mais === "D" ? 405 : 135);
            com({ a: k }, () => { seta(xm, 560, xm, mistura(560, 340, k), { cor: COR.verde, esp: 26 }); txt("+", xm + 78, 450, { fs: 72, fw: 900, cor: COR.verde }); });
            com({ a: k * 0.75 }, () => { seta(xn, 360, xn, mistura(360, 520, k), { cor: COR.vermelho, esp: 14 }); txt("−", xn + 60, 440, { fs: 56, fw: 900, cor: COR.vermelho }); });
            com({ a: k }, () => txt(mais === "D" ? "cresce no débito" : "cresce no crédito", x + 270, 648, { fs: 36, fw: 800 }));
          }
        });
      },
    };
  },
});

/* ---------- 7. nasce o balancete ---------- */
const CONTAS = [["Caixa", 20, "A", "D"], ["Estoques", 30, "A", "D"], ["Custo", 20, "D", "D"], ["Despesa", 10, "D", "D"], ["Fornecedores", 15, "P", "C"], ["Capital", 25, "PL", "C"], ["Receita", 40, "R", "C"]];
const IC = ["din", "merc", "merc", "aluguel", "divida", "socio", "moeda"];
const nasce = {
  trechos: [7],
  monta(f) {
    const pega = f("agora pegue"), lista = f("coloque numa lista"), col = f("com duas colunas"), ts = ["caixa", "estoques", "custo", "despesa", "fornecedores", "capital", "receita"].map((x) => f(x)), t1 = f("oitenta mil"), t2 = f("oitenta mil", 2), bateu = f("bateu"), essa = f("o balancete"), dev = f("ativo custo"), cre = f("passivo patrimônio");
    const X = 330, W = 620, Y = 84, cD = X + 355, cC = X + 530, linha = (i) => Y + 136 + i * 58;
    return (t) => {
      const k = p(t, lista, 0.6);
      com({ a: k, y: (1 - k) * 60 }, () => {
        folha(X, Y, W, 610);
        com({ a: p(t, essa, 0.3) }, () => { ret(X, Y, W, 58, { cor: COR.amarelo, r: 8 }); txt("BALANCETE", X + W / 2, Y + 31, { fs: 38, fw: 900, cor: COR.tinta }); });
        com({ a: 1 - p(t, essa, 0.3) }, () => txt("lista das contas", X + W / 2, Y + 31, { fs: 30, cor: COR.cinza }));
        com({ a: p(t, col, 0.4) }, () => { txt("conta", X + 26, Y + 86, { fs: 24, cor: COR.cinza, a: "left" }); txt("devedor", cD, Y + 86, { fs: 24, cor: COR.tinta }); txt("credor", cC, Y + 86, { fs: 24, cor: COR.tinta }); lin([[cD + 88, Y + 72], [cD + 88, Y + 596]], { cor: "#ced4da", esp: 3 }); lin([[cD - 92, Y + 72], [cD - 92, Y + 596]], { cor: "#ced4da", esp: 3 }); });
        for (let i = 0; i < 8; i++) lin([[X + 16, linha(i) - 29], [X + W - 16, linha(i) - 29]], { cor: i === 7 ? COR.tinta : "#dee2e6", esp: i === 7 ? 4 : 2 });
      });
      CONTAS.forEach(([nome, v, g, lado], i) => {
        const esq = lado === "D", n = esq ? i : i - 4, bx = esq ? 24 : 984, by = (esq ? 136 : 176) + n * (esq ? 142 : 170), ent = p(t, pega + 0.1 + i * 0.1, 0.4), claro = Math.max(pulso(t, ts[i], 1), entre(t, esq ? dev : cre, 1e9, 0.3));
        com({ a: ent, x: (1 - ent) * (esq ? -60 : 60) }, () => caixinha(bx, by, 272, 104, g, nome, mil(v), { ic: IC[i], hl: claro }));
        const k = p(t, ts[i], 0.8, vaivem);
        if (k > 0) {
          com({ a: p(t, ts[i] + 0.3, 0.3) }, () => { bola(X + 32, linha(i), 9, GR[g].cor); txt(nome, X + 52, linha(i) + 1, { fs: 29, fw: 700, cor: COR.tinta, a: "left" }); });
          const x = mistura(bx + 180, esq ? cD : cC, k), y = mistura(by + 72, linha(i) + 1, k) - Math.sin(k * Math.PI) * 50;
          com({ s: 1 }, () => (k < 1 ? etiqueta(mil(v), x, y, { cor: GR[g].cor, txtCor: "#fff", fs: 30 }) : txt(mil(v), x, y, { fs: 31, fw: 900, cor: GR[g].cor })));
        }
      });
      for (const [ini, x] of [[t1, cD], [t2, cC]]) com({ a: p(t, ini, 0.3), x, y: linha(7) + 2, s: 1 + 0.25 * pulso(t, ini, 0.6) }, () => txt("80.000", 0, 0, { fs: 33, fw: 900, cor: COR.tinta }));
      com({ a: p(t, t1, 0.3) }, () => txt("total", X + 52, linha(7) + 1, { fs: 29, fw: 800, cor: COR.tinta, a: "left" }));
      const b = p(t, bateu, 0.45, (x) => x);
      if (b) com({ x: cD + 88, y: linha(7) + 2, s: mola(b) }, () => { bola(0, 0, 22, COR.verde, "#fff", 3); txt("=", 0, 0, { fs: 34, fw: 900, cor: "#fff" }); });
      for (const [ini, x, s] of [[dev, 160, "DEVEDORES"], [cre, 1120, "CREDORES"]]) com({ a: p(t, ini, 0.35) }, () => etiqueta(s, x, x < 640 ? 92 : 128, { fs: 27 }));
    };
  },
};

/* ---------- 8. a redutora troca de coluna ---------- */
const redutora = {
  trechos: [8],
  monta(f) {
    const red = f("a redutora"), dep = f("a depreciação"), mora = f("mora no ativo"), cre = f("o saldo dela"), passa = f("ela passa");
    return (t) => {
      for (const [x, q, s] of [[60, "D", "devedores"], [660, "C", "credores"]]) { cartao(x, 170, 560, 500); dc(q, x + 190, 212, 24); txt(s, x + 226, 213, { fs: 32, a: "left" }); }
      caixinha(120, 300, 440, 120, "A", "Máquinas", "100.000", { ic: "maquina", fs: 30 });
      etiqueta("ATIVO", 500, 300, { fs: 22, h: 34, cor: GR.A.cor, txtCor: "#fff" });
      const k = p(t, passa, 1, vaivem), x = mistura(120, 720, k), y = mistura(500, 300, k) - Math.sin(k * Math.PI) * 90, a = p(t, dep, 0.4);
      com({ a: a * (k > 0 ? 0.45 : 0) }, () => ret(120, 500, 440, 120, { borda: COR.cinza, traco: [9, 7], r: 8 }));
      com({ a: p(t, mora, 0.4) * (1 - k * 0.5) }, () => lin([[340, 424], [340, 496]], { cor: GR.A.cor, esp: 7, traco: [4, 13] }));
      com({ a }, () => { caixinha(x, y, 440, 120, "A", "(−) Depreciação acumulada", "36.000", { red: true, fs: 26, hl: entre(t, cre, 1e9) }); });
      com({ a: p(t, cre, 0.3) }, () => dc("C", x - 8, y + 60, 27));
      com({ a: p(t, red, 0.35) }, () => etiqueta("CONTA REDUTORA: troca de lado", 640, 116, { fs: 36 }));
    };
  },
};

/* ---------- 9. Diário por dia, Razão por conta ---------- */
const livros = {
  trechos: [9],
  monta(f) {
    const razao = f("do razão"), dia = f("o diário anda"), porConta = f("o razão anda"), quer = f("se você quer"), proc = f("procura no razão");
    const dias = [["dia 1", "sócios 25.000"], ["dia 5", "compra 50.000"], ["dia 12", "venda 40.000"], ["dia 30", "aluguel 10.000"]], ct = [["Caixa", "20.000", "A"], ["Estoques", "30.000", "A"], ["Fornecedores", "15.000", "P"], ["Receita", "40.000", "R"]];
    return (t) => {
      const livro = (x, nome, sub, cor, ativo) => {
        com({ a: ativo ? 1 : 0.5 }, () => { ret(x + 10, 142, 500, 510, { cor: "rgba(0,0,0,.35)", r: 14 }); ret(x, 130, 500, 510, { cor, r: 14 }); ret(x + 26, 204, 448, 410, { cor: COR.papel, r: 6 }); txt(nome, x + 250, 168, { fs: 42, fw: 900 }); });
        com({ a: ativo ? 1 : 0.5 }, () => txt(sub, x + 250, 674, { fs: 34, fw: 800, cor: COR.suave }));
      };
      const foco = t > porConta ? 2 : t > dia ? 1 : t > razao ? 2 : 0;
      livro(70, "DIÁRIO", t > dia ? "um dia depois do outro" : "", "#7a4b2a", foco !== 2 || t < razao);
      livro(710, "RAZÃO", t > porConta ? "uma página por conta" : "", "#1c5d3a", foco !== 1);
      dias.forEach(([d, s], i) => { const h = entre(t, dia + 0.35 + i * 0.3, dia + 1.1 + i * 0.3, 0.2), y = 262 + i * 96; com({ a: foco === 2 ? 0.45 : 1 }, () => { ret(110, y - 36, 420, 76, { cor: h ? "#fff3bf" : "#f1f3f5", r: 8 }); etiqueta(d, 120, y + 2, { a: "left", fs: 25, h: 42, cor: COR.vermelho, txtCor: "#fff" }); txt(s, 516, y + 3, { fs: 27, cor: COR.tinta, a: "right" }); }); });
      ct.forEach(([d, s, g], i) => { const h = Math.max(entre(t, porConta + 0.35 + i * 0.3, porConta + 1.1 + i * 0.3, 0.2), i === 0 ? entre(t, quer + 0.2, 1e9) : 0), y = 262 + i * 96; com({ a: foco === 1 ? 0.45 : 1 }, () => { ret(750, y - 36, 420, 76, { cor: h ? "#fff3bf" : "#f1f3f5", r: 8, borda: i === 0 && t > quer ? COR.amarelo : undefined, esp: 6 }); ret(750, y - 36, 14, 76, { cor: GR[g].cor, r: 4 }); txt(d, 782, y + 3, { fs: 30, fw: 800, cor: COR.tinta, a: "left" }); txt(s, 1152, y + 3, { fs: 30, fw: 900, cor: GR[g].cor, a: "right" }); }); });
      com({ a: p(t, razao, 0.35) * (1 - p(t, dia - 0.2, 0.25)) }, () => ret(700, 120, 520, 530, { borda: COR.amarelo, esp: 9, r: 20 }));
      com({ a: p(t, quer, 0.35) }, () => etiqueta(t > proc ? "saldo do Caixa?  20.000" : "saldo do Caixa?", 640, 94, { fs: 34 }));
      com({ a: 1 - p(t, razao - 0.15, 0.3) }, () => txt("?", 640, 400, { fs: 190, fw: 900, cor: COR.amarelo }));
      com({ a: p(t, proc, 0.3) }, () => seta(650, 126, 750, 236, { k: p(t, proc, 0.6), esp: 9 }));
    };
  },
};

/* ---------- 10 a 16. cada erro na balança ---------- */
const erros = {
  trechos: [10, 16],
  monta(f) {
    const E = ["primeiro erro", "segundo erro", "terceiro erro", "quarto erro", "quinto erro", "sexto erro", "e o último"].map((x) => f(x));
    const ver = [f("o balancete acusa", 2), f("o balancete acusa", 3), f("o balancete acusa", 4), f("o balancete não acusa"), f("o balancete não acusa", 2), f("não acusa", 3), f("não acusa", 4)];
    const nomes = ["valores diferentes", "faltou um lado", "trocou a coluna", "conta vizinha", "esqueceu tudo", "lançou em dobro", "inverteu D e C"];
    const q1 = f("que erro o balancete"), q2 = f("que erro ele deixa"), a5 = f("débito de quinhentos"), a50 = f("crédito de cinquenta"), b1 = f("o débito foi lançado"), b2 = f("o crédito foi esquecido"), c1 = f("foi parar"), cPerdeu = f("um lado perdeu"), cGanhou = f("o outro ganhou"), cConta = f("ficou cinquenta"), cPegou = f("uma parecida"), cCena = f("o peso mudou");
    const d1 = f("era despesa de luz"), d2 = f("lançaram em despesa"), dViz = f("só entrou na casa"), e1 = f("esqueceram o lançamento"), eD = f("nem débito"), eC = f("nem crédito"), eNin = f("então ninguém"), g1 = f("a mesma nota"), g2 = f("duas vezes"), gD = f("dobrou dos dois"), h1 = f("trocaram o débito"), h2 = f("quem era de um lado"), hC = f("cem de um lado"), hC2 = f("cem do outro");
    const CX = 468, BASE = 662, O = { braco: 236, prato: 262 };
    const loja = (lado) => CONTAS.filter((x) => x[3] === lado).map(([nome, v, g]) => ({ nome, v, g, t0: E[2] - 2 }));
    const um = [
      (t) => {
        const ang = inclina(t, [[a5 + 0.65, 11], [a50 + 0.65, 9.5]]);
        const b = balanca(CX, BASE, ang, { ...O, luz: t > ver[0] - 1.3 ? -1 : 0 });
        pilha(t, b[0], b[1], [{ nome: "débito", valor: "500", v: 0.5, h: 250, g: "A", t0: a5 }], { fs: 34 });
        pilha(t, b[2], b[3], [{ nome: "crédito", valor: "50", v: 0.05, h: 34, g: "R", t0: a50 }], { fs: 27 });
      },
      (t) => {
        const ang = inclina(t, [[b1 + 0.65, 11]]), b = balanca(CX, BASE, ang, { ...O, luz: t > ver[1] - 1.3 ? -1 : 0 });
        pilha(t, b[0], b[1], [{ nome: "débito", valor: "500", v: 0.5, h: 190, g: "A", t0: b1 }], { fs: 34 });
        const k = p(t, b2, 0.4);
        com({ a: k }, () => { bloco(b[2] - 120, b[3] - 200, 240, 190, "N", "crédito", "?", { traco: true, fs: 34 }); });
      },
      (t) => {
        const ang = inclina(t, [[c1 + 0.9, -11]]), b = balanca(CX, BASE, ang, { ...O, luz: t > c1 + 1.2 ? -1 : t > E[2] + 0.3 ? 1 : 0 }), px = 3, m = c1 + 0.1;
        const e = pilha(t, b[0], b[1], loja("D").map((i) => (i.nome === "Estoques" ? { ...i, sai: m, hl: entre(t, f("o estoque é"), m) } : i)), { px });
        const d = pilha(t, b[2], b[3], [...loja("C"), { nome: "Estoques", v: 30, g: "A", t0: m, dur: 1, de: [b[0] - 120, b[1] - 50 * px - 6, 240, 90], arco: 110, hl: entre(t, m, 1e9) }].filter((i) => i.nome !== "Estoques" || t >= m), { px });
        com({ a: p(t, cConta, 0.35) }, () => { etiqueta(mil(e.total), b[0], 108, { fs: 38, cor: "#fff" }); etiqueta(mil(d.total), b[2], 108, { fs: 38, cor: "#fff" }); });
        com({ a: entre(t, cPerdeu, cConta, 0.25) }, () => etiqueta("▼ −30.000", b[0], 250, { fs: 30, cor: COR.vermelho, txtCor: "#fff" }));
        com({ a: entre(t, cGanhou, cConta, 0.25) }, () => etiqueta("▲ +30.000", b[2], 120, { fs: 30, cor: COR.verde, txtCor: "#fff" }));
        com({ a: p(t, cPegou, 0.3) }, () => { seta(b[0] + 40, 330, b[2] - 130, 190, { k: p(t, cCena, 0.8, vaivem), curva: 0.28, esp: 12 }); com({ a: p(t, cCena, 0.3) }, () => txt("o peso\nmudou\nde prato", CX, 420, { fs: 36, fw: 900, cor: COR.amarelo, w: 230 })); });
      },
      (t) => {
        const cai = d2 + 1.1, b = balanca(CX, BASE, 0, { ...O, luz: t > cai + 0.8 ? 1 : 0 });
        pilha(t, b[0], b[1], [{ nome: "Desp. água", valor: "300", v: 0.3, h: 96, g: "D", t0: cai, nasce: 1, arco: 0, de: [b[0] - 60, 300, 120, 40] }], { fs: 30 });
        pilha(t, b[2], b[3], [{ nome: "Caixa", valor: "300", v: 0.3, h: 96, g: "A", t0: cai }], { fs: 30 });
        const casa = (x, ic, nome, hl) => { lin([[x - 92, 178], [x, 104], [x + 92, 178]], { cor: hl ? COR.amarelo : "#e8590c", esp: 9, cheio: "#c2410c", fecha: true }); ret(x - 76, 178, 152, 128, { cor: "#fff4e6", r: 4, borda: hl ? COR.amarelo : undefined, esp: 7 }); icone(ic, x, 224, 70); txt(nome, x, 284, { fs: 27, fw: 900, cor: COR.tinta }); };
        com({ a: p(t, d1, 0.4) }, () => casa(520, "luz", "LUZ", 0));
        com({ a: p(t, d1 + 0.3, 0.4) }, () => casa(232, "agua", "ÁGUA", entre(t, dViz, 1e9)));
        const k = p(t, d1 + 0.4, 0.7, vaivem), j = p(t, d2 + 0.25, 0.8, vaivem), some = 1 - p(t, cai - 0.05, 0.3);
        com({ a: lim(k * 2) * some }, () => etiqueta("300", mistura(mistura(860, 520, k), 232, j), 336 + Math.sin(j * Math.PI) * 34, { fs: 32, cor: COR.vermelho, txtCor: "#fff" }));
        com({ a: j }, () => xis(520, 232, 48, j));
      },
      (t) => {
        const b = balanca(CX, BASE, 0, { ...O, luz: t > eC + 0.4 ? 1 : 0 }), it = (g) => [{ nome: "outras", valor: "80.000", v: 80, h: 150, g, t0: E[4] - 2 }];
        pilha(t, b[0], b[1], it("N"), { fs: 27 });
        pilha(t, b[2], b[3], it("N"), { fs: 27 });
        for (const [x, ini, s] of [[b[0], eD, "débito"], [b[2], eC, "crédito"]]) { const a = p(t, e1, 0.35) * (1 - p(t, ini + 0.15, 0.5)); com({ a }, () => bloco(x - 120, b[1] - 262, 240, 96, "N", s, "900", { traco: true, fs: 30 })); com({ a: entre(t, ini, ini + 1.1, 0.25) }, () => xis(x, b[1] - 214, 38, 1)); }
        // a nota vai para a gaveta
        const k = p(t, e1 + 0.5, 0.9, vaivem), fecha = p(t, e1 + 1.4, 0.4), abre = 1 - fecha;
        ret(CX - 130, 210, 260, 100, { cor: "#6b4a2f", r: 10 });
        com({ a: 1 - fecha }, () => com({ x: CX, y: mistura(120, 232, k), s: mistura(1, 0.8, k) }, () => { icone("nota", 0, 0, 96); txt("900", 66, 0, { fs: 30, fw: 900, a: "left" }); }));
        ret(CX - 118, 226 + abre * 22, 236, 76, { cor: "#8a6340", r: 8, borda: "#4a3320", esp: 4 });
        bola(CX, 264 + abre * 22, 9, COR.amarelo);
        com({ a: p(t, eNin, 0.4) }, () => txt("ninguém sentiu falta", CX, 346, { fs: 29, cor: COR.suave }));
      },
      (t) => {
        const b = balanca(CX, BASE, 0, { ...O, luz: t > g2 + 1 ? 1 : 0 });
        for (const [x, y, nome, g] of [[b[0], b[1], "Despesa", "D"], [b[2], b[3], "Caixa", "A"]]) pilha(t, x, y, [{ nome, valor: "100", v: 0.1, h: 92, g, t0: g1 }, { nome, valor: "100", v: 0.1, h: 92, g, t0: g2, hl: entre(t, g2, 1e9) }], { fs: 31 });
        com({ a: p(t, E[5], 0.3) }, () => { icone("nota", CX, 200, 104); com({ a: p(t, g2, 0.3), x: 34 * p(t, g2, 0.4) }, () => icone("nota", CX, 218, 104)); com({ a: p(t, g2, 0.3) }, () => etiqueta("2×", CX - 74, 168, { fs: 32, cor: COR.vermelho, txtCor: "#fff" })); });
        com({ a: p(t, gD, 0.3) }, () => { txt("200", b[0], 310, { fs: 46, fw: 900, cor: COR.amarelo }); txt("200", b[2], 310, { fs: 46, fw: 900, cor: COR.amarelo }); });
      },
      (t) => {
        const b = balanca(CX, BASE, 0, { ...O, luz: t > h2 + 1.2 ? 1 : 0 }), k = p(t, h2 - 0.2, 1.3, vaivem), y = b[1] - 110, arc = Math.sin(k * Math.PI);
        com({ a: p(t, E[6], 0.35) }, () => {
          bloco(mistura(b[0], b[2], k) - 120, y - arc * 180, 240, 106, "A", "Caixa", "100", { fs: 34 });
          bloco(mistura(b[2], b[0], k) - 120, y - arc * 40, 240, 106, "R", "Receita", "100", { fs: 34 });
        });
        com({ a: entre(t, h1, h2 + 1.2) }, () => { seta(b[0] + 30, 290, b[2] - 30, 290, { curva: 0.12, k: p(t, h1, 0.7), esp: 9 }); seta(b[2] - 30, 340, b[0] + 30, 340, { curva: 0.12, k: p(t, h1 + 0.2, 0.7), esp: 9 }); });
        for (const [x, ini] of [[b[0], hC], [b[2], hC2]]) com({ a: p(t, ini, 0.3), x, y: 380, s: 1 + 0.3 * pulso(t, ini) }, () => txt("100", 0, 0, { fs: 52, fw: 900, cor: COR.amarelo }));
      },
    ];
    return (t) => {
      const i = E.findLastIndex((x) => x - 0.35 <= t);
      // abertura: as duas gavetas de erro
      if (t < E[0] - 0.35) com({ a: 1 - p(t, E[0] - 0.7, 0.3) }, () => {
        txt("O que mais cai", CX, 120, { fs: 44, fw: 900, cor: COR.amarelo });
        balanca(CX, BASE, 9 * Math.sin((t - E[0]) * 1.5), O);
        for (const [ini, y, s, k] of [[q1, 210, "que erro o balancete acusa?", COR.vermelho], [q2, 290, "que erro ele deixa passar?", "#748ffc"]]) com({ a: p(t, ini, 0.35) }, () => etiqueta(s, CX, y, { fs: 33, cor: k, txtCor: "#fff" }));
      });
      if (i >= 0) {
        com({ a: p(t, E[i] - 0.35, 0.35) * (1 - p(t, (E[i + 1] ?? 1e9) - 0.7, 0.3)) }, () => {
          um[i](t);
          const ac = i < 3, y = i === 2 ? 620 : i === 4 ? 136 : i === 3 ? 352 : i === 0 || i === 1 ? 150 : i === 5 ? 420 : 200;
          const x = i === 2 ? CX : CX;
          com({ a: 1 }, () => { if (i === 2) { com({ a: 1 - p(t, cPegou - 0.2, 0.25) }, () => carimbo("ACUSA", x, 440, p(t, ver[i], 0.45, (q) => q), { fs: 42, fundo: "#2a1420" })); } else carimbo(ac ? "ACUSA" : "NÃO ACUSA", x, y, p(t, ver[i], 0.45, (q) => q), { fs: ac ? 60 : 48, cor: ac ? COR.vermelho : "#91a7ff", fundo: ac ? "#2a1420" : "#1a2250", r: ac ? -0.1 : -0.05 }); });
        });
      }
      // placar
      for (const [y, h, s, cor, de, ate] of [[74, 262, "ACUSA", COR.vermelho, 0, 3], [352, 342, "NÃO ACUSA", "#748ffc", 3, 7]]) {
        cartao(908, y, 354, h, { borda: cor, esp: 4 });
        ret(908, y, 354, 54, { cor, r: 18 });
        ret(908, y + 30, 354, 24, { cor, r: 0 });
        txt(s, 1085, y + 28, { fs: 30, fw: 900 });
        for (let j = de; j < ate; j++) { const k = p(t, ver[j] + 0.35, 0.5); com({ a: k, x: (1 - k) * -50 }, () => { const ly = y + 92 + (j - de) * 66; bola(942, ly, 18, cor); txt(String(j + 1), 942, ly + 1, { fs: 24, fw: 900 }); txt(nomes[j], 972, ly + 1, { fs: 29, a: "left", max: 278 }); }); }
      }
    };
  },
};

/* ---------- 17. a pergunta que resolve todos ---------- */
const regra = {
  trechos: [17],
  monta(f) {
    const nao = f("o balancete não sabe"), sabe = f("ele só sabe"), faz = f("faça a pergunta"), dif = f("um lado ficou"), se = f("se ficou"), ac = f("acusa"), sn = f("se não ficou"), pas = f("passa batido");
    return (t) => {
      com({ a: 1 - p(t, faz - 0.35, 0.3) }, () => {
        for (const [x, s, ini, bom] of [[340, "o que está CERTO", nao, 0], [940, "o que está IGUAL", sabe, 1]]) com({ a: p(t, ini, 0.4) }, () => {
          cartao(x - 260, 190, 520, 380, { borda: bom ? COR.verde : COR.vermelho, esp: 5 });
          txt(bom ? "ele só sabe" : "ele não sabe", x, 246, { fs: 34, cor: COR.suave });
          txt(s, x, 312, { fs: 44, fw: 900, max: 480 });
          const k = p(t, ini + 0.8, 0.5, (q) => q);
          bom ? certo(x, 450, 62, k, COR.verde, 20) : xis(x, 450, 52, k, COR.vermelho, 20);
        });
      });
      com({ a: p(t, faz, 0.4) }, () => {
        cartao(190, 86, 900, 118, { borda: COR.amarelo, esp: 5 });
        com({ a: p(t, dif, 0.35) }, () => txt("Um lado ficou diferente do outro?", 640, 146, { fs: 46, fw: 900, cor: COR.amarelo }));
        com({ a: 1 - p(t, se - 0.25, 0.3) }, () => balanca(640, 610, 11 * Math.sin((t - faz) * 2.1), { luz: 0 }));
        for (const [x, ini, v, s, cor, ang, fim] of [[330, se, ac, "FICOU", COR.vermelho, 12, "ACUSA"], [950, sn, pas, "NÃO FICOU", "#748ffc", 0, "PASSA BATIDO"]]) {
          const k = p(t, ini, 0.5);
          com({ a: k }, () => {
            seta(mistura(640, x, 0.3), 214, x, 282, { k, esp: 8, cor });
            etiqueta(s, x, 318, { fs: 32, cor, txtCor: "#fff" });
            const b = balanca(x, 604, ang ? inclina(t, [[ini + 0.3, ang]]) : 0, { s: 0.72, luz: ang ? -1 : 1, braco: 260, prato: 220 });
            bloco(b[0] - 62, b[1] - (ang ? 120 : 76), 124, ang ? 118 : 74, "A", "débito", null);
            bloco(b[2] - 62, b[3] - (ang ? 36 : 76), 124, ang ? 34 : 74, "R", "crédito", null);
          });
          com({ a: p(t, v, 0.3), x, y: 656, s: 1 + 0.2 * pulso(t, v) }, () => txt(fim, 0, 0, { fs: 46, fw: 900, cor: ang ? "#ff8787" : "#91a7ff" }));
        }
      });
    };
  },
};

/* ---------- 18. o lucro escondido ---------- */
const lucro = {
  trechos: [18],
  monta(f) {
    const cade = f("cadê o lucro"), rec = f("receita de quarenta"), cus = f("tira o custo"), des = f("tira a despesa"), sob = f("sobram dez"), pl = f("o patrimônio líquido ainda"), esp = f("o lucro está espalhado");
    const U = 20, X = 240, Y = 190, H = 96;
    return (t) => {
      com({ a: 1 - p(t, rec - 0.2, 0.3) }, () => { txt("cadê o lucro?", 640, 300, { fs: 76, fw: 900, cor: COR.amarelo }); com({ a: p(t, f("ele está escondido"), 0.4) }, () => txt("nenhuma conta se chama lucro", 640, 392, { fs: 36, cor: COR.suave })); });
      const hl = entre(t, esp + 0.4, 1e9), k = p(t, rec, 0.7, vaivem), c1 = p(t, cus, 0.9, vaivem), c2 = p(t, des, 0.7, vaivem), c3 = p(t, sob, 0.5);
      if (k > 0) {
        ret(X, Y, 40 * U * k, H, { borda: hl ? COR.amarelo : COR.linha, esp: hl ? 5 : 3, traco: [8, 8], r: 8 });
        bloco(X, Y, (40 - 20 * c1 - 10 * c2) * U * k, H, c3 > 0.5 ? "L" : "R", c3 > 0.5 ? "LUCRO" : c1 ? "sobra" : "Receita", c3 > 0.5 ? "10.000" : k >= 1 ? mil(Math.round(40 - 20 * c1 - 10 * c2)) : null, { fs: c3 > 0.5 ? 27 : c2 > 0.4 ? 29 : 36, hl: c3 * (1 - p(t, pl, 0.4)) });
        com({ a: p(t, rec, 0.4) }, () => txt("vendeu", X - 24, Y + H / 2, { fs: 30, a: "right", cor: COR.suave }));
        com({ a: k }, () => txt("Receita 40.000", X + 400, Y - 34, { fs: 30, cor: hl ? COR.amarelo : "#8ce99a", fw: 900 }));
      }
      if (c1) { bloco(X + 20 * U, mistura(Y, 330, c1), 20 * U, H, "D", "Custo", "20.000", { fs: 34, hl }); com({ a: c1 }, () => txt("−", X + 20 * U - 34, 378, { fs: 60, fw: 900, cor: "#ff922b" })); }
      if (c2) { const dy = mistura(Y, 330, c2), dw = 10 * U - 62; bloco(X + 10 * U, dy, dw, H, "D", null, null, { hl }); txt("Despesa", X + 10 * U + dw / 2, dy + 30, { fs: 27, fw: 700 }); txt("10.000", X + 10 * U + dw / 2, dy + 66, { fs: 31, fw: 900 }); com({ a: c2 }, () => txt("−", X + 10 * U - 30, 378, { fs: 60, fw: 900, cor: "#ff922b" })); }
      com({ a: 1 - p(t, pl - 0.25, 0.3) }, () => rico([["40.000", "#8ce99a", p(t, rec, 0.4)], [" − 20.000", "#ff922b", p(t, cus, 0.4)], [" − 10.000", "#ff922b", p(t, des, 0.4)], [" = 10.000", COR.amarelo, c3]], 640, 570, { fs: 52, fw: 900 }));
      const q = p(t, pl, 0.5);
      com({ a: q, y: (1 - q) * 30 }, () => {
        cartao(150, 490, 980, 190, { borda: GR.PL.cor, esp: 4 });
        txt("patrimônio líquido", 180, 524, { fs: 28, a: "left", cor: COR.suave });
        bloco(180, 556, 25 * U, 96, "PL", "Capital", "25.000", { fs: 36 });
        ret(180 + 25 * U + 8, 556, 10 * U, 96, { borda: COR.amarelo, traco: [9, 8], r: 8, esp: 4 });
        txt("falta o lucro", 180 + 30 * U + 8, 604, { fs: 27, cor: COR.amarelo });
      });
    };
  },
};

/* ---------- 19. aberto e fechado ---------- */
const aberto = {
  trechos: [19],
  monta(f) {
    const ab = f("o balancete está aberto"), enc = f("aí vem o encerramento"), zera = f("receita custo"), vai = f("o lucro vai"), pl = f("para o patrimônio"), sobe = f("ele sobe"), fec = f("agora o balancete"), so = f("só ficaram"), c1 = f("cinquenta de um"), c2 = f("cinquenta do outro"), ap = f("apareceu receita"), est = f("está aberto", 2);
    const pat = [["Caixa", 20, "A", "din", 70, 220], ["Estoques", 30, "A", "merc", 70, 350], ["Fornecedores", 15, "P", "divida", 380, 220], ["Patrim. líq.", 25, "PL", "socio", 380, 350]], res = [["Receita", 40, "R", "moeda", 860, 208], ["Custo", 20, "D", "merc", 860, 328], ["Despesa", 10, "D", "aluguel", 860, 448]];
    return (t) => {
      const fch = p(t, fec, 0.6, vaivem), z = p(t, zera, 1.4, vaivem), some = p(t, fec, 0.5);
      com({ a: 1 - p(t, ap - 0.3, 0.3) }, () => {
        cartao(40, 140, 1200, 440, { borda: fch > 0.5 ? COR.verde : COR.amarelo, esp: 5 });
        for (const [x, s, k] of [[355, "contas patrimoniais", 1], [1000, "contas de resultado", 1 - some]]) com({ a: k }, () => txt(s, x, 168, { fs: 28, cor: COR.suave }));
        com({ a: 1 - some }, () => lin([[760, 166], [760, 560]], { cor: COR.linha, esp: 4, traco: [10, 10] }));
        com({ a: 1 - fch }, () => { etiqueta("BALANCETE ABERTO", 640, 102, { fs: 38, borda: undefined }); });
        com({ a: fch }, () => etiqueta("BALANCETE FECHADO", 640, 102, { fs: 38, cor: COR.verde, txtCor: "#fff" }));
        const dx = fch * 150;
        for (const [n, v, g, ic, x, y] of pat) caixinha(x + dx * (x > 200 ? 1.9 : 1), y, 280, 104, g, n, mil(n.startsWith("Pat") ? 25 + 10 * p(t, sobe - 0.9, 0.7) : v), { ic, hl: n.startsWith("Pat") ? entre(t, pl, fec) : entre(t, so, c1) });
        for (const [n, v, g, ic, x, y] of res) com({ a: (1 - some) * (1 - 0.45 * z) }, () => caixinha(x, y, 280, 104, g, n, mil(Math.round(v * (1 - z))), { ic, hl: Math.max(entre(t, ab - 1.2, enc), entre(t, zera, vai)), apagada: z >= 1 }));
        const l = p(t, zera + 1.1, 0.4), m = p(t, vai + 0.3, 1.1, vaivem);
        com({ a: l * (1 - p(t, sobe - 0.7, 0.4)) }, () => etiqueta("lucro 10.000", mistura(1000, 520, m), mistura(566, 402, m) - Math.sin(m * Math.PI) * 50, { fs: 34, cor: GR.L.cor }));
        com({ a: p(t, c1, 0.3) }, () => txt("50.000", 70 + 150 + 140, 510, { fs: 46, fw: 900, cor: COR.amarelo }));
        com({ a: p(t, c2, 0.3) }, () => { txt("50.000", 380 + 285 + 140, 510, { fs: 46, fw: 900, cor: COR.amarelo }); txt("=", 582, 508, { fs: 56, fw: 900, cor: COR.amarelo }); });
        com({ a: p(t, ab, 0.3) * (1 - p(t, enc - 0.2, 0.2)) }, () => rico([["tem receita, custo e despesa na lista: "], ["ABERTO", COR.amarelo]], 640, 636, { fs: 36 }));
        com({ a: entre(t, enc, fec - 0.1, 0.3) }, () => txt("encerramento: o resultado vai para o PL", 640, 636, { fs: 36 }));
        com({ a: p(t, so, 0.4) }, () => txt("só contas patrimoniais", 640, 636, { fs: 36 }));
      });
      com({ a: p(t, ap, 0.35) }, () => {
        folha(360, 130, 560, 470);
        txt("balancete da questão", 640, 172, { fs: 28, cor: COR.cinza });
        ["Caixa", "Fornecedores", "Receita de vendas", "Capital"].forEach((s, i) => { const y = 250 + i * 84; lin([[390, y + 42], [890, y + 42]], { cor: "#dee2e6", esp: 3 }); if (i === 2) ret(384, y - 36, 512, 72, { cor: `rgba(255,212,59,${0.75 * p(t, ap + 0.5, 0.4)})`, r: 8 }); txt(s, 410, y + 2, { fs: 36, fw: i === 2 ? 900 : 600, cor: COR.tinta, a: "left" }); });
        carimbo("ABERTO", 830, 560, p(t, est, 0.45, (x) => x), { fs: 64, cor: "#e8590c", fundo: "#fff4e6" });
      });
    };
  },
};

/* ---------- 20. ferramenta de dentro de casa ---------- */
const interno = {
  trechos: [20],
  monta(f) {
    const nao = f("não"), casa = f("é uma conferência"), quando = f("quando quiser"), prep = f("ele prepara"), mas = f("mas não entra");
    return (t) => {
      const k = p(t, casa, 0.5), tenta = mas;
      com({ a: p(t, f("e o balancete"), 0.4) }, () => {
        lin([[40, 300], [320, 120], [600, 300]], { cor: k ? COR.amarelo : "#5c677d", esp: 10, cheio: "#33405f", fecha: true });
        ret(76, 300, 488, 340, { cor: COR.painel, borda: k ? COR.amarelo : "#5c677d", esp: 6, r: 4 });
        txt("dentro da empresa", 320, 262, { fs: 28, fw: 800 });
        cartao(700, 130, 540, 510, { borda: "#5c677d", esp: 5 });
        txt("demonstrações contábeis", 970, 172, { fs: 33, fw: 800 });
        [["Balanço", 800, 300], ["DRE", 1060, 300], ["DLPA", 800, 500], ["DFC", 1060, 500]].forEach(([s, x, y]) => { const h = s === "Balanço" ? entre(t, prep + 0.5, 1e9) : 0; ret(x - 30, y - 82, 160, 164, { cor: COR.papel, r: 8, borda: h ? COR.amarelo : undefined, esp: 7 }); txt(s, x + 50, y - 46, { fs: 30, fw: 900, cor: COR.tinta }); for (let i = 0; i < 4; i++) lin([[x - 8, y - 6 + i * 20], [x + 108 - (i % 2) * 30, y - 6 + i * 20]], { cor: "#ced4da", esp: 6 }); });
        // o balancete tenta entrar e volta
        const ida = p(t, nao - 1.1, 0.7, vaivem) * (1 - p(t, nao + 0.05, 0.6, vaivem)), b2 = p(t, tenta, 0.55, vaivem) * (1 - p(t, tenta + 0.6, 0.6, vaivem));
        const x = mistura(320, 640, Math.max(ida, b2));
        com({ x, y: 440 }, () => { ret(-100, -104, 200, 200, { cor: COR.papel, r: 8, borda: COR.amarelo, esp: 7 }); ret(-100, -104, 200, 46, { cor: COR.amarelo, r: 8 }); txt("BALANCETE", 0, -80, { fs: 27, fw: 900, cor: COR.tinta }); for (let i = 0; i < 4; i++) { lin([[-76, -30 + i * 30], [-10, -30 + i * 30]], { cor: "#adb5bd", esp: 7 }); lin([[14, -30 + i * 30], [76, -30 + i * 30]], { cor: "#adb5bd", esp: 7 }); } });
        for (const ini of [nao, tenta + 0.55]) com({ a: entre(t, ini, ini + 1.6, 0.2) }, () => xis(652, 440, 46, p(t, ini, 0.35, (q) => q), COR.vermelho, 18));
      });
      ["fim da semana", "fim do mês", "fim do ano"].forEach((s, i) => com({ a: p(t, quando - 0.5 + i * 0.35, 0.3) * (1 - p(t, prep - 0.2, 0.3)) }, () => etiqueta(s, [162, 322, 476][i], 604, { fs: 20, h: 36, pad: 11 })));
      com({ a: p(t, prep, 0.35) * (1 - p(t, mas - 0.1, 0.3)) }, () => { seta(430, 420, 762, 320, { k: p(t, prep + 0.3, 0.8, vaivem), esp: 11, curva: 0.15 }); etiqueta("prepara o caminho", 612, 484, { fs: 27 }); });
      com({ a: p(t, casa, 0.4) }, () => txt("uso interno, quando quiser", 320, 676, { fs: 32, fw: 800, cor: COR.amarelo }));
      com({ a: p(t, mas + 0.5, 0.4) }, () => txt("ele não entra aqui", 970, 676, { fs: 32, fw: 800, cor: "#ff8787" }));
    };
  },
};

/* ---------- 21 e 22. as colunas ---------- */
const colunas = {
  trechos: [21, 22],
  monta(f) {
    const foto = f("pense numa foto"), filme = f("num filme"), duas = f("duas colunas é"), devc = f("mostra só"), quatro = f("quatro colunas já"), q = [f("quanto tinha"), f("os débitos"), f("os créditos"), f("como ficou")], seis = f("seis colunas é"), s6 = f("com o saldo do começo"), s6b = f("o saldo do fim"), sep = f("separados"), oito = f("e o de oito"), mov = f("o saldo do movimento"), v = f("veja o caixa"), c20 = f("começou o mês"), r30 = f("recebeu trinta"), p25 = f("pagou vinte"), cta = f("trinta menos"), cinco = f("cinco", 3), esse = f("esse cinco"), soo = f("só o de oito"), falou = f("falou em"), efe = f("efeito do período"), fim = f("oito colunas");
    const N = null, M = {
      2: { rot: "a FOTO", g: [["saldo", 2, devc]], l: [["25.000", "–"], ["–", "25.000"]] },
      4: { rot: "o FILME", g: [["quanto tinha", 1, q[0]], ["débitos", 1, q[1]], ["créditos", 1, q[2]], ["como ficou", 1, q[3]]], l: [["20.000", "30.000", "25.000", "25.000"], ["15.000", "10.000", "20.000", "25.000"]], un: true },
      6: { rot: "o FILME, com D e C", g: [["saldo inicial", 2, s6], ["movimento", 2, seis + 0.3], ["saldo final", 2, s6b]], l: [["20.000", "–", "30.000", "25.000", "25.000", "–"], ["–", "15.000", "10.000", "20.000", "–", "25.000"]] },
      8: { rot: "o de 6 + saldo do movimento", g: [["saldo inicial", 2, oito - 0.3], ["movimento", 2, oito - 0.3], ["saldo do movimento", 2, mov], ["saldo final", 2, oito - 0.3]], l: [["20.000", "–", "30.000", "25.000", "5.000", "–", "25.000", "–"], ["–", "15.000", "10.000", "20.000", "–", "10.000", "–", "25.000"]], novo: 2 },
    };
    const ini = { 2: duas, 4: quatro, 6: seis, 8: oito }, prox = { 2: quatro, 4: seis, 6: oito, 8: 1e9 };
    const tabela = (t, n) => {
      const m = M[n], cols = m.g.reduce((s, g) => s + g[1], 0), LW = n === 2 ? 300 : 196, cw = n === 2 ? 260 : n === 4 ? 240 : n === 6 ? 168 : 130, W = LW + cols * cw, X = 640 - W / 2, Y = 210;
      folha(X, Y, W, 300);
      let x = X + LW, k = 0;
      m.g.forEach(([nome, qt, quando], gi) => {
        const a = p(t, quando, 0.4), w = qt * cw, hl = m.novo === gi;
        com({ a }, () => {
          ret(x + 3, Y + 4, w - 6, 58, { cor: hl ? COR.amarelo : "#33405f", r: 6 });
          txt(nome, x + w / 2, Y + 34, { fs: n === 8 ? 25 : 30, fw: 900, cor: hl ? COR.tinta : "#fff", max: w - 16 });
          if (hl) ret(x + 3, Y + 62, w - 6, 234, { cor: "#fff8db", r: 0 });
          for (let i = 0; i < qt; i++) {
            const cx = x + cw * (i + 0.5), ci = k + i;
            if (!m.un) com({ a: n === 6 ? p(t, gi === 1 ? quando : Math.max(quando, 0), 0.3) : 1 }, () => dc(i ? "C" : "D", cx, Y + 92, 18));
            m.l.forEach((l, li) => {
              // no de 8, o 5.000 só aparece quando a conta é feita
              const s = l[ci], va = n === 8 && gi === 2 && s === "5.000" ? p(t, cinco, 0.4) : 1;
              const cor = n === 8 && li === 0 && ((ci === 0 && t > c20 && t < r30) || (ci === 2 && ((t > r30 && t < p25) || (t > cta && t < cinco))) || (ci === 3 && t > p25 && t < cinco)) ? "#e8590c" : li ? GR.P.cor : GR.A.cor;
              com({ a: va, x: cx, y: Y + 160 + li * 84, s: cor === "#e8590c" ? 1.18 : 1 }, () => txt(s, 0, 0, { fs: n === 8 ? 28 : 33, fw: 900, cor: s === "–" ? "#adb5bd" : cor, max: cw * 1.1 }));
            });
          }
        });
        lin([[x, Y + 8], [x, Y + 292]], { cor: "#adb5bd", esp: 3 });
        x += w; k += qt;
      });
      ["Caixa", "Fornecedores"].forEach((s, i) => { txt(s, X + 18, Y + 160 + i * 84, { fs: 30, fw: 800, cor: COR.tinta, a: "left", max: LW - 30 }); lin([[X + 12, Y + 118 + i * 84], [X + W - 12, Y + 118 + i * 84]], { cor: "#ced4da", esp: 2 }); });
    };
    return (t) => {
      com({ a: 1 - p(t, duas - 0.35, 0.3) }, () => {
        com({ a: p(t, foto, 0.4) }, () => { ret(150, 180, 400, 380, { cor: "#fff", r: 10 }); ret(176, 206, 348, 270, { cor: "#33405f", r: 4 }); icone("din", 350, 320, 150); txt("20.000", 350, 430, { fs: 42, fw: 900 }); txt("FOTO", 350, 520, { fs: 44, fw: 900, cor: COR.tinta }); });
        com({ a: p(t, filme, 0.4) }, () => { ret(680, 220, 480, 300, { cor: "#0b1020", r: 10 }); for (let i = 0; i < 9; i++) for (const y of [232, 482]) ret(700 + i * 51, y, 28, 24, { cor: "#fff", r: 5 }); const n = (t * 1.2) % 1; [["20", 0], ["+30", 1], ["−25", 2], ["25", 3]].forEach(([s, i]) => { ret(694 + i * 115, 272, 106, 196, { cor: "#33405f", r: 6, borda: Math.floor((t * 2) % 4) === i ? COR.amarelo : undefined, esp: 6 }); txt(s, 747 + i * 115, 370, { fs: 38, fw: 900 }); }); txt("FILME", 920, 570, { fs: 44, fw: 900 }); });
      });
      const n = [8, 6, 4, 2].find((x) => t >= ini[x] - 0.3);
      if (!n) return;
      [2, 4, 6, 8].forEach((m, i) => { const at = m === n, x = 400 + i * 160; com({ s: 1 }, () => { bola(x, 112, at ? 40 : 30, at ? COR.amarelo : COR.painel, at ? undefined : COR.linha, 4); txt(String(m), x, 114, { fs: at ? 46 : 32, fw: 900, cor: at ? COR.tinta : COR.suave }); }); });
      com({ a: p(t, ini[n] - 0.3, 0.35) * (1 - p(t, prox[n] - 0.65, 0.3)) }, () => {
        tabela(t, n);
        com({ a: n === 8 ? 1 - p(t, v - 0.3, 0.3) : 1 }, () => txt(M[n].rot, 640, 572, { fs: 44, fw: 900, cor: COR.amarelo }));
        if (n !== 8) return;
        com({ a: entre(t, cta, soo - 0.1, 0.3) }, () => { const k = p(t, cinco, 0.3); rico([["30.000"], [" − "], ["25.000"], [" = ", COR.texto, k], ["5.000", COR.amarelo, k]], 640, 574, { fs: 46 }); com({ a: p(t, esse, 0.35) }, () => txt("o que o mês fez com a conta", 640, 636, { fs: 32, cor: COR.suave })); });
        com({ a: p(t, falou, 0.35) }, () => etiqueta("saldo do movimento", 400, 574, { fs: 34, cor: "#fff" }));
        com({ a: p(t, efe, 0.35) }, () => etiqueta("efeito do período", 880, 574, { fs: 34, cor: "#fff" }));
        com({ a: entre(t, soo, falou - 0.1) }, () => txt("só o de oito separa isso", 640, 574, { fs: 40, fw: 800 }));
        com({ a: p(t, fim, 0.3), x: 640, y: 652, s: 1 + 0.15 * pulso(t, fim) }, () => txt("8 COLUNAS", 0, 0, { fs: 54, fw: 900, cor: COR.amarelo }));
      });
    };
  },
};

/* ---------- 23. para levar ---------- */
const levar = {
  trechos: [23],
  monta(f) {
    const a = f("o balancete é uma"), b = f("os saldos vêm"), c = f("aberto tem"), d = f("e ele não é"), e = f("apareceu um erro"), g = f("coloque o peso"), h = f("veja se a balança");
    const C = [[a, "é uma BALANÇA", "compara os dois lados, e só"], [b, "vem do RAZÃO", "que é conta por conta"], [c, "ABERTO tem resultado", "fechado não tem"], [d, "NÃO é demonstração", "é conferência interna"]];
    return (t) => {
      com({ a: 1 - p(t, e - 0.4, 0.3) }, () => C.forEach(([ini, s, sub], i) => {
        const k = p(t, ini, 0.5), x = 70 + (i % 2) * 580, y = 110 + Math.floor(i / 2) * 285;
        com({ a: k, y: (1 - k) * 30 }, () => {
          cartao(x, y, 560, 258, { borda: COR.amarelo, esp: 4 });
          if (i === 0) balanca(x + 112, y + 172, 0, { s: 0.42, braco: 130, prato: 130, luz: 1, rotulos: false });
          if (i === 1) { ret(x + 50, y + 60, 120, 140, { cor: "#1c5d3a", r: 8 }); ret(x + 64, y + 84, 92, 100, { cor: COR.papel, r: 4 }); for (let j = 0; j < 4; j++) lin([[x + 74, y + 102 + j * 20], [x + 146, y + 102 + j * 20]], { cor: ["#2f6fe0", "#2f6fe0", "#d13438", "#2f9e44"][j], esp: 7 }); }
          if (i === 2) { icone("moeda", x + 82, y + 110, 74); icone("aluguel", x + 140, y + 156, 74); }
          if (i === 3) { ret(x + 56, y + 66, 112, 134, { cor: COR.papel, r: 6 }); for (let j = 0; j < 4; j++) lin([[x + 72, y + 92 + j * 24], [x + 150, y + 92 + j * 24]], { cor: "#ced4da", esp: 7 }); xis(x + 112, y + 134, 46, 1, COR.vermelho, 13); }
          txt(s, x + 210, y + 104, { fs: 34, fw: 900, a: "left", max: 336 });
          txt(sub, x + 210, y + 158, { fs: 27, cor: COR.suave, a: "left", max: 336 });
        });
      }));
      com({ a: p(t, e, 0.4) }, () => {
        txt("Apareceu um erro na prova?", 640, 124, { fs: 48, fw: 900 });
        const k = p(t, g, 0.9, vaivem), ang = inclina(t, [[h, 10]]), b = balanca(640, 660, ang, { luz: t > h + 0.5 ? -1 : 0 });
        bloco(b[0] - 120, mistura(180, b[1] - 190, k), 240, 188, "A", "débito", null, { fs: 34 });
        bloco(b[2] - 120, mistura(180, b[3] - 70, k), 240, 68, "R", "crédito", null, { fs: 34 });
        com({ a: p(t, h, 0.35) }, () => txt("a balança pende?", 640, 210, { fs: 50, fw: 900, cor: COR.amarelo }));
      });
    };
  },
};

export const cenas = [ideia, mes, caixa, fornecedor, nasce, redutora, livros, erros, regra, lucro, aberto, interno, colunas, levar];
