/**
 * Texto de lei da seção Lei seca: vira o HTML do leitor (os grifos mexem direto no DOM, como nos
 * cadernos) e dá as contas de progresso. Cada trecho tem um número fixo (data-b): artigo × 10000 +
 * posição no artigo × 10, e a observação do trecho soma 5. Os números crescem na ordem da tela (os
 * grifos dependem disso) e corrigir um artigo no banco não desloca os grifos dos outros.
 */

/** Dispositivo: [tipo, rótulo, texto, extras]. */
export type ItemLei = [
  tipo: "art" | "par" | "inc" | "ali" | "ite" | "pena" | "rub" | "txt",
  rotulo: string,
  texto: string,
  extra?: {
    /** lei de 2025 ou 2026 que criou (i = 1) ou mudou (i = 0) o trecho */
    n?: string;
    i?: 0 | 1;
    /** quantas questões reais do banco citam este trecho (só quando 3 ou mais) */
    q?: number;
    /** observação: decisão do STF que muda a leitura do texto */
    o?: string;
  },
];

export interface ArtigoLei {
  /** número: "121", "147-A" */
  n: string;
  /** título curto do artigo */
  r: string;
  it: ItemLei[];
  /** de que lei é, quando o bloco junta mais de uma (LICP e LCP) */
  f?: string;
  /** títulos e capítulos que começam neste artigo: [rótulo, nome] */
  c?: [string, string][];
  /** quantas questões reais do banco citam o artigo */
  q?: number;
  /** o artigo inteiro veio de uma lei de 2025 ou 2026: [lei, 1 = criou, 0 = mudou] */
  nv?: [string, 0 | 1];
  /** pedaço de um artigo longo: "XXXVII a LXVII" */
  p?: string;
  /** continuação: o caput está no bloco anterior */
  cont?: 1;
}

export interface IndiceArtigo {
  n: string;
  r: string;
  q?: number;
  f?: string;
  /** palavras do artigo */
  w?: number;
}

/**
 * O que abre um quadro no meio do texto. **Negrito** dentro dos textos. São dois tipos:
 * - referência a outro dispositivo (f): (!) dourado colado no pedaço do texto que cita;
 * - entendimento (j e d): caixa roxa logo abaixo do trecho, "STF Súmula 711: a ideia".
 */
export interface Remissao {
  /** trecho (data-b) e o pedaço dele que faz a referência: o (!) entra logo depois */
  b: number;
  f?: string;
  /** de quem é o entendimento ("STF Súmula 711", "Doutrina (ultratividade)") e a ideia em uma linha */
  j?: string;
  d?: string;
  /** o que é citado ("§§ 4º e 6º do art. 121") e o nome disso ("Aumentos de pena do homicídio") */
  t: string;
  s: string;
  /** em poucas palavras */
  r: string;
  /** os casos: nome, de onde vem e itens */
  c?: { t: string; e?: string; i: string[] }[];
  /** exemplo e cuidado para a prova */
  x?: string;
  a?: string;
  /** o texto citado (vazio quando não há); com bloco e artigo quando dá para abrir em outra página da Lei seca */
  l: { n: string; it: ItemLei[]; bloco?: string; art?: string }[];
}

const PALAVRAS_POR_MINUTO = 170;

const SIGLAS: Record<string, string> = {
  cf: "CF",
  cp: "CP",
  cpp: "CPP",
  licp: "LICP",
  lcp: "LCP",
  l8069: "ECA",
  l9503: "CTB",
  cepe: "CE-PE",
};

export function siglaDaLei(lei: string, nome: string): string {
  return SIGLAS[lei] ?? nome.replace(/\/\d{4}.*$/, "");
}

/** "9" → "9º", "8-A" → "8º-A", "147-A" → "147-A". */
export function rotuloArtigo(n: string): string {
  const m = n.match(/^(\d+)(.*)$/);
  return m ? `${m[1]}${Number(m[1]) < 10 ? "º" : ""}${m[2]}` : n;
}

export function minutos(palavras: number): number {
  return Math.max(1, Math.round(palavras / PALAVRAS_POR_MINUTO));
}

export function duracao(palavras: number): string {
  return emHoras(minutos(palavras));
}

