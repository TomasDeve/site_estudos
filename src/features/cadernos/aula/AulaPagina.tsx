import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as MouseReact } from "react";
import { createPortal } from "react-dom";
import { Loader2, Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward, X } from "lucide-react";
import { aulaBuscada, idDaAula } from "@/api/cadernoAudio";
import { alternar, avancar, fecharAudio, instanteDoAudio, irParaSegundo, mudarVelocidade, prepararAudio, saltar, tocarBloco, useAudioLei, voltar } from "@/features/lei/audioLei";

/** O desenho de cada aula, buscado só quando ela abre. */
const DESENHOS = import.meta.glob<{ cenas: unknown[] }>("./paginas/*.js");
const SOME_MS = 3000;
/** As setas, como no YouTube: 10 segundos para trás ou para a frente; no celular, também com dois toques no lado da tela. */
const SALTO = 10;
const DOIS_TOQUES_MS = 300;
/** Mais um toque dentro deste tempo soma outros 10 segundos. */
const SOMA_MS = 700;
/** Pontos de largura do desenho: no celular, menos, para correr liso sem perder nitidez. */
const larguraMaxima = () => (noToque() ? 1600 : 1920);
/** Celular em pé: a aula aparece deitada, para as letras ficarem grandes. */
const EM_PE = "(orientation: portrait) and (max-width: 700px)";
const noToque = () => window.matchMedia("(pointer: coarse)").matches;
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** No celular a aula abre em tela cheia (tem de ser no próprio toque). Devolve se foi ela que pediu. */
// eslint-disable-next-line react-refresh/only-export-components
export function pedirTelaCheia(): boolean {
  if (!noToque() || document.fullscreenElement || !document.documentElement.requestFullscreen) return false;
  document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  return true;
}

/**
 * A aula animada de uma página do caderno, por cima dele: o site desenha cada quadro na hora, no segundo em que a
 * voz está. O som é o mesmo tocador do caderno falado (audioLei.ts).
 */
