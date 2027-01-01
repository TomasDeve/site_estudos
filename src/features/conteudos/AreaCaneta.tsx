import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { Circle, CircleAlert, Eraser, Highlighter, MoveUpRight, Pencil, PenLine, Slash, Trash2, Type, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import {
  ateRetangulo,
  caminho,
  centro,
  CORES,
  distancia,
  guardaNoAparelho,
  impressaoDigital,
  pontosDaForma,
  type Cor,
  type Forma,
  type Guarda,
  type Traco,
} from "./caneta";
import { CaixaObservacao, EditorTexto, Nota } from "./NotasCaneta";

/** Um risco já posto no lugar: x, y dentro da área e a escala da letra. */
interface Desenho {
  chave: string;
  traco: Traco;
  x: number;
  y: number;
  s: number;
  /** Tamanho da letra da página, para os textos escritos por cima. */
  fonte: number;
}

/** Um pedaço da página a que um risco pode se prender, e o nome com que ele fica guardado. */
export interface Peca {
  el: HTMLElement;
  chave: string;
}
/** Como a página se divide: os cards e, dentro de cada um, os textos. */
export interface Mapa {
  cards: string;
  chave: (card: HTMLElement) => string;
  textos: (card: HTMLElement) => Peca[];
  /** Até quantos pixels do texto o risco ainda se prende a ele (40); além disso, prende-se ao card. */
  alcance?: number;
}

/** O que só o caderno tem: marca-texto, texto solto, (!) com observação e tudo guardado na conta. */
export interface Completa {
  guarda: Guarda & { ouvir: (f: () => void) => () => void };
  /** As cores do marca-texto. */
  cores: readonly { id: string; nome: string; fundo: string }[];
  /** O texto entre dois pontos da tela. */
  trecho: (x0: number, y0: number, x1: number, y1: number) => Range | null;
  /** Grifa e devolve como desfazer. */
  grifar: (trecho: Range, cor: string) => (() => void) | null;
  /** O grifo que está num ponto da tela. */
  grifoEm: (x: number, y: number) => string | null;
  apagarGrifo: (id: string) => (() => void) | null;
  /** Dois dedos para o lado. */
  virar: (dir: 1 | -1) => void;
}

type Ferramenta = "caneta" | "marca" | "texto" | "obs" | "borracha";
const FERRAMENTAS = [
  { id: "caneta", nome: "Riscar", dica: "Risco solto, círculo, seta ou linha reta", Icone: PenLine },
  { id: "marca", nome: "Marca-texto", dica: "Passe por cima do texto", Icone: Highlighter },
  { id: "texto", nome: "Texto", dica: "Toque onde quer escrever; arraste para mover", Icone: Type },
  { id: "obs", nome: "Observação (!)", dica: "Toque onde quer o (!); arraste para mover", Icone: CircleAlert },
  { id: "borracha", nome: "Borracha", dica: "Passe por cima do que quer apagar", Icone: Eraser },
] as const;

const FORMAS: { id: Forma; nome: string; dica: string; Icone: typeof Circle }[] = [
  { id: "livre", nome: "À mão livre", dica: "passe para riscar", Icone: Pencil },
  { id: "circulo", nome: "Círculo", dica: "arraste por cima do que quer circular", Icone: Circle },
  { id: "seta", nome: "Seta", dica: "arraste; a ponta fica onde você soltar", Icone: MoveUpRight },
  { id: "reta", nome: "Linha reta", dica: "arraste de um lado ao outro", Icone: Slash },
];

/** O texto solto ou a observação que está sendo escrita; `de`: a que já existia. */
interface Escrita {
  tipo: "texto" | "obs";
  cor: Cor;
  x: number;
  y: number;
  fonte: number;
  texto: string;
  de?: { chave: string; traco: Traco };
}

/** O que identifica um texto associado: o texto e as figuras dele (só com figura, o texto é igual em todas). */
const conteudoDe = (el: HTMLElement) => (el.textContent ?? "") + [...el.querySelectorAll("img")].map((i) => i.getAttribute("src")).join("");

/** Questões: cards com `id="q-<id da questão>"`. O texto associado vale para todas as questões dele. */
const QUESTOES: Mapa = {
  cards: 'li[id^="q-"]',
  chave: (card) => `q:${card.id.slice(2)}`,
  textos: (card) =>
    [...card.querySelectorAll<HTMLElement>("[data-grifo-chave], [data-caneta]")].map((el) => {
      const nome = el.dataset.caneta ?? el.dataset.grifoChave!.split(":").pop()!;
      return { el, chave: nome === "texto_associado" ? `t:${impressaoDigital(conteudoDe(el))}` : `${QUESTOES.chave(card)}:${nome}` };
    }),
};

/** O retângulo de cada letra de um bloco, pela posição dela no texto. */
function letrasDe(el: HTMLElement) {
  const nos: { no: Text; ini: number }[] = [];
  let total = 0;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const no = w.currentNode as Text;
    nos.push({ no, ini: total });
    total += no.length;
  }
  const faixa = document.createRange();
  const ret = (i: number): DOMRect | undefined => {
    let k = nos.length - 1;
    while (k > 0 && nos[k].ini > i) k--;
    const n = nos[k];
    if (!n || i < 0 || i - n.ini >= n.no.length) return undefined;
    faixa.setStart(n.no, i - n.ini);
    faixa.setEnd(n.no, i - n.ini + 1);
    return faixa.getClientRects()[0];
  };
  return { total, ret };
}

