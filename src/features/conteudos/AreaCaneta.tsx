import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Eraser, PenLine, Trash2, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import {
  ateRetangulo,
  caminho,
  centro,
  CORES,
  distancia,
  gravarTracos,
  impressaoDigital,
  lerTracos,
  type Cor,
  type Traco,
} from "./caneta";

/** Um risco já posto no lugar: x, y dentro da área e a escala da letra. */
interface Desenho {
  chave: string;
  traco: Traco;
  x: number;
  y: number;
  s: number;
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
}

/** Questões: cards com `id="q-<id da questão>"`. O texto associado vale para todas as questões dele. */
const QUESTOES: Mapa = {
  cards: 'li[id^="q-"]',
  chave: (card) => `q:${card.id.slice(2)}`,
  textos: (card) =>
    [...card.querySelectorAll<HTMLElement>("[data-grifo-chave], [data-caneta]")].map((el) => {
      const nome = el.dataset.caneta ?? el.dataset.grifoChave!.split(":").pop()!;
      return { el, chave: nome === "texto_associado" ? `t:${impressaoDigital(el.textContent ?? "")}` : `${QUESTOES.chave(card)}:${nome}` };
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

/**
 * Caneta para riscar por cima do texto. Envolve a área das questões e põe no canto o botão
 * que liga e desliga: ligada, o dedo ou o mouse desenha (dois dedos ou a roda rolam a página e um
 * toque simples continua apertando o botão que está embaixo); desligada, os riscos ficam à mostra.
 *
 * Cada risco se prende à letra mais perto do meio dele. Assim ele anda junto quando o texto abre,
 * a fonte muda ou a resposta aparece.
 *
 * Com `controle`, o botão de ligar é da página (na Lei seca, na barra de cima) e a barra das cores
 * fica no rodapé, `acima` pixels mais alta.
 */
export function AreaCaneta({
  children,
  className = "",
  mapa = QUESTOES,
  controle,
}: {
  children: ReactNode;
  className?: string;
  /** Precisa ser sempre o mesmo objeto (fora do componente ou num useMemo). */
  mapa?: Mapa;
  controle?: { ligada: boolean; mudar: (ligada: boolean) => void; lugar: string; acima: number };
}) {
  const [minha, setMinha] = useState(false);
  const ligada = controle?.ligada ?? minha;
  const mudar = controle?.mudar ?? setMinha;
  const [cor, setCor] = useState<Cor>("vermelho");
  const [borracha, setBorracha] = useState(false);
  const [desenhos, setDesenhos] = useState<Desenho[]>([]);
  const [passos, setPassos] = useState(0);

  const areaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const camadaRef = useRef<HTMLDivElement>(null);
  const vivoRef = useRef<SVGPathElement>(null);
  const [tracos] = useState(() => lerTracos());
  const desenhosRef = useRef<Desenho[]>([]);
  /** Para desfazer: em cada passo, como estava cada bloco mexido. */
  const pilha = useRef<Map<string, Traco[]>[]>([]);
  const semEspaco = useRef(false);

  // ---------- Onde cada risco fica ----------
  const medir = useCallback(() => {
    const area = areaRef.current;
    if (!area) return;
    const base = area.getBoundingClientRect();
    const out: Desenho[] = [];
    if (tracos.size) {
      for (const card of area.querySelectorAll<HTMLElement>(mapa.cards)) {
        for (const { el, chave } of [{ el: card, chave: mapa.chave(card) }, ...mapa.textos(card)]) {
          const lista = tracos.get(chave);
          if (!lista?.length) continue;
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
            });
          }
        }
      }
    }
    const antes = desenhosRef.current;
    const igual =
      antes.length === out.length &&
      out.every((d, i) => d.traco === antes[i].traco && d.x === antes[i].x && d.y === antes[i].y && d.s === antes[i].s);
    if (igual) return;
    desenhosRef.current = out;
    setDesenhos(out);
  }, [tracos, mapa]);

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
    conteudo.observe(area, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      tamanho.disconnect();
      conteudo.disconnect();
    };
  }, [medir]);

  // ---------- Mudar, guardar e desfazer ----------
  const trocar = useCallback(
    (chave: string, lista: Traco[]) => {
      tracos.set(chave, lista);
      try {
        gravarTracos(chave, lista);
      } catch {
        if (!semEspaco.current) toast.error("Sem espaço neste aparelho: os riscos novos somem ao fechar a página.");
        semEspaco.current = true;
      }
    },
    [tracos]
  );

  const empilhar = useCallback((passo: Map<string, Traco[]>) => {
    if (!passo.size) return;
    pilha.current = [...pilha.current.slice(-99), passo];
    setPassos(pilha.current.length);
  }, []);

  const desfazer = useCallback(() => {
    const passo = pilha.current.pop();
    setPassos(pilha.current.length);
    passo?.forEach((lista, chave) => trocar(chave, lista));
    medir();
  }, [trocar, medir]);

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
      if (document.body.style.overflow === "hidden") return; // tem uma janela aberta: o Esc é dela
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
  /** O gesto em andamento: pontos na área, onde começou na tela e, na borracha, o que ela já tirou. */
  const gesto = useRef<{ p: number[]; x0: number; y0: number; andou: boolean; passo: Map<string, Traco[]> } | null>(null);

  const mostrarVivo = () => vivoRef.current?.setAttribute("d", caminho(gesto.current && !borracha ? gesto.current.p : []));

  /** Prende o risco à letra mais perto do meio dele; longe de qualquer texto, ao canto do card. */
  function guardar(p: number[]) {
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
    if (!card) return;
    const bloco = perto(mapa.textos(card));
    let alvo = { el: card, chave: mapa.chave(card), em: -1, r: card.getBoundingClientRect() };
    if (bloco && bloco.d <= 40) {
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
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      cor,
      em: alvo.em,
      fonte: fonteDe(alvo.el),
      p: p.map((v, i) => Math.round((v - (i % 2 ? oy : ox)) * 10) / 10),
    };
    const antes = tracos.get(alvo.chave) ?? [];
    trocar(alvo.chave, [...antes, traco]);
    empilhar(new Map([[alvo.chave, antes]]));
    medir();
  }

  function apagarEm(x: number, y: number, folga: number) {
    const g = gesto.current!;
    const fora = desenhosRef.current.filter((d) => distancia(d.traco.p, (x - d.x) / d.s, (y - d.y) / d.s) * d.s <= folga);
    if (!fora.length) return;
    for (const { chave, traco } of fora) {
      const lista = tracos.get(chave) ?? [];
      if (!g.passo.has(chave)) g.passo.set(chave, lista);
      trocar(chave, lista.filter((t) => t.id !== traco.id));
    }
    medir();
  }

  /** Toque sem arrastar: aperta o botão que está debaixo da caneta (alternativa, Responder…). */
  function tocar(camada: HTMLElement, x: number, y: number) {
    camada.style.pointerEvents = "none";
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("button, a, summary, label");
    camada.style.pointerEvents = "";
    if (el && areaRef.current?.contains(el)) el.click();
  }

  const meioY = () => [...dedos.current.values()].reduce((s, d) => s + d.y, 0) / dedos.current.size;

  function aoDescer(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    cancelAnimationFrame(ritmo.current.raf);
    e.currentTarget.setPointerCapture(e.pointerId);
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.current.size > 1) {
      // segundo dedo: era para rolar, não para riscar
      if (gesto.current) empilhar(gesto.current.passo);
      gesto.current = null;
      mostrarVivo();
      rolando.current = true;
      ritmo.current = { v: 0, t: e.timeStamp, raf: 0 };
      return;
    }
    if (rolando.current) return;
    const base = areaRef.current!.getBoundingClientRect();
    gesto.current = { p: [e.clientX - base.left, e.clientY - base.top], x0: e.clientX, y0: e.clientY, andou: false, passo: new Map() };
  }

  function aoMover(e: PointerEvent<HTMLDivElement>) {
    const dedo = dedos.current.get(e.pointerId);
    if (!dedo) return;
    if (rolando.current) {
      const antes = meioY();
      dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const dy = antes - meioY();
      window.scrollBy({ top: dy, behavior: "instant" });
      const dt = Math.max(1, e.timeStamp - ritmo.current.t);
      ritmo.current = { v: ritmo.current.v * 0.7 + (dy / dt) * 0.3, t: e.timeStamp, raf: 0 };
      return;
    }
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    if (!g.andou && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 5) return;
    g.andou = true;
    const base = areaRef.current!.getBoundingClientRect();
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
    gesto.current = null;
    mostrarVivo();
    if (!g) return;
    if (borracha) empilhar(g.passo);
    if (e.type === "pointercancel") return;
    if (!g.andou) tocar(e.currentTarget, e.clientX, e.clientY);
    else if (!borracha) guardar(g.p);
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
  const ferramenta = "flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors";
  const ferramentas = (
    <>
      {CORES.map((c) => {
        const ativa = !borracha && cor === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCor(c.id);
              setBorracha(false);
            }}
            aria-pressed={ativa}
            aria-label={c.nome}
            title={c.nome}
            className={ferramenta}
          >
            <span
              className={`size-5 rounded-full transition-shadow ${ativa ? "ring-2 ring-txt ring-offset-2 ring-offset-navy-800" : ""}`}
              style={{ background: c.valor }}
            />
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => setBorracha(true)}
        aria-pressed={borracha}
        aria-label="Borracha"
        title="Borracha: passe por cima do risco"
        className={`${ferramenta} ${borracha ? "bg-navy-600 text-txt" : "text-dim hover:text-txt"}`}
      >
        <Eraser className="size-5" />
      </button>
      <button
        type="button"
        onClick={desfazer}
        disabled={!passos}
        aria-label="Desfazer"
        title="Desfazer (Ctrl+Z)"
        className={`${ferramenta} text-dim hover:text-txt disabled:cursor-default disabled:opacity-35`}
      >
        <Undo2 className="size-5" />
      </button>
      <button
        type="button"
        onClick={limpar}
        disabled={!desenhos.length}
        aria-label="Apagar todos os riscos"
        title="Apagar todos os riscos (dá para desfazer)"
        className={`${ferramenta} text-dim hover:text-red disabled:cursor-default disabled:opacity-35`}
      >
        <Trash2 className="size-5" />
      </button>
    </>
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
        {desenhos.map(({ traco: t, x, y, s }, i) => (
          <path
            key={`${t.id}-${i}`}
            data-risco
            d={caminho(t.p)}
            transform={`translate(${x} ${y}) scale(${s})`}
            stroke={CORES.find((c) => c.id === t.cor)?.valor ?? CORES[0].valor}
          />
        ))}
        <path ref={vivoRef} stroke={CORES.find((c) => c.id === cor)!.valor} />
      </svg>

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

      {ligada && controle && (
        <div className={`pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 ${controle.lugar}`} style={{ marginBottom: controle.acima }}>
          <div
            role="toolbar"
            aria-label="Caneta"
            className="pointer-events-auto flex h-12 items-center rounded-full border border-line bg-navy-800 px-1 shadow-2xl"
          >
            {ferramentas}
            <button
              type="button"
              onClick={() => mudar(false)}
              aria-label="Guardar a caneta"
              title="Guardar a caneta (os riscos ficam)"
              className={`${ferramenta} text-dim hover:text-txt`}
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      {ligada && !controle && (
        <div
          role="toolbar"
          aria-label="Caneta"
          className={`${lugar} right-[4.25rem] flex h-12 items-center rounded-full border border-line bg-navy-800 px-1 shadow-2xl sm:right-[5.25rem]`}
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