export function AulaPagina({
  cadernoId,
  pagina,
  trecho,
  telaCheia,
  titulo,
  caderno,
  aoFechar,
}: {
  cadernoId: string;
  pagina: number;
  /** por onde começar: onde ela parou da outra vez */
  trecho?: number;
  /** foi esta aula que pôs o navegador em tela cheia */
  telaCheia: boolean;
  titulo: string;
  caderno: string;
  aoFechar: () => void;
}) {
  const id = idDaAula(cadernoId, pagina);
  const { tocando, carregando, erro, tempo, duracao, velocidade, trecho: agora } = useAudioLei((e) => e);
  const palcoRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [desenhar, setDesenhar] = useState<((t: number, barra?: boolean) => void) | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [deitada, setDeitada] = useState(() => window.matchMedia(EM_PE).matches);
  const [cheia, setCheia] = useState(false);
  const minhaTelaCheia = useRef(telaCheia);

  const fechar = useCallback(() => {
    fecharAudio();
    const sair = minhaTelaCheia.current && document.fullscreenElement;
    minhaTelaCheia.current = false;
    if (sair) document.exitFullscreen().catch(() => {});
    aoFechar();
  }, [aoFechar]);
  const fecharRef = useRef(fechar);
  useEffect(() => {
    fecharRef.current = fechar;
  });

  // junta o desenho, os ícones, a letra e os tempos da voz; só então começa a falar
  const montada = useRef<unknown>(null);
  const comeco = useRef(trecho);
  const montar = useCallback(async () => {
    setFalhou(false);
    try {
      const [motor] = await Promise.all([import("./motor.js"), prepararAudio(id)]);
      const aula = aulaBuscada(id);
      const buscar = aula && DESENHOS[`./paginas/${aula.desenho}.js`];
      if (!buscar) throw new Error("aula sem desenho");
      const [{ cenas }] = await Promise.all([
        buscar(),
        motor.carregarIcones(),
        ...[600, 700, 800].map((peso) => document.fonts.load(`${peso} 26px ${motor.LETRA}`, "Ação")),
      ]);
      const c = telaRef.current?.getContext("2d", { alpha: false });
      if (!c) return; // fechou enquanto carregava
      motor.usarCanvas(c);
      const pronta = motor.montarPagina(aula, aula.tempos, cenas);
      const primeira = montada.current === null;
      montada.current = aula;
      setDesenhar(() => (t: number, barra?: boolean) => {
        const k = c.canvas.width / motor.L;
        c.setTransform(k, 0, 0, k, 0, 0);
        pronta.desenhar(t, barra);
      });
      if (primeira) void tocarBloco(id, comeco.current);
    } catch {
      if (telaRef.current) setFalhou(true);
    }
  }, [id]);
  // a duração muda se a aula foi regravada com a página aberta: os tempos da voz são outros
  useEffect(() => {
    if (montada.current === null || aulaBuscada(id) !== montada.current) void montar();
  }, [id, duracao, montar]);

  // os botões somem enquanto a aula corre; parada, ficam à vista
  const [aVista, setAVista] = useState(true);
  const [mexeu, setMexeu] = useState(0);
  const [arrastando, setArrastando] = useState(false);
  const botoes = aVista || !tocando;
  useEffect(() => {
    if (!aVista || !tocando || arrastando) return;
    const t = window.setTimeout(() => setAVista(false), SOME_MS);
    return () => window.clearTimeout(t);
  }, [aVista, tocando, arrastando, mexeu]);
  const ultimo = useRef(0);
  const mostrar = useCallback(() => {
    if (Date.now() - ultimo.current < 400) return;
    ultimo.current = Date.now();
    setAVista(true);
    setMexeu((n) => n + 1);
  }, []);

  // as setas de 10 segundos, com o aviso de quanto pulou do lado da tela
  const [salto, setSalto] = useState<{ lado: -1 | 1; s: number } | null>(null);
  const pular10 = useCallback((lado: -1 | 1) => {
    saltar(lado * SALTO);
    setSalto((antes) => ({ lado, s: (antes?.lado === lado ? antes.s : 0) + SALTO }));
  }, []);
  useEffect(() => {
    if (!salto) return;
    const t = window.setTimeout(() => setSalto(null), SOMA_MS);
    return () => window.clearTimeout(t);
  }, [salto]);
  const toque = useRef<{ lado: number; em: number; espera: number }>({ lado: 0, em: 0, espera: 0 });
  useEffect(() => () => window.clearTimeout(toque.current.espera), []);
  /** Dedo na tela: no meio, mostra ou esconde os botões; dois toques num dos lados, pula 10 segundos. */
  const tocou = (k: number, em: number) => {
    const lado = k < 1 / 3 ? -1 : k > 2 / 3 ? 1 : 0;
    const antes = toque.current;
    window.clearTimeout(antes.espera);
    const trocarBotoes = () => (aVista ? setAVista(false) : mostrar());
    const pulou = lado !== 0 && lado === antes.lado && em - antes.em <= (salto ? SOMA_MS : DOIS_TOQUES_MS);
    if (pulou) pular10(lado);
    else if (lado === 0) trocarBotoes();
    toque.current = { lado, em, espera: pulou || lado === 0 ? 0 : window.setTimeout(trocarBotoes, DOIS_TOQUES_MS) };
  };

  // desenha no ritmo da tela, sempre no segundo em que a voz está
  const barraRef = useRef(false);
  barraRef.current = !botoes;
  useEffect(() => {
    if (!desenhar) return;
    let raf = 0;
    let feito = "";
    const passo = () => {
      raf = requestAnimationFrame(passo);
      const t = instanteDoAudio();
      const marca = `${t} ${telaRef.current?.width} ${barraRef.current}`;
      if (marca === feito) return;
      feito = marca;
      desenhar(t, barraRef.current);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [desenhar]);

  // o maior 16:9 que cabe, com os pontos de verdade do aparelho
  useLayoutEffect(() => {
    const palco = palcoRef.current!;
    const medir = () => {
      const tela = telaRef.current;
      if (!tela) return;
      const w = Math.floor(Math.min(palco.clientWidth, (palco.clientHeight * 16) / 9));
      tela.style.width = `${w}px`;
      tela.style.height = `${Math.round((w * 9) / 16)}px`;
      const pontos = Math.min(larguraMaxima(), Math.round(w * (window.devicePixelRatio || 1)));
      if (tela.width === pontos) return;
      tela.width = pontos;
      tela.height = Math.round((pontos * 9) / 16);
    };
    medir();
    const olho = new ResizeObserver(medir);
    olho.observe(palco);
    return () => olho.disconnect();
  }, []);

  useEffect(() => {
    const virou = window.matchMedia(EM_PE);
    const aoVirar = () => setDeitada(virou.matches);
    const aoMudar = () => {
      setCheia(!!document.fullscreenElement);
      if (document.fullscreenElement) return;
      // no celular, o voltar sai da tela cheia: fecha a aula junto
      if (noToque() && !document.hidden) fecharRef.current();
      else minhaTelaCheia.current = false;
    };
    virou.addEventListener("change", aoVirar);
    document.addEventListener("fullscreenchange", aoMudar);
    return () => {
      virou.removeEventListener("change", aoVirar);
      document.removeEventListener("fullscreenchange", aoMudar);
    };
  }, []);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    palcoRef.current?.focus({ preventScroll: true });
    // no captura: as teclas são da aula, não do caderno atrás dela
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const f = { " ": alternar, ArrowLeft: () => pular10(-1), ArrowRight: () => pular10(1), Escape: () => fecharRef.current() }[e.key];
      if (!f) return;
      e.preventDefault();
      e.stopPropagation();
      mostrar();
      f();
    };
    window.addEventListener("keydown", tecla, true);
    return () => {
      window.removeEventListener("keydown", tecla, true);
      antes?.focus({ preventScroll: true });
    };
  }, [mostrar, pular10]);

  // a tela não apaga durante a aula
  useEffect(() => {
    if (!tocando || !("wakeLock" in navigator)) return;
    let vivo = true;
    let trava: WakeLockSentinel | null = null;
    const pedir = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(
        (t) => {
          if (vivo) trava = t;
          else void t.release();
        },
        () => {}
      );
    };
    pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release();
    };
  }, [tocando]);

  const nome = (agora !== null && aulaBuscada(id)?.trechos[agora]?.nome) || titulo;
  useEffect(() => {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: nome, artist: titulo, album: caderno });
  }, [nome, titulo, caderno]);

  /** Em que altura da largura da aula foi o toque (0 a 1), também com ela deitada. */
  const onde = (e: MouseReact<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, deitada ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width));
  };
  const irPeloToque = (e: MouseReact<HTMLElement>) => irParaSegundo(onde(e) * duracao);
  const alternarCheia = () => {
    minhaTelaCheia.current = !document.fullscreenElement;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  };

  const ruim = falhou || erro;
  const esperando = !ruim && (!desenhar || carregando);
  const trechos = aulaBuscada(id)?.trechos ?? [];
  const botao = "relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors hover:bg-white/15";
  return createPortal(
    <div className="aula-pagina fixed inset-0 z-50 touch-none select-none overflow-hidden bg-[#0a0f1b]" role="dialog" aria-modal="true" aria-label={`Aula: ${titulo}`}>
      <div
        ref={palcoRef}
        tabIndex={-1}
        className={`absolute flex items-center justify-center outline-none ${botoes ? "" : "cursor-none"}`}
        style={deitada ? { top: 0, left: "100%", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "0 0" } : { inset: 0 }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") mostrar();
        }}
        onClick={(e) => {
          // no computador o clique pausa; no celular o toque mostra ou esconde os botões e, em dobro nos lados, pula
          if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return ruim ? undefined : alternar();
          tocou(onde(e), e.timeStamp);
        }}
      >
        <canvas ref={telaRef} role="img" aria-label={nome} />
        {salto && (
          <div
            className={`pulou-aula pointer-events-none absolute inset-y-0 flex w-1/3 items-center justify-center bg-white/10 ${salto.lado < 0 ? "left-0 rounded-r-full" : "right-0 rounded-l-full"}`}
            role="status"
          >
            <span className="rounded-full bg-black/70 px-4 py-2 text-base font-bold tabular-nums text-white">
              {salto.lado < 0 ? "−" : "+"}
              {salto.s} s
            </span>
          </div>
        )}
        {esperando && <Loader2 className="absolute size-10 animate-spin text-white/80" aria-label="Carregando a aula" />}
        {ruim && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (falhou) void montar();
              else alternar();
            }}
            className="absolute cursor-pointer rounded-2xl bg-navy-800 px-5 py-3 text-sm font-bold text-txt shadow-pop"
          >
            A aula não carregou. Tentar de novo
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            fechar();
          }}
          className={`${botao.replace("relative", "absolute")} right-3 top-2 bg-black/45 transition-opacity ${botoes ? "" : "pointer-events-none opacity-0"}`}
          aria-label="Fechar a aula"
        >
          <X className="size-6" />
        </button>
        <div
          className={`controles-aula absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-5 pb-2 pt-8 transition-opacity ${botoes && !ruim ? "" : "pointer-events-none opacity-0"}`}
          onClick={(e) => {
            e.stopPropagation();
            mostrar();
          }}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Ponto da aula"
            aria-valuemin={0}
            aria-valuemax={Math.round(duracao)}
            aria-valuenow={Math.round(tempo)}
            aria-valuetext={`${relogio(tempo)}, ${nome}`}
            className="group relative flex h-8 cursor-pointer touch-none items-center"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setArrastando(true);
              irPeloToque(e);
            }}
            onPointerMove={(e) => arrastando && irPeloToque(e)}
            onPointerUp={() => setArrastando(false)}
            onPointerCancel={() => setArrastando(false)}
          >
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/30">
              <div className="h-full bg-gold" style={{ width: `${duracao ? Math.min(100, (tempo / duracao) * 100) : 0}%` }} />
              {trechos.slice(1).map((t) => (
                <span key={t.ini} className="absolute inset-y-0 w-0.5 bg-black/70" style={{ left: `${(t.ini / (duracao || 1)) * 100}%` }} />
              ))}
            </div>
            <span className="absolute size-4 -translate-x-1/2 rounded-full bg-gold shadow" style={{ left: `${duracao ? Math.min(100, (tempo / duracao) * 100) : 0}%` }} />
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={voltar} className={botao} aria-label="Voltar uma parte">
              <SkipBack className="size-6" />
            </button>
            <button type="button" onClick={() => pular10(-1)} className={botao} aria-label="Voltar 10 segundos">
              <RotateCcw className="size-8" strokeWidth={1.6} />
              <span className="absolute pt-px text-[0.66rem] font-extrabold">10</span>
            </button>
            <button type="button" onClick={alternar} className={botao} aria-label={tocando ? "Pausar" : "Continuar a aula"}>
              {tocando ? <Pause className="size-7 fill-current" /> : <Play className="size-7 translate-x-px fill-current" />}
            </button>
            <button type="button" onClick={() => pular10(1)} className={botao} aria-label="Adiantar 10 segundos">
              <RotateCw className="size-8" strokeWidth={1.6} />
              <span className="absolute pt-px text-[0.66rem] font-extrabold">10</span>
            </button>
            <button type="button" onClick={avancar} className={botao} aria-label="Avançar uma parte">
              <SkipForward className="size-6" />
            </button>
            <span className="ml-2 text-sm font-semibold tabular-nums text-white">
              {relogio(tempo)} <span className="text-white/60">/ {relogio(duracao)}</span>
            </span>
            <span className="flex-1" />
            <button type="button" onClick={mudarVelocidade} className={`${botao} w-14 text-base font-bold tabular-nums`} aria-label={`Velocidade ${String(velocidade).replace(".", ",")}`}>
              {String(velocidade).replace(".", ",")}×
            </button>
            {!noToque() && (
              <button type="button" onClick={alternarCheia} className={botao} aria-label={cheia ? "Sair da tela cheia" : "Tela cheia"}>
                {cheia ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