const fonteDe = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize) || 14;
/** Está na tela (e não num pedaço escondido, como as outras páginas do caderno). */
const aparece = (el: HTMLElement) => el.getClientRects().length > 0;
/** Tamanho dos textos escritos por cima, perto da letra da página. */
const LETRA_NOTA = 0.92;
const novoId = () => crypto.randomUUID();

/**
 * Caneta para riscar por cima do texto. Envolve a área das questões e põe no canto o botão
 * que liga e desliga: ligada, o dedo ou o mouse desenha (dois dedos ou a roda rolam a página e um
 * toque simples continua apertando o botão que está embaixo); desligada, os riscos ficam à mostra.
 *
 * Cada risco se prende à letra mais perto do meio dele. Assim ele anda junto quando o texto abre,
 * a fonte muda ou a resposta aparece.
 *
 * Com `controle`, o botão de ligar é da página (na Lei seca, na barra de cima) e a barra das cores
 * fica no rodapé, `acima` pixels mais alta. Com `completa` (cadernos) entram também o marca-texto, o
 * texto solto e o (!).
 */
export function AreaCaneta({
  children,
  className = "",
  mapa = QUESTOES,
  controle,
  completa,
}: {
  children: ReactNode;
  className?: string;
  /** Precisa ser sempre o mesmo objeto (fora do componente ou num useMemo). */
  mapa?: Mapa;
  controle?: { ligada: boolean; mudar: (ligada: boolean) => void; lugar: string; acima: number };
  /** Precisa ser sempre o mesmo objeto. */
  completa?: Completa;
}) {
  const [minha, setMinha] = useState(false);
  const ligada = controle?.ligada ?? minha;
  const mudar = controle?.mudar ?? setMinha;
  const [cor, setCor] = useState<Cor>("vermelho");
  const [ferramenta, setFerramenta] = useState<Ferramenta>("caneta");
  const borracha = ferramenta === "borracha";
  const [forma, setForma] = useState<Forma>("livre");
  const [corMarca, setCorMarca] = useState("amarelo");
  const [escrita, setEscrita] = useState<Escrita | null>(null);
  const [desenhos, setDesenhos] = useState<Desenho[]>([]);
  const [passos, setPassos] = useState(0);

  const areaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const camadaRef = useRef<HTMLDivElement>(null);
  const vivoRef = useRef<SVGPathElement>(null);
  const marcaRef = useRef<SVGPathElement>(null);
  const [noAparelho] = useState(() => (completa ? null : guardaNoAparelho()));
  const guarda = completa?.guarda ?? noAparelho!;
  const { tracos } = guarda;
  const desenhosRef = useRef<Desenho[]>([]);
  /** O que está sendo escrito, com o texto de agora. */
  const escritaRef = useRef<Escrita | null>(null);
  /** Para desfazer, um passo de cada vez. */
  const pilha = useRef<(() => void)[]>([]);
  const semEspaco = useRef(false);

  // ---------- Onde cada risco fica ----------
  /** Texto e (!) nunca ficam cortados na borda da página, mesmo escritos numa tela maior. */
  const encaixar = useCallback(() => {
    const area = areaRef.current;
    const notas = [...(area?.querySelectorAll<HTMLElement>("[data-nota], [data-editor]") ?? [])];
    if (!area || !notas.length) return;
    const [a, j] = [area.getBoundingClientRect(), area.parentElement!.getBoundingClientRect()];
    const [esq, dir, alto, baixo] = [Math.max(a.left, j.left), Math.min(a.right, j.right), Math.max(a.top, j.top), Math.min(a.bottom, j.bottom)];
    for (const el of notas) el.style.translate = "";
    const lugares = notas.map((el) => el.getBoundingClientRect());
    notas.forEach((el, i) => {
      const r = lugares[i];
      const dx = Math.max(Math.min(0, dir - 4 - r.right), esq + 4 - r.left);
      const dy = Math.max(Math.min(0, baixo - 4 - r.bottom), alto + 4 - r.top);
      if (dx || dy) el.style.translate = `${dx}px ${dy}px`;
    });
  }, []);

  const medir = useCallback(() => {
    const area = areaRef.current;
    if (!area) return;
    const base = area.getBoundingClientRect();
    const out: Desenho[] = [];
    if (tracos.size) {
      for (const card of area.querySelectorAll<HTMLElement>(mapa.cards)) {
        const daPagina = fonteDe(card);
        for (const { el, chave } of [{ el: card, chave: mapa.chave(card) }, ...mapa.textos(card)]) {
          const lista = tracos.get(chave);
          if (!lista?.length || !aparece(el)) continue;
          const letras = letrasDe(el);
          const fonte = fonteDe(el);
          for (const traco of lista) {
            const letra = traco.em >= 0 ? letras.ret(traco.em) : undefined;
            const r = letra ?? el.getBoundingClientRect();
            out.push({
              chave,
              traco,
              x: Math.round((r.left - base.left) * 10) / 10,
              y: Math.round((r.top - base.top) * 10) / 10,
              s: letra ? fonte / traco.fonte : 1,
              fonte: daPagina * LETRA_NOTA,
            });
          }
        }
      }
    }
    const antes = desenhosRef.current;
    const igual =
      antes.length === out.length &&
      out.every((d, i) => {
        const a = antes[i];
        return d.traco === a.traco && d.x === a.x && d.y === a.y && d.s === a.s && d.fonte === a.fonte;
      });
    if (igual) return encaixar();
    desenhosRef.current = out;
    setDesenhos(out);
  }, [tracos, mapa, encaixar]);

  useLayoutEffect(encaixar, [encaixar, desenhos, escrita]);

  useLayoutEffect(() => {
    const area = areaRef.current!;
    let raf = 0;
    const agendar = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(medir);
    };
    medir();
    const tamanho = new ResizeObserver(agendar);
    tamanho.observe(area);
    const conteudo = new MutationObserver((ms) => {
      if (ms.some((m) => !svgRef.current?.contains(m.target))) agendar();
    });
    // no caderno, virar a página só troca classes: a altura pode até ficar igual
    if (completa) {
      tamanho.observe(area.parentElement!);
      conteudo.observe(area, { childList: true, subtree: true, attributeFilter: ["class"] });
    } else conteudo.observe(area, { childList: true, subtree: true });
    const parar = completa?.guarda.ouvir(medir);
    return () => {
      cancelAnimationFrame(raf);
      tamanho.disconnect();
      conteudo.disconnect();
      parar?.();
    };
  }, [medir, completa]);

  // ---------- Mudar, guardar e desfazer ----------
  const trocar = useCallback(
    (chave: string, lista: Traco[]) => {
      try {
        guarda.gravar(chave, lista);
      } catch {
        if (!semEspaco.current) toast.error("Sem espaço neste aparelho: os riscos novos somem ao fechar a página.");
        semEspaco.current = true;
      }
    },
    [guarda]
  );

  const paraDesfazer = useCallback((voltar: (() => void) | null) => {
    if (!voltar) return;
    pilha.current = [...pilha.current.slice(-99), voltar];
    setPassos(pilha.current.length);
  }, []);

  /** Um passo de riscos: como estava cada bloco mexido. */
  const empilhar = useCallback(
    (passo: Map<string, Traco[]>) => {
      if (passo.size) paraDesfazer(() => passo.forEach((lista, chave) => trocar(chave, lista)));
    },
    [paraDesfazer, trocar]
  );

  const desfazer = useCallback(() => {
    pilha.current.pop()?.();
    setPassos(pilha.current.length);
    medir();
  }, [medir]);

  function limpar() {
    const passo = new Map<string, Traco[]>();
    for (const { chave } of desenhosRef.current) passo.set(chave, tracos.get(chave) ?? []);
    for (const chave of passo.keys()) trocar(chave, []);
    empilhar(passo);
    medir();
  }

  useEffect(() => {
    if (!ligada) return;
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable=true]")) return;
      // tem uma janela aberta: o Esc é dela
      if (document.body.style.overflow === "hidden" || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === "Escape") mudar(false);
      else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        desfazer();
      }
    };
    // na captura, para ver a janela antes de ela se fechar
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [ligada, mudar, desfazer]);

  // ---------- O gesto ----------
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const rolando = useRef(false);
  const ritmo = useRef({ v: 0, t: 0, raf: 0 });
  /** Quanto os dois dedos já andaram, para saber se era para virar a página. */
  const andado = useRef({ x: 0, y: 0 });
  /** O gesto em andamento: pontos na área, onde começou na tela e, na borracha, o que ela já tirou. */
  const gesto = useRef<{
    p: number[];
    /** Onde começou, na área: é de lá que a forma sai. */
    ini: [number, number];
    x0: number;
    y0: number;
    andou: boolean;
    passo: Map<string, Traco[]>;
    /** Borracha: grifos por onde ela passou. */
    grifos: Set<string>;
    /** Marca-texto: o trecho até aqui. */
    trecho?: Range | null;
    /** Texto ou (!) sendo levado para outro lugar. */
    nota?: { d: Desenho; el: HTMLElement; dx: number; dy: number };
  } | null>(null);

  const mostrarVivo = () => {
    const g = gesto.current;
    vivoRef.current?.setAttribute("d", caminho(g && ferramenta === "caneta" ? g.p : []));
    let marca = "";
    if (g?.trecho) {
      const base = areaRef.current!.getBoundingClientRect();
      for (const r of g.trecho.getClientRects()) if (r.width) marca += `M${r.left - base.left} ${r.top - base.top}h${r.width}v${r.height}h${-r.width}z`;
    }
    marcaRef.current?.setAttribute("d", marca);
  };

  /** Prende à letra mais perto do meio; longe de qualquer texto, ao canto do card. */
  function prender(p: number[], resto: Pick<Traco, "id" | "cor"> & Partial<Traco>) {
    const area = areaRef.current!;
    const base = area.getBoundingClientRect();
    const [cx, cy] = centro(p);
    const [mx, my] = [cx + base.left, cy + base.top];
    const perto = <T extends { el: HTMLElement }>(lista: T[]) =>
      lista.reduce<{ item: T; d: number } | null>((m, item) => {
        const d = ateRetangulo(item.el.getBoundingClientRect(), mx, my);
        return !m || d < m.d ? { item, d } : m;
      }, null);
    const card = perto([...area.querySelectorAll<HTMLElement>(mapa.cards)].map((el) => ({ el })))?.item.el;
    if (!card) return null;
    const bloco = perto(mapa.textos(card).filter(({ el }) => aparece(el)));
    let alvo = { el: card, chave: mapa.chave(card), em: -1, r: card.getBoundingClientRect() };
    if (bloco && bloco.d <= (mapa.alcance ?? 40)) {
      const { total, ret } = letrasDe(bloco.item.el);
      let menor = Infinity;
      for (let i = 0; i < total; i++) {
        const r = ret(i);
        if (!r?.width) continue;
        const d = ateRetangulo(r, mx, my);
        if (d < menor) {
          menor = d;
          alvo = { ...bloco.item, em: i, r };
        }
        if (d === 0) break;
      }
    }
    const [ox, oy] = [alvo.r.left - base.left, alvo.r.top - base.top];
    const traco: Traco = {
      ...resto,
      em: alvo.em,
      fonte: fonteDe(alvo.el),
      p: p.map((v, i) => Math.round((v - (i % 2 ? oy : ox)) * 10) / 10),
    };
    return { chave: alvo.chave, traco };
  }

  /** Põe um risco ou texto na página; com o que já existia, ele muda de lugar. */
  function guardar(p: number[], resto: Pick<Traco, "id" | "cor"> & Partial<Traco>, chaveAntiga?: string) {
    const novo = prender(p, resto);
    if (!novo) return;
    const passo = new Map<string, Traco[]>();
    if (chaveAntiga) {
      const lista = tracos.get(chaveAntiga) ?? [];
      passo.set(chaveAntiga, lista);
      if (chaveAntiga !== novo.chave) trocar(chaveAntiga, lista.filter((t) => t.id !== novo.traco.id));
    }
    const lista = tracos.get(novo.chave) ?? [];
    if (!passo.has(novo.chave)) passo.set(novo.chave, lista);
    trocar(novo.chave, [...lista.filter((t) => t.id !== novo.traco.id), novo.traco]);
    empilhar(passo);
    medir();
  }

  /** O texto ou o (!) que está num ponto da tela. */
  function notaEm(x: number, y: number, folga: number) {
    for (const d of [...desenhosRef.current].reverse()) {
      if (!d.traco.tipo) continue;
      const el = areaRef.current!.querySelector<HTMLElement>(`[data-nota="${d.traco.id}"]`);
      if (el && ateRetangulo(el.getBoundingClientRect(), x, y) <= folga) return { d, el };
    }
    return null;
  }

  function apagarEm(x: number, y: number, folga: number) {
    const g = gesto.current!;
    const base = areaRef.current!.getBoundingClientRect();
    const nota = notaEm(x + base.left, y + base.top, 2)?.d;
    const fora = desenhosRef.current.filter(
      (d) => d === nota || (!d.traco.tipo && distancia(d.traco.p, (x - d.x) / d.s, (y - d.y) / d.s) * d.s <= folga)
    );
    const grifo = completa && !fora.length ? porBaixo(() => completa.grifoEm(x + base.left, y + base.top)) : null;
    if (grifo) g.grifos.add(grifo);
    if (!fora.length) return;
    for (const { chave, traco } of fora) {
      const lista = tracos.get(chave) ?? [];
      if (!g.passo.has(chave)) g.passo.set(chave, lista);
      trocar(chave, lista.filter((t) => t.id !== traco.id));
    }
    medir();
  }

  /** Olha para o que está debaixo da camada da caneta. */
  function porBaixo<T>(olhar: () => T): T {
    const camada = camadaRef.current;
    if (camada) camada.style.pointerEvents = "none";
    const r = olhar();
    if (camada) camada.style.pointerEvents = "";
    return r;
  }

  /** Toque sem arrastar: aperta o botão que está debaixo da caneta (alternativa, Responder…). */
  function tocar(x: number, y: number) {
    const el = porBaixo(() => document.elementFromPoint(x, y));
    // no caderno os toques são do texto inteiro (alternativa, grifo, resposta coberta), não de botões
    const alvo = completa ? el : el?.closest("button, a, summary, label");
    if (alvo instanceof HTMLElement && areaRef.current?.contains(alvo)) alvo.click();
  }

  // ---------- Escrever ----------
  const abrirEscrita = useCallback((e: Escrita) => {
    escritaRef.current = e;
    // já com o campo na tela dentro do toque: fora dele o celular não abre o teclado
    flushSync(() => setEscrita(e));
  }, []);

  function abrirNota(d: Desenho) {
    const { tipo, cor, texto = "", p } = d.traco;
    abrirEscrita({ tipo: tipo!, cor, x: d.x + p[0] * d.s, y: d.y + p[1] * d.s, fonte: d.fonte, texto, de: d });
  }

  /** Terminou de escrever: guarda; vazio, tira da página. */
  function concluir() {
    const e = escritaRef.current;
    if (!e) return;
    escritaRef.current = null;
    setEscrita(null);
    const texto = e.texto.trim();
    if (!e.de) {
      if (texto) guardar([e.x, e.y], { id: novoId(), cor: e.cor, tipo: e.tipo, texto });
      return;
    }
    const { chave, traco } = e.de;
    if (texto === traco.texto && e.cor === traco.cor) return;
    const lista = tracos.get(chave) ?? [];
    trocar(chave, texto ? lista.map((t) => (t.id === traco.id ? { ...t, texto, cor: e.cor } : t)) : lista.filter((t) => t.id !== traco.id));
    empilhar(new Map([[chave, lista]]));
    medir();
  }
  const concluirRef = useRef(concluir);
  useLayoutEffect(() => {
    concluirRef.current = concluir;
  });
  useEffect(() => {
    // trocou de aplicativo no meio: guarda o que já estava escrito
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") concluirRef.current();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    return () => document.removeEventListener("visibilitychange", aoEsconder);
  }, []);
  // no layout effect a página ainda está montada, e dá para saber a que letra prender o texto
  useLayoutEffect(() => () => concluirRef.current(), []);

  const meio = (eixo: "x" | "y") => [...dedos.current.values()].reduce((s, d) => s + d[eixo], 0) / dedos.current.size;

  function aoDescer(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    cancelAnimationFrame(ritmo.current.raf);
    e.currentTarget.setPointerCapture(e.pointerId);
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (escritaRef.current) {
      concluir(); // tocar fora do texto só termina de escrever
      return;
    }
    if (dedos.current.size > 1) {
      // segundo dedo: era para rolar, não para riscar
      if (gesto.current) empilhar(gesto.current.passo);
      const nota = gesto.current?.nota;
      if (nota) soltarNota(nota);
      gesto.current = null;
      mostrarVivo();
      rolando.current = true;
      andado.current = { x: 0, y: 0 };
      ritmo.current = { v: 0, t: e.timeStamp, raf: 0 };
      return;
    }
    if (rolando.current) return;
    const base = areaRef.current!.getBoundingClientRect();
    const ini: [number, number] = [e.clientX - base.left, e.clientY - base.top];
    gesto.current = { p: [...ini], ini, x0: e.clientX, y0: e.clientY, andou: false, passo: new Map(), grifos: new Set() };
    if (ferramenta === "texto" || ferramenta === "obs") {
      const nota = notaEm(e.clientX, e.clientY, 8);
      const r = nota?.el.getBoundingClientRect();
      if (nota && r) gesto.current.nota = { ...nota, dx: e.clientX - r.left, dy: e.clientY - r.top };
    }
  }

  /** Volta o texto ao lugar que o React conhece; quem muda o lugar de verdade é o guardar. */
  const soltarNota = ({ d, el }: { d: Desenho; el: HTMLElement }) => {
    el.style.left = `${d.x + d.traco.p[0] * d.s}px`;
    el.style.top = `${d.y + d.traco.p[1] * d.s}px`;
  };

  function aoMover(e: PointerEvent<HTMLDivElement>) {
    const dedo = dedos.current.get(e.pointerId);
    if (!dedo) return;
    if (rolando.current) {
      const antes = { x: meio("x"), y: meio("y") };
      dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const dy = antes.y - meio("y");
      if (dedos.current.size > 1) {
        andado.current.x += meio("x") - antes.x;
        andado.current.y += dy;
      }
      window.scrollBy({ top: dy, behavior: "instant" });
      const dt = Math.max(1, e.timeStamp - ritmo.current.t);
      ritmo.current = { v: ritmo.current.v * 0.7 + (dy / dt) * 0.3, t: e.timeStamp, raf: 0 };
      return;
    }
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    if (!g.andou && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < (ferramenta === "texto" || ferramenta === "obs" ? 10 : 5)) return;
    g.andou = true;
    const base = areaRef.current!.getBoundingClientRect();
    if (g.nota) {
      g.nota.el.style.translate = "";
      g.nota.el.style.left = `${e.clientX - g.nota.dx - base.left}px`;
      g.nota.el.style.top = `${e.clientY - g.nota.dy - base.top}px`;
      return;
    }
    if (ferramenta === "marca") {
      g.trecho = porBaixo(() => completa!.trecho(g.x0, g.y0, e.clientX, e.clientY)) ?? g.trecho;
      mostrarVivo();
      return;
    }
    if (ferramenta !== "caneta" && !borracha) return;
    if (!borracha && forma !== "livre") {
      g.p = pontosDaForma(forma, ...g.ini, e.clientX - base.left, e.clientY - base.top);
      mostrarVivo();
      return;
    }
    const eventos = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of eventos.length ? eventos : [e.nativeEvent]) {
      const [x, y] = [ev.clientX - base.left, ev.clientY - base.top];
      const [ux, uy] = g.p.slice(-2);
      const longe = Math.hypot(x - ux, y - uy);
      if (longe < 2) continue;
      if (borracha) {
        // de um ponto ao outro, para não pular risco num movimento rápido
        const n = Math.ceil(longe / 8);
        for (let i = 1; i <= n; i++) apagarEm(ux + ((x - ux) * i) / n, uy + ((y - uy) * i) / n, e.pointerType === "mouse" ? 9 : 14);
      }
      g.p.push(x, y);
    }
    mostrarVivo();
  }

  function aoSubir(e: PointerEvent<HTMLDivElement>) {
    if (!dedos.current.delete(e.pointerId)) return;
    if (rolando.current) {
      if (dedos.current.size) return;
      rolando.current = false;
      const { x, y } = andado.current;
      if (completa && Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.5) {
        completa.virar(x < 0 ? 1 : -1);
        return;
      }
      // solta no embalo, como a rolagem normal
      if (e.timeStamp - ritmo.current.t > 60) return;
      let antes = performance.now();
      const andar = (agora: number) => {
        const r = ritmo.current;
        window.scrollBy({ top: r.v * (agora - antes), behavior: "instant" });
        r.v *= Math.pow(0.997, agora - antes);
        antes = agora;
        if (Math.abs(r.v) > 0.03) r.raf = requestAnimationFrame(andar);
      };
      ritmo.current.raf = requestAnimationFrame(andar);
      return;
    }
    const g = gesto.current;
    const cancelou = e.type === "pointercancel";
    if (g && borracha && !g.andou && !cancelou) apagarEm(g.p[0], g.p[1], e.pointerType === "mouse" ? 9 : 14);
    gesto.current = null;
    mostrarVivo();
    if (!g) return;
    if (g.nota?.d && g.andou) soltarNota(g.nota);
    if (borracha) {
      empilhar(g.passo);
      if (cancelou) return;
      // o grifo só sai se não havia risco nem texto para tirar: em geral a borracha era para eles
      const voltar = g.passo.size ? [] : [...g.grifos].flatMap((id) => completa?.apagarGrifo(id) ?? []);
      if (voltar.length) paraDesfazer(() => voltar.forEach((f) => f()));
      else if (!g.andou && !g.passo.size) tocar(e.clientX, e.clientY);
      return;
    }
    if (cancelou) return medir();
    const base = areaRef.current!.getBoundingClientRect();
    const [x, y] = [e.clientX - base.left, e.clientY - base.top];
    if (g.andou) {
      if (g.nota) guardar([x - g.nota.dx, y - g.nota.dy], g.nota.d.traco, g.nota.d.chave);
      else if (ferramenta === "caneta") {
        if (g.p.length >= 4) guardar(g.p, { id: novoId(), cor });
      } else if (g.trecho) paraDesfazer(completa!.grifar(g.trecho, corMarca));
      return;
    }
    const nota = g.nota ?? notaEm(e.clientX, e.clientY, 8);
    if (nota) return abrirNota(nota.d);
    if (ferramenta === "texto" || ferramenta === "obs") {
      const fonte = fonteDe(areaRef.current!.querySelector<HTMLElement>(mapa.cards)!) * LETRA_NOTA;
      // o texto começa na altura do dedo; o (!) fica com o meio nele
      const [mx, my] = ferramenta === "obs" ? [fonte * 0.8, fonte * 0.8] : [6, fonte * 0.8];
      abrirEscrita({ tipo: ferramenta, cor, x: x - mx, y: y - my, fonte, texto: "" });
      return;
    }
    tocar(e.clientX, e.clientY);
  }

  useEffect(() => {
    // ligou ou desligou no meio de um gesto: começa limpo
    dedos.current.clear();
    rolando.current = false;
    gesto.current = null;
    // o toque é só da caneta: sem isto, depois de um risco rápido o navegador engole o toque seguinte
    // (acha que era o embalo de uma rolagem), e o Desfazer não respondia
    const camada = camadaRef.current;
    const segurar = (e: TouchEvent) => e.preventDefault();
    camada?.addEventListener("touchstart", segurar, { passive: false });
    return () => camada?.removeEventListener("touchstart", segurar);
  }, [ligada]);

  const lugar =
    "fixed bottom-[calc(1rem+max(env(safe-area-inset-bottom),var(--abas-site,0px)))] z-40 sm:bottom-[calc(1.5rem+var(--abas-site,0px))] print:hidden";
  const botao = "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors";
  const bolinha = (c: { id: string; nome: string; valor: string }, ativa: boolean, escolher: () => void) => (
    <button key={c.id} type="button" onClick={escolher} aria-pressed={ativa} aria-label={c.nome} title={c.nome} className={botao}>
      <span
        className={`size-5 rounded-full transition-shadow ${ativa ? "ring-2 ring-txt ring-offset-2 ring-offset-navy-800" : ""}`}
        style={{ background: c.valor }}
      />
    </button>
  );
  const formas = (
    <div className="flex">
      {FORMAS.map(({ id, nome, dica, Icone }) => {
        const ativa = ferramenta === "caneta" && forma === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              setForma(id);
              setFerramenta("caneta");
            }}
            aria-pressed={ativa}
            aria-label={nome}
            title={`${nome}: ${dica}`}
            className={`${botao} ${ativa ? "bg-gold/20 text-gold" : "text-dim hover:text-txt"}`}
          >
            <Icone className="size-5" />
          </button>
        );
      })}
    </div>
  );
  const desfazerBotao = (
    <button
      type="button"
      onClick={desfazer}
      disabled={!passos}
      aria-label="Desfazer"
      title="Desfazer (Ctrl+Z)"
      className={`${botao} text-dim hover:text-txt disabled:cursor-default disabled:opacity-35`}
    >
      <Undo2 className="size-5" />
    </button>
  );
  const guardarBotao = (
    <button
      type="button"
      onClick={() => mudar(false)}
      aria-label="Guardar a caneta"
      title="Guardar a caneta (os riscos ficam)"
      className={`${botao} text-dim hover:text-txt`}
    >
      <X className="size-5" />
    </button>
  );
  // no celular as formas ficam na linha de cima; no computador, tudo numa linha só
  const barra = "flex flex-col items-center rounded-3xl border border-line bg-navy-800 p-1 shadow-2xl sm:flex-row";
  const ferramentas = (
    <>
      {formas}
      <div className="flex sm:ml-1 sm:border-l sm:border-line/60 sm:pl-1">
        {CORES.map((c) =>
          bolinha(c, !borracha && cor === c.id, () => {
            setCor(c.id);
            setFerramenta("caneta");
          })
        )}
        <button
          type="button"
          onClick={() => setFerramenta("borracha")}
          aria-pressed={borracha}
          aria-label="Borracha"
          title="Borracha: passe por cima do risco"
          className={`${botao} ${borracha ? "bg-navy-600 text-txt" : "text-dim hover:text-txt"}`}
        >
          <Eraser className="size-5" />
        </button>
        {desfazerBotao}
        <button
          type="button"
          onClick={limpar}
          disabled={!desenhos.length}
          aria-label="Apagar todos os riscos"
          title="Apagar todos os riscos (dá para desfazer)"
          className={`${botao} text-dim hover:text-red disabled:cursor-default disabled:opacity-35`}
        >
          <Trash2 className="size-5" />
        </button>
        {controle && guardarBotao}
      </div>
    </>
  );
  // no caderno: as ferramentas numa linha e as cores da escolhida na outra (no computador, uma linha só)
  const completas = completa && (
    <div
      role="toolbar"
      aria-label="Caneta"
      // o clique na barra não tira o foco do texto que está sendo escrito
      onMouseDown={(e) => e.preventDefault()}
      className="pointer-events-auto flex flex-col-reverse rounded-3xl border border-line bg-navy-800 p-1 shadow-2xl sm:flex-row sm:items-center"
    >
      <div className="flex">
        {FERRAMENTAS.map(({ id, nome, dica, Icone }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              concluir();
              setFerramenta(id);
            }}
            aria-pressed={ferramenta === id}
            aria-label={nome}
            title={`${nome}: ${dica[0].toLowerCase()}${dica.slice(1)}`}
            className={`${botao} ${ferramenta === id ? "bg-gold/20 text-gold" : "text-dim hover:text-txt"}`}
          >
            <Icone className="size-5" />
          </button>
        ))}
        {desfazerBotao}
        {guardarBotao}
      </div>
      <div className="flex min-h-10 items-center max-sm:justify-center sm:ml-1 sm:border-l sm:border-line/60 sm:pl-1">
        {ferramenta === "caneta" && <div className="mr-1 border-r border-line/60 pr-1">{formas}</div>}
        {ferramenta === "marca"
          ? completa.cores.map((c) => bolinha({ ...c, valor: c.fundo }, corMarca === c.id, () => setCorMarca(c.id)))
          : !borracha &&
            CORES.map((c) =>
              bolinha(c, cor === c.id, () => {
                setCor(c.id);
                if (escritaRef.current) setEscrita((escritaRef.current = { ...escritaRef.current, cor: c.id }));
              })
            )}
        {ferramenta !== "caneta" && (
          <span className="max-w-36 px-1.5 text-[11px] leading-tight text-dim sm:max-w-44">{FERRAMENTAS.find((f) => f.id === ferramenta)!.dica}</span>
        )}
      </div>
    </div>
  );
  const rodape = controle && (
    <div className={`pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 print:hidden ${controle.lugar}`} style={{ marginBottom: controle.acima }}>
      {completas ?? (
        <div role="toolbar" aria-label="Caneta" className={`pointer-events-auto ${barra}`}>
          {ferramentas}
        </div>
      )}
    </div>
  );

  return (
    <div ref={areaRef} className={`relative print:static ${className}`}>
      {children}

      <svg
        ref={svgRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-[4] size-px overflow-visible print:hidden"
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {desenhos.map(
          ({ traco: t, x, y, s }, i) =>
            !t.tipo && (
              <path
                key={`${t.id}-${i}`}
                data-risco
                d={caminho(t.p)}
                transform={`translate(${x} ${y}) scale(${s})`}
                stroke={CORES.find((c) => c.id === t.cor)?.valor ?? CORES[0].valor}
              />
            )
        )}
        <path ref={vivoRef} stroke={CORES.find((c) => c.id === cor)!.valor} />
        {completa && <path ref={marcaRef} stroke="none" fill={completa.cores.find((c) => c.id === corMarca)?.fundo} fillOpacity={0.38} />}
      </svg>

      {desenhos.map(
        (d) =>
          d.traco.tipo &&
          d.traco.id !== escrita?.de?.traco.id && (
            <Nota
              key={d.traco.id}
              traco={d.traco}
              x={d.x + d.traco.p[0] * d.s}
              y={d.y + d.traco.p[1] * d.s}
              fonte={d.fonte}
              parada={ligada}
              onAbrir={() => abrirNota(d)}
            />
          )
      )}
      {escrita?.tipo === "texto" && (
        <EditorTexto
          inicial={escrita.texto}
          cor={escrita.cor}
          x={escrita.x}
          y={escrita.y}
          fonte={escrita.fonte}
          onMudar={(texto) => {
            if (escritaRef.current) escritaRef.current.texto = texto;
            encaixar();
          }}
          onPronto={(texto) => {
            if (escritaRef.current) escritaRef.current.texto = texto;
            concluir();
          }}
        />
      )}
      {escrita?.tipo === "obs" && (
        <CaixaObservacao
          inicial={escrita.texto}
          onMudar={(texto) => {
            if (escritaRef.current) escritaRef.current.texto = texto;
          }}
          onPronto={(texto) => {
            if (escritaRef.current) escritaRef.current.texto = texto;
            concluir();
          }}
        />
      )}

      {ligada && (
        <div
          ref={camadaRef}
          data-camada-caneta
          className="absolute inset-0 z-[5] cursor-crosshair touch-none select-none"
          onPointerDown={aoDescer}
          onPointerMove={aoMover}
          onPointerUp={aoSubir}
          onPointerCancel={aoSubir}
          onContextMenu={(e) => e.preventDefault()}
        />
      )}

      {/* fora daqui: enquanto a página do caderno vira, o que é fixo dentro dela andaria junto */}
      {ligada && rodape && createPortal(rodape, document.body)}

      {ligada && !controle && (
        <div
          role="toolbar"
          aria-label="Caneta"
          className={`${lugar} right-[4.25rem] sm:right-[5.25rem] ${barra}`}
        >
          {ferramentas}
        </div>
      )}

      {!controle && (
        <button
          type="button"
          onClick={() => mudar(!ligada)}
          aria-pressed={ligada}
          aria-label={ligada ? "Guardar a caneta" : "Caneta"}
          title={ligada ? "Guardar a caneta (os riscos ficam)" : "Caneta: riscar por cima das questões"}
          className={`${lugar} right-3 flex size-12 cursor-pointer items-center justify-center rounded-full bg-gold text-navy-950 shadow-lg shadow-navy-950/50 transition-transform hover:scale-105 active:scale-95 sm:right-6`}
        >
          {ligada ? <X className="size-5" /> : <PenLine className="size-5" />}
        </button>
      )}
    </div>
  );
}
