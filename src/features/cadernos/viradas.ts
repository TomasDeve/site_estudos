/**
 * Marcas de página (`.pgm`) do caderno. No PDF a página às vezes vira no meio de uma tabela, de um
 * quadro, de uma lista ou de um mapa mental; no site isso separaria a tabela do cabeçalho dela.
 * Aqui a marca sai de dentro do bloco e vai para o começo ou o fim dele (o lado com menos texto),
 * e um título nunca fica sozinho no fim da página. O número das páginas continua o do PDF.
 */

const TITULO = ".kh, h1, h2, h3, h4";
/** Pouco texto entre duas marcas: a página ficaria vazia. */
const MINIMO = 80;

/** Texto do trecho sem as legendas das imagens: elas não existem no PDF e mudariam o lugar da virada. */
function textoDe(r: Range): string {
  const t = r.cloneContents();
  t.querySelectorAll(".tela").forEach((e) => e.remove());
  return t.textContent ?? "";
}

function letras(de: Node, ate: Node): number {
  const r = document.createRange();
  r.setStartAfter(de);
  r.setEndBefore(ate);
  return textoDe(r).replace(/\s+/g, "").length;
}

/** Põe a marca antes de `ref` (ou no fim de `pai`), subindo por cima de um título que ficaria para trás. */
function porAntes(marca: HTMLElement, pai: Element, ref: Element | null) {
  let alvo = ref;
  for (;;) {
    const ant: Element | null = alvo ? alvo.previousElementSibling : pai.lastElementChild;
    if (!ant || ant === marca || !ant.matches(TITULO)) break;
    alvo = ant;
  }
  pai.insertBefore(marca, alvo);
}

export function arrumarViradas(raiz: HTMLElement) {
  const marcas = Array.from(raiz.querySelectorAll<HTMLElement>(".pgm[data-pg]"));
  marcas.forEach((velha, i) => {
    // o bloco inteiro que contém a marca: o filho direto do capítulo
    let bloco: HTMLElement | null = null;
    for (let e = velha.parentElement; e && e !== raiz && !e.matches("section, .gabsim"); e = e.parentElement) bloco = e;
    const tituloAtras = !bloco && !!velha.previousElementSibling?.matches(TITULO);
    if (i === 0 || (!bloco && !tituloAtras)) return;

    const pai = (bloco ?? velha).parentElement!;
    const depoisDoBloco = bloco?.nextElementSibling ?? null;
    let comeco = true;
    if (bloco) {
      const antes = document.createRange();
      antes.setStart(bloco, 0);
      antes.setEndBefore(velha);
      const inteiro = document.createRange();
      inteiro.selectNodeContents(bloco);
      comeco = textoDe(antes).length * 2 <= textoDe(inteiro).length;
    }
    // dentro de tabela ou lista a marca é <tr>/<li>/<span>: fora dela vira <div>
    const nova = document.createElement("div");
    nova.className = "pgm";
    nova.id = velha.id;
    nova.dataset.pg = velha.dataset.pg;
    nova.setAttribute("data-nt", "");
    const lugarAntigo = velha.nextSibling;
    const paiAntigo = velha.parentElement!;
    velha.remove();

    const anterior = marcas[i - 1];
    const proxima = marcas[i + 1];
    const cabe = () => letras(anterior, nova) >= MINIMO && (!proxima || letras(nova, proxima) >= MINIMO);
    const opcoes = bloco ? (comeco ? [bloco, depoisDoBloco] : [depoisDoBloco, bloco]) : [lugarAntigo as Element | null];
    for (const ref of opcoes) {
      porAntes(nova, pai, ref);
      if (cabe()) {
        marcas[i] = nova;
        return;
      }
    }
    nova.remove();
    paiAntigo.insertBefore(velha, lugarAntigo);
  });
}

/** Um pedaço do caderno e as páginas em que ele aparece (`de` ≠ `ate` só se a marca ficou dentro dele). */
export type Trecho = { el: HTMLElement; de: number; ate: number };

/** Em que página está cada bloco e cada capítulo, na ordem do caderno. */
export function mapearPaginas(raiz: HTMLElement): Trecho[] {
  const trechos: Trecho[] = [];
  let pg = 1;
  const visitar = (pai: Element) => {
    for (const el of Array.from(pai.children) as HTMLElement[]) {
      if (el.matches(".pgm[data-pg]")) pg = Number(el.dataset.pg);
      const t: Trecho = { el, de: pg, ate: pg };
      trechos.push(t);
      if (el.matches("section, .gabsim")) {
        const i = trechos.length;
        visitar(el);
        if (trechos.length > i) t.de = trechos[i].de; // capítulo que começa pela própria marca
      } else {
        const dentro = el.querySelectorAll<HTMLElement>(".pgm[data-pg]");
        if (dentro.length) pg = Number(dentro[dentro.length - 1].dataset.pg);
      }
      t.ate = pg;
    }
  };
  visitar(raiz);
  return trechos;
}