/** 75 → "1h15"; 40 → "40 min". */
export function emHoras(m: number): string {
  if (m < 60) return `${m} min`;
  return m % 60 === 0 ? `${m / 60}h` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
}

/** O bloco é da matéria, ou também cai nela. */
export function caiNaMateria(b: { materia_id: string; tambem_em: string[] }, materia: string | null): boolean {
  return b.materia_id === materia || (materia !== null && b.tambem_em.includes(materia));
}

/** Artigo dentro do bloco: o número basta, menos nos blocos que juntam duas leis. */
export function chaveArtigo(a: { n: string; f?: string }): string {
  return a.f ? `${a.f}:${a.n}` : a.n;
}

export function palavrasDoArtigo(a: ArtigoLei): number {
  return a.it.reduce((s, [, rot, t]) => s + t.split(/\s+/).length + (rot ? 1 : 0), 0);
}

/** Quantos artigos do bloco já foram lidos nesta volta (ignora número que não existe mais). */
export function lidosDoBloco(indice: IndiceArtigo[], lidos: string[] | undefined): number {
  if (!lidos?.length) return 0;
  const s = new Set(lidos);
  return indice.filter((a) => s.has(chaveArtigo(a))).length;
}

const simples = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Procura por número ("155", "cp 155", "147-A") ou por palavras do título do artigo, sem acento. */
export function procurarArtigos<B extends { lei: string; lei_nome: string; lei_desc: string; titulo: string; indice: IndiceArtigo[] }>(
  blocos: B[],
  busca: string,
  limite = 40
): { bloco: B; artigo: IndiceArtigo }[] {
  const termos = simples(busca)
    .replace(/\bart(s|igo|igos)?\b\.?/g, " ")
    .replace(/[º°,;]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (!termos.length) return [];
  const achados: { bloco: B; artigo: IndiceArtigo; peso: number }[] = [];
  for (const bloco of blocos) {
    const lei = simples(`${siglaDaLei(bloco.lei, bloco.lei_nome)} ${bloco.lei} ${bloco.lei_nome} ${bloco.lei_desc}`);
    const leiSemPonto = lei.replace(/\./g, "");
    for (const artigo of bloco.indice) {
      const titulo = simples(`${artigo.r} ${artigo.f ? siglaDaLei(artigo.f, artigo.f) : ""}`);
      const n = artigo.n.toLowerCase();
      let peso = 0;
      const serve = termos.every((t) => {
        if (n === t) peso += 4;
        else if (/^\d+$/.test(t) && n.startsWith(`${t}-`)) peso += 2;
        else if (titulo.includes(t)) peso += 2;
        else if (lei.includes(t) || leiSemPonto.includes(t)) peso += 0;
        else if (simples(bloco.titulo).includes(t)) peso += 1;
        else return false;
        return true;
      });
      if (serve && peso > 0) achados.push({ bloco, artigo, peso });
    }
  }
  // empate: o mais cobrado primeiro
  return achados
    .sort((a, b) => b.peso - a.peso || (b.artigo.q ?? 0) - (a.artigo.q ?? 0))
    .slice(0, limite)
    .map(({ bloco, artigo }) => ({ bloco, artigo }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Dispositivos citados, sem numeração nem selos. */
export function htmlDosItens(itens: ItemLei[]): string {
  return itens
    .map(([tipo, rot, texto]) => {
      const r = rotuloItem(tipo, rot);
      return `<p class="${CLASSE[tipo]}">${r ? `<b class="rot">${esc(r)}</b> ` : ""}${realcar(tipo, texto)}</p>`;
    })
    .join("");
}

/** O (!) fica colado na última palavra da referência, para nunca cair sozinho na linha de baixo. */
function comRemissoes(html: string, daqui: [Remissao, number][]): string {
  if (!daqui.length) return html;
  // primeiro só marca o lugar de cada uma; os botões entram no fim, para um não cair dentro do outro
  const marcado = daqui.reduce((h, [r], i) => {
    const f = esc(r.f ?? "");
    const corte = f.lastIndexOf(" ") + 1;
    return h.replace(f, () => `${f.slice(0, corte)}\uE000${f.slice(corte)}\uE001${i}\uE002`);
  }, html);
  return marcado.replace(/\uE000/g, '<span class="cola">').replace(/\uE001(\d+)\uE002/g, (_, i) => {
    const [r, k] = daqui[Number(i)];
    return `<button type="button" class="nota" data-nt data-r="${k}" aria-label="O que é: ${esc(r.t)}"></button></span>`;
  });
}

/** O número da n-ésima caixa roxa de um trecho nas marcas do áudio; igual ao de tools/lei-seca/falar.mjs. */
export const marcaDaIdeia = (b: number, n: number) => Math.round((b + 5) * 100 + n + 1) / 100;
/** O trecho de lei a que a marca pertence: a própria, ou a de cima da caixa roxa. */
export const trechoDaLei = (b: number) => (Number.isInteger(b) ? b : Math.floor(b / 10) * 10);

/** Entendimento do STF, do STJ ou da doutrina: a caixa inteira é o botão que abre o quadro. */
const entendimentos = (daqui: [Remissao, number][]) =>
  daqui
    .map(
      ([r, k], n) =>
        `<button type="button" class="juris" data-nt data-r="${k}" data-i="${marcaDaIdeia(r.b, n)}"><i aria-hidden="true">!</i>` +
        `<span><b>${esc(r.j ?? "")}:</b> ${esc(r.d ?? "")}</span></button>`
    )
    .join("");

/** Palavras que costumam virar a resposta da questão, com a cor de destaque; "Pena" em negrito. */
function realcar(tipo: ItemLei[0], texto: string): string {
  const t = esc(texto).replace(
    /(?<![a-zà-ú])(salvo|exceto|ressalvad[oa]s?|vedad[oa]s?|somente|apenas|independentemente)(?![a-zà-ú])/gi,
    '<i class="vira">$1</i>'
  );
  return tipo === "pena" ? t.replace(/^Penas?(?![a-z])/i, "<b>$&</b>") : t;
}

const CLASSE: Record<ItemLei[0], string> = {
  art: "caput",
  par: "par",
  inc: "inc",
  ali: "ali",
  ite: "ite",
  pena: "pena",
  rub: "rub",
  txt: "txt",
};

function rotuloItem(tipo: ItemLei[0], rot: string): string {
  if (!rot) return "";
  if (tipo === "inc") return `${rot} –`;
  if (tipo === "par" && !rot.startsWith("§")) return `${rot}.`;
  return rot;
}

const selo = ([lei, criou]: [string, 0 | 1 | undefined]) =>
  `<span class="novo" data-nt>${criou ? "Novo" : "Mudou"} · ${esc(lei)}</span>`;

/** A ★: tocar abre as questões. `chave` é a de lei_blocos.questoes ("53" ou "5#12"). */
const questoes = (q: number | undefined, oque: string, chave: string) => {
  const ver = q === 1 ? `Ver a questão que cobra ${oque}` : `Ver as ${q} questões que cobram ${oque}`;
  return q ? `<button type="button" class="cai" data-nt data-q="${esc(chave)}" title="${ver}" aria-label="${ver}">★ ${q}</button>` : "";
};

function observacao(texto: string, b: number): string {
  const m = texto.match(/^(STF[^:]{0,60}):\s*(.*)$/s);
  const [titulo, resto] = m ? [m[1], m[2]] : ["Obs.", texto];
  return `<p class="obs" data-b="${b}"><b>${esc(titulo)}:</b> ${esc(resto)}</p>`;
}

/** Nome curto de cada trecho, para o tocador: "Art. 129, § 2º, IV", "Art. 129, § 9º, pena". */
export function rotulosDosTrechos(artigos: ArtigoLei[]): Map<number, string> {
  const m = new Map<number, string>();
  artigos.forEach((a, i) => {
    const art = `${a.f ? `${siglaDaLei(a.f, a.f)}, art.` : "Art."} ${rotuloArtigo(a.n)}`;
    let par = "", inc = "", ali = "";
    a.it.forEach(([tipo, rot, texto, x], k) => {
      const b = (i + 1) * 10_000 + k * 10;
      if (tipo === "par") [par, inc, ali] = [rot.startsWith("§") ? rot : "par. único", "", ""];
      else if (tipo === "inc") [inc, ali] = [rot, ""];
      else if (tipo === "ali") ali = rot.replace(/\)$/, "");
      else if (tipo === "rub") par = inc = ali = "";
      else if (tipo === "pena") inc = ali = ""; // a pena é do parágrafo (ou do caput), não do último inciso
      const fim = tipo === "pena" ? "pena" : tipo === "rub" ? texto.toLowerCase() : tipo === "ite" ? rot : "";
      const nome = [art, par, inc, ali, fim].filter(Boolean).join(", ");
      m.set(b, nome);
      if (x?.o) m.set(b + 5, `${nome} (observação)`);
    });
  });
  return m;
}

/** O dono de cada caixa roxa, para o tocador: "STF Súmula 711". */
export function rotulosDasIdeias(remissoes: Remissao[]): Map<number, string> {
  const m = new Map<number, string>(), quantas = new Map<number, number>();
  for (const r of remissoes) {
    if (!r.j) continue;
    const n = quantas.get(r.b) ?? 0;
    quantas.set(r.b, n + 1);
    m.set(marcaDaIdeia(r.b, n), r.j);
  }
  return m;
}

const DIVISOES = ["parte", "livro", "título", "capítulo", "seção", "subseção"];
const divisao = (rotulo: string) => DIVISOES.indexOf(rotulo.trim().split(/\s/)[0].toLowerCase());

/**
 * Um bloco em HTML, inteiro ou só com os artigos de `estrelas` questões ou mais. A sigla da lei só aparece
 * no artigo quando o bloco junta mais de uma.
 */
export function htmlDoBloco(artigos: ArtigoLei[], remissoes: Remissao[] = [], estrelas = 0): string {
  // o capítulo que começa num artigo de fora passa para o primeiro que aparece dele
  let guardados: [string, string][] = [];
  return artigos
    .map((a, i) => {
      for (const c of a.c ?? []) {
        const n = divisao(c[0]);
        guardados = [...(n < 0 ? guardados : guardados.filter(([r]) => divisao(r) >= 0 && divisao(r) < n)), c];
      }
      if (estrelas && (a.q ?? 0) < estrelas) return "";
      const titulos = estrelas ? guardados : (a.c ?? []);
      guardados = [];
      const base = (i + 1) * 10_000;
      const chave = chaveArtigo(a);
      const nome = `${a.f ? `${siglaDaLei(a.f, a.f)}, art.` : "Art."} ${rotuloArtigo(a.n)}`;
      const caps = titulos
        .map(([rot, tit]) => `<p class="cap">${rot ? `<b>${esc(rot)}</b>` : ""}${tit ? `<span>${esc(tit)}</span>` : ""}</p>`)
        .join("");
      const itens = a.it
        .map(([tipo, rot, texto, x], k) => {
          const b = base + k * 10;
          const r = rotuloItem(tipo, rot);
          const daqui = remissoes.map((x, i): [Remissao, number] => [x, i]).filter(([x]) => x.b === b);
          return (
            `<p class="${CLASSE[tipo]}" data-b="${b}">${r ? `<b class="rot">${esc(r)}</b> ` : ""}${comRemissoes(realcar(tipo, texto), daqui.filter(([x]) => !x.j))}` +
            `${questoes(x?.q, "este trecho", `${chave}#${k}`)}${x?.n ? selo([x.n, x.i]) : ""}</p>` +
            (x?.o ? observacao(x.o, b + 5) : "") +
            entendimentos(daqui.filter(([x]) => x.j))
          );
        })
        .join("");
      return (
        (caps ? `<div class="caps" data-nt>${caps}</div>` : "") +
        `<section class="artigo" data-a="${esc(chave)}">` +
        `<header data-nt><button type="button" class="tique" aria-pressed="false" aria-label="Marcar ${esc(nome)} como lido"></button>` +
        `<h2><b>${esc(nome)}</b>${a.p ? ` <small>${esc(a.p)}</small>` : ""} <span>${esc(a.r)}</span></h2>${questoes(a.q, "este artigo", chave)}</header>` +
        (a.nv ? selo(a.nv) : "") +
        itens +
        `</section>`
      );
    })
    .join("");
}
