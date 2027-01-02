// Lei escrita → lei falada: "§ 1º-A" vira "parágrafo primeiro A", "XXXVII" vira "trinta e sete",
// "de 6 (seis) a 20 (vinte) anos" vira "de seis a vinte anos". Usado por audio.mjs.

const UN = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DEZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CEM = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
const ORD = ["", "primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "sétimo", "oitavo", "nono"];
const ORDD = ["", "décimo", "vigésimo", "trigésimo", "quadragésimo", "quinquagésimo", "sexagésimo", "septuagésimo", "octogésimo", "nonagésimo"];

export function cardinal(n) {
  if (n < 20) return UN[n];
  if (n < 100) return DEZ[Math.floor(n / 10)] + (n % 10 ? ` e ${UN[n % 10]}` : "");
  if (n === 100) return "cem";
  if (n < 1000) return CEM[Math.floor(n / 100)] + (n % 100 ? ` e ${cardinal(n % 100)}` : "");
  if (n < 1e6) {
    const m = Math.floor(n / 1000), r = n % 1000;
    return (m === 1 ? "mil" : `${cardinal(m)} mil`) + (r ? (r < 100 || r % 100 === 0 ? " e " : " ") + cardinal(r) : "");
  }
  const m = Math.floor(n / 1e6), r = n % 1e6;
  return `${cardinal(m)} ${m === 1 ? "milhão" : "milhões"}` + (r ? ` e ${cardinal(r)}` : "");
}
const fem = (s) => s.replace(/\bum\b(?! mil)/g, "uma").replace(/\bdois\b/g, "duas").replace(/entos\b/g, "entas");
export function ordinal(n, f = false) {
  if (n >= 100) return cardinal(n);
  const s = [ORDD[Math.floor(n / 10)], ORD[n % 10]].filter(Boolean).join(" ");
  return f ? s.replace(/o\b/g, "a") : s;
}
const VAL = { I: 1, V: 5, X: 10, L: 50, C: 100 };
export function romano(s) {
  let t = 0;
  for (let i = 0; i < s.length; i++) t += VAL[s[i]] < (VAL[s[i + 1]] ?? 0) ? -VAL[s[i]] : VAL[s[i]];
  let r = "", k = t;
  for (const [v, x] of [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (k >= v) (r += x), (k -= v);
  return r === s ? t : 0;
}
// nome da letra, para não virar preposição ("alínea a", "artigo 121-A")
const LETRA = { a: "á", b: "bê", c: "cê", d: "dê", e: "é", f: "éfe", g: "gê", h: "agá", i: "i", j: "jota", k: "cá", l: "éle", m: "ême", n: "êne", o: "ó", p: "pê", q: "quê", r: "érre", s: "ésse", t: "tê", u: "u", v: "vê", w: "dáblio", x: "xis", y: "ípsilon", z: "zê" };
const letra = (l) => LETRA[l.toLowerCase()] ?? l;
const comLetra = (s) => (s ? ` ${s.replace(/-/g, "").split("").map(letra).join(" ")}` : "");
const inciso = (n) => (n <= 10 ? ordinal(n) : cardinal(n));
const artigoN = (n) => (n < 10 ? ordinal(n) : cardinal(n));
const num = (s) => Number(s.replace(/\./g, ""));

/** "121-A" → "cento e vinte e um á" */
export function numeroArtigo(n) {
  const m = n.match(/^(\d+)((?:-[A-Z])*)$/);
  return m ? artigoN(Number(m[1])) + comLetra(m[2]) : n;
}

const PARTES = { 2: "meio", 3: "terço", 4: "quarto", 5: "quinto", 6: "sexto", 7: "sétimo", 8: "oitavo", 9: "nono", 10: "décimo" };
function fracao(a, b) {
  const x = Number(a), y = Number(b);
  if (x === 1 && y === 2) return "metade";
  return PARTES[y] ? `${cardinal(x)} ${PARTES[y]}${x > 1 ? "s" : ""}` : `${cardinal(x)} ${cardinal(y)} avos`;
}
const POR_EXTENSO = /^(?:(?:e|de|por|cento|cem|mil|um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|cinqüenta|sessenta|setenta|oitenta|noventa|\p{L}+entos|\p{L}+entas|milhão|milhões|meio|terço|terços|quarto|quartos|quinto|quintos|sexto|sextos|sétimo|sétimos|oitavo|oitavos|nono|nonos|décimo|décimos|avos|metade|reais|real|centavos|centavo|inteiros?|décimos?|primeiro|segundo)[\s,]*)+$/iu;
const FEM = /^\s+(?:horas?|vezes|vez|testemunhas|pessoas|parcelas|armas|vias|cópias|férias|remunerações|diárias|penas|partes|turmas|varas|propostas|publicações|infrações|sessões|votações|casas|câmaras|entidades|unidades|plantas|gramas|semanas|classes|faixas|matrizes|referências|zonas|provas|fases|etapas|vagas|licenças|faltas|refeições)\b/iu;

// Erros de digitação do texto oficial (Alepe): a tela mostra como está lá, a voz lê o certo.
const DIGITACAO = [
  ["serexpressamente", "ser expressamente"], ["qualquerque", "qualquer que"], ["obriga-lo á à", "obrigá-lo-á à"], ["mebros", "membros"], ["ainda estitui", "ainda estatui"],
  ["conveniência do sérvio", "conveniência do serviço"], ["Pátria, cuja hora", "Pátria, cuja honra"], ["12 (dose)", "12 (doze)"], ["pedida de inscrição", "pedido de inscrição"], ["desempeno", "desempenho"],
  ["proveito pessoa em", "proveito pessoal em"], ["chefe da repatriação", "chefe da repartição"], ["aptidão para ao", "aptidão para o"], ["à autorização a que estiver", "à autoridade a que estiver"], ["sabendo o início", "cabendo o início"],
  ["Pública indiciará dentre", "Pública indicará dentre"], ["outros definitivos em regulamento", "outros definidos em regulamento"], ["respectivos efetivos, ainda", "respectivos efeitos, ainda"], ["obtida deferimento", "obtido deferimento"],
  ["candidatos aprovadas", "candidatos aprovados"], ["terá direito e transporte", "terá direito a transporte"], ["policial, regulamenta na forma", "policial, regulamentada na forma"], ["específica e isso destinada", "específica a isso destinada"],
  ["obrigado a funcionário", "obrigado o funcionário"], ["considerada da procedente", "considerada procedente"], ["seus dependente e", "seus dependentes e"], ["aprovado no concurso curso", "aprovado no curso"], ["convoca-lo e presidí-lo", "convocá-lo e presidi-lo"],
];

/** Texto corrido de lei → texto para a voz. */
export function falado(texto) {
  let t = texto.normalize("NFC").replace(/[“”"‘’']/g, "").replace(/\s+/g, " ").trim();

  const MES = { jan: "janeiro", fev: "fevereiro", mar: "março", abr: "abril", mai: "maio", jun: "junho", jul: "julho", ago: "agosto", set: "setembro", out: "outubro", nov: "novembro", dez: "dezembro" };
  t = t.replace(/\bP2P\b/g, "pê dois pê");
  t = t.replace(/\bLC\s+(?=(?:n[º°.]*\s*)?\d)/g, "Lei Complementar ");
  for (const [errado, certo] of DIGITACAO) t = t.replaceAll(errado, certo);
  t = t.replace(/\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\/(\d{4})\b/gi, (_, m, y) => `${MES[m.toLowerCase()]} de ${y}`);
  t = t.replace(/\s+=\s+/g, ": ").replace(/\s+\+\s+/g, " mais ");

  // o número já vem por extenso entre parênteses: fica só o extenso
  t = t.replace(/(?:R\$\s*)?\d[\d.,/]*\s*%?\s*\(([^()]{2,120})\)/gu, (m, p) => (POR_EXTENSO.test(p.trim()) ? p.trim() : m));

  // dinheiro
  t = t.replace(/R\$\s*([\d.]+)(?:,(\d{2}))?/g, (_, r, c) => {
    const v = num(r);
    return `${cardinal(v)}${v >= 1e6 && v % 1e6 === 0 ? " de" : ""} ${v === 1 ? "real" : "reais"}${c && Number(c) ? ` e ${cardinal(Number(c))} centavos` : ""}`;
  });

  // § e artigo
  t = t.replace(/§§/g, "parágrafos").replace(/§/g, "parágrafo").replace(/\barts\./gi, "artigos").replace(/\bart\.?(?=\s*\d)/gi, "artigo").replace(/\bn[º°](s?)\.?\s*(?=[IVXLC]+(?!\p{L}))/gu, "inciso$1 ").replace(/\bn\.?\s?[º°]s?\.?\s*(?=\d)/gi, "número ");
  t = t.replace(/\b((?:Lei|Leis|Decreto|Decreto-Lei|Decretos-Leis|Complementar|Constitucional|Medida Provisória)),?\s+número\s+/gi, "$1 ");

  // 15.397/2026 → 15.397 de 2026; 1/3 → um terço; SDS/PCPE → SDS, PCPE
  t = t.replace(/(\d[\d.]*)\/((?:19|20)\d{2})\b/g, "$1 de $2");
  t = t.replace(/\b(\d{1,2})\/(\d{1,2})\b/g, (_, a, b) => fracao(a, b));
  t = t.replace(/\be\/ou\b/g, "ou").replace(/(\p{L})\/(\p{L})/gu, "$1, $2");

  // "art. 5º, X" → "artigo 5º, inciso X"
  t = t.replace(/(\bartigos?\s[^;:]*?\d[º°]?(?:-[A-Z])*,\s+|\be\s+\d+[º°]?(?:-[A-Z])*,\s+)(?=[IVXLC]+(?:-[A-Z])?(?![\p{L}\d]))/gu, "$1inciso ").replace(/\bns\.\s/g, "números ");

  // romanos: em inciso, ordinal até o décimo; em título, capítulo, seção e anexo, cardinal
  t = t.replace(/(?<![\p{L}\d-])([IVXLC]+)((?:-[A-Z])?)(?![\p{L}\d])/gu, (m, r, l, pos, tudo) => {
    const v = romano(r);
    if (!v || (r.length === 1 && !/[IVX]/.test(r))) return m;
    const chaves = [...tudo.slice(0, pos).matchAll(/\b(incisos?|itens|item|t[íi]tulos?|cap[íi]tulos?|se[çc][ãa]o|se[çc][õo]es|livros?|anexos?|classes?|parte)\b/giu)];
    const c = (chaves.at(-1)?.[1] ?? "inciso").toLowerCase();
    return (/^(inciso|ite)/.test(c) ? inciso(v) : cardinal(v)) + comLetra(l);
  });

  // alínea a → alínea "á"; o mesmo nas listas: alíneas a, b e c
  t = t.replace(/\b(al[íi]neas?)\s+((?:[a-z]\b(?:\s*,\s*|\s+e\s+|\s+ou\s+|\s+a\s+)?)+)/giu, (_, k, l) => {
    const fim = l.match(/\s*$/)[0];
    const itens = l.trim().split(/(\s*,\s*|\s+)/);
    let espera = true; // letra, separador, letra… ("a" depois de letra é preposição)
    const s = itens.map((x) => {
      if (!/^[a-z]$/i.test(x)) { if (/,/.test(x)) espera = true; return x; }
      if (espera) { espera = false; return letra(x); }
      espera = true;
      return x;
    });
    return `${k} ${s.join("")}${fim}`;
  });

  // ordinais: 1º, 2ª, 1º-A
  t = t.replace(/(\d+)\s?[º°]((?:-[A-Z])*)(?![\p{L}])/gu, (_, n, l) => ordinal(Number(n)) + comLetra(l));
  t = t.replace(/(\d+)\s?ª(?![\p{L}])/gu, (_, n) => ordinal(Number(n), true));

  // o que sobrou de número
  t = t.replace(/(\d[\d.]*\d|\d),(\d+)\s*%/g, (_, a, b) => `${cardinal(num(a))} vírgula ${/^0/.test(b) && Number(b) ? "zero " : ""}${cardinal(Number(b))} por cento`);
  t = t.replace(/(\d[\d.]*\d|\d)\s*%/g, (_, a) => `${cardinal(num(a))} por cento`);
  t = t.replace(/(\d+),(\d+)/g, (_, a, b) => `${cardinal(Number(a))} vírgula ${cardinal(Number(b))}`);
  t = t.replace(/(\d+)((?:-[A-Z])+)(?![\p{L}])/gu, (_, n, l) => artigoN(Number(n)) + comLetra(l));
  t = t.replace(/\d{1,3}(?:\.\d{3})+|\d+/g, (m, pos, tudo) => {
    const s = cardinal(num(m));
    return FEM.test(tudo.slice(pos + m.length)) ? fem(s) : s;
  });

  // pontuação que a voz entende
  t = t.replace(/^(Penas?)\s*[-–—:]\s*/i, "$1: ").replace(/\s+[-–—]\s+/g, ", ").replace(/\s*\(\s*/g, ", ").replace(/\s*\)\s*([,;:.])/g, "$1").replace(/\s*\)\s*/g, ", ");
  t = t.replace(/;\s*e\s*$/, ".").replace(/;\s*ou\s*$/, ", ou.").replace(/[;,]\s*$/, ".");
  t = t.replace(/\s+([,;:.])/g, "$1").replace(/,\s*,/g, ",").replace(/([:;])\s*,/g, "$1").replace(/\s+/g, " ").replace(/^[\s,;:.]+/, "").trim();
  if (!/[.:!?]$/.test(t)) t += ".";
  return t[0].toUpperCase() + t.slice(1);
}

const LEI_FALADA = { licp: "Lei de Introdução ao Código Penal", lcp: "Lei das Contravenções Penais" };

function rotuloFalado(tipo, rot) {
  if (tipo === "inc") {
    const m = rot.match(/^([IVXLC]+)((?:-[A-Z])*)/);
    return m ? `Inciso ${inciso(romano(m[1]))}${comLetra(m[2])}.` : "";
  }
  if (tipo === "ali") return `Alínea ${letra(rot[0])}${/^[a-z]-/.test(rot) ? comLetra(rot.slice(1, 3)) : ""}.`;
  if (tipo === "par") {
    if (!rot.startsWith("§")) return "Parágrafo único.";
    const m = rot.match(/(\d+)º?((?:-[A-Z])*)/);
    return `Parágrafo ${artigoN(Number(m[1]))}${comLetra(m[2])}.`;
  }
  return "";
}

function obsFalada(o) {
  const m = o.match(/^(STF[^:]{0,60}):\s*(.*)$/s);
  return m ? `Observação do Supremo: ${falado(m[2])}` : `Observação: ${falado(o)}`;
}

const PROCESSOS = [[/\bMIs\b/, "mandados de injunção"], [/\bInq\b/, "inquérito"], [/\bAPn?\b/, "ação penal"], [/\bAO\b/, "ação originária"], [/\bADCs\b/, "ações declaratórias"], [/\bPet\b/, "petição"], [/\bRcl\b/, "reclamação"]];

/** Macetes e medidas das ideias, que não aparecem no texto de lei. */
const paraOuvir = (s) =>
  s
    .replace(/^"([^"]+)"/, "A expressão $1")
    .replace(/\bMP3\.COM\b/, "MP três ponto com")
    .replace(/\b(\d\d)(\d\d)-(\d\d)(\d\d)\b/g, "$1, $2, $3, $4")
    .replace(/\b(\d),(\d\d) m\b/g, "$1 metro e $2")
    // SO-CI-DI-VA-PLU, Su-Per-I-R: uma palavra só
    .replace(/\b\p{Lu}\p{L}*(?:-\p{Lu}\p{L}*){2,}(?!\p{L})/gu, (m) => m[0] + m.slice(1).replaceAll("-", "").toLowerCase())
    // palavra em maiúsculas não é sigla: a voz soletraria
    .replace(/(?<!\p{L})(?!ADPF|INSS|CNMP)(?:\p{Lu}{4,}|NÃO)(?!\p{L})/gu, (m) => m[0] + m.slice(1).toLowerCase());

/**
 * A caixa roxa falada, começando pelo dono: "STF, Súmula setecentos e onze. No crime que…". Número
 * longo de processo (HC 598.051, REsp 1.689.173) fica só na tela: de ouvido não ajuda.
 */
export function ideiaFalada({ j, d }) {
  const m = j.match(/^(STF e STJ|\S+)(?: \((.*)\)| (.*))?$/s); // "Doutrina (ultratividade)", "STF Súmula 711"
  let dono = m[2] ? `${m[1]}: ${m[2]}` : m[3] && !/\d\.?\d{3}\.?\d|\d\d\.\d{3}/.test(m[3]) ? `${m[1]}, ${m[3]}` : m[1];
  if (m[3] && !/^\p{Lu}{2,}$/u.test(m[1])) dono = j; // "Lei Maria da Penha", "Código Penal, art. 51"
  for (const [de, para] of PROCESSOS) dono = dono.replace(de, para);
  return `${falado(paraOuvir(dono))} ${falado(paraOuvir(d))}`;
}

/** O número da n-ésima caixa roxa de um trecho; igual ao de src/features/lei/textoLei.ts. */
export const marcaDaIdeia = (b, n) => Math.round((b + 5) * 100 + n + 1) / 100;

/** Trechos de um bloco na ordem do leitor: { b (o mesmo data-b da tela), t (texto falado), novo }; a ideia de cada caixa roxa vem logo depois do trecho dela. */
export function trechos(bloco) {
  const out = [];
  bloco.artigos.forEach((a, i) => {
    const base = (i + 1) * 10000;
    a.it.forEach(([tipo, rot, texto, x], k) => {
      let t = [rotuloFalado(tipo, rot), falado(texto)].filter(Boolean).join(" ");
      if (k === 0) {
        const lei = a.f ? `${LEI_FALADA[a.f] ?? a.f}, artigo` : "Artigo";
        t = `${lei} ${numeroArtigo(a.n)}. ${falado(a.r)} ${t}`;
      }
      out.push({ b: base + k * 10, t, novo: k === 0 });
      if (x?.o) out.push({ b: base + k * 10 + 5, t: obsFalada(x.o) });
      const daqui = (bloco.remissoes ?? []).filter((r) => r.j && r.b === base + k * 10);
      daqui.forEach((r, n) => out.push({ b: marcaDaIdeia(r.b, n), t: ideiaFalada(r), ideia: true }));
    });
  });
  return out;
}
