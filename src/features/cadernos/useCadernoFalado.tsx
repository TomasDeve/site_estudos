import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { idDaAula, idDaPagina, PAGINA_RESUMO, paginaDaAula, paginaDoAudio, trechosDaPagina, useCadernoAudios } from "@/api/cadernoAudio";
import { alternar, audioAgora, definirRoteiro, fecharAudio, lerSo, prepararAudio, tocarBloco, useAudioLei } from "@/features/lei/audioLei";
import { ALTURA_TOCADOR, TocadorLei } from "@/features/lei/TocadorLei";
import { AulaPagina, pedirTelaCheia } from "./aula/AulaPagina";
import { emDestaque, exemploFalado, porOuvir, tituloDaPagina, trechoDoLugar } from "./cadernoFalado";
import { ExemploFalado } from "./ExemploFalado";
import { textoSemBotoes } from "./estrelasCaderno";

const DOIS_TOQUES_MS = 450;

/** Onde a explicação, a aula animada e o resumo geral de cada caderno pararam neste aparelho: a página e o trecho. */
type Parou = "audio" | "aula" | "resumo";
/** O resumo geral guarda o lugar à parte: vê-lo no meio de uma aula não perde o ponto dela. */
const qualAula = (pg: number): Parou => (pg === PAGINA_RESUMO ? "resumo" : "aula");
const chaveParou = (cadernoId: string, oque: Parou) => `caderno.${oque}.${cadernoId}`;
function lerParou(cadernoId: string, oque: Parou): { pg: number; k: number } | null {
  try {
    const v = JSON.parse(localStorage.getItem(chaveParou(cadernoId, oque)) ?? "null") as { pg: number; k: number } | null;
    return v && v.k > 0 ? v : null;
  } catch {
    return null;
  }
}
function guardarParou(cadernoId: string, oque: Parou, pg: number, k: number) {
  try {
    localStorage.setItem(chaveParou(cadernoId, oque), JSON.stringify({ pg, k }));
  } catch {
    /* sem localStorage */
  }
}

/**
 * Caderno falado: a voz explica a página, a parte explicada fica em destaque e a tela vai junto. Nos exemplos
 * resolvidos, a caixinha do exemplo abre sozinha e mostra o passo de agora. Página com aula animada ganha o botão
 * "Ver a aula", que abre por cima do caderno; o título do caderno, o do resumo geral da matéria.
 */
export function useCadernoFalado({
  cadernoId,
  nome,
  raizRef,
  pronto,
  paginaRef,
  paginas,
  irPara,
  linha,
  canetaRef,
  cheia,
  fonte,
}: {
  cadernoId: string;
  /** o nome do caderno, para a tela bloqueada */
  nome: string;
  raizRef: RefObject<HTMLDivElement | null>;
  pronto: boolean;
  /** a página que está na tela */
  paginaRef: RefObject<number>;
  /** página por página (senão, o caderno corrido) */
  paginas: boolean;
  irPara: (pg: number, comportamento?: ScrollBehavior) => void;
  /** onde termina o que fica preso no alto da tela */
  linha: () => number;
  /** com a caneta na mão a tela não anda sozinha */
  canetaRef: RefObject<boolean>;
  cheia: boolean;
  fonte: number;
}) {
  const { data: audios } = useCadernoAudios(cadernoId);
  const id = useAudioLei((e) => e.blocoId);
  const pg = paginaDoAudio(id, cadernoId);
  const k = useAudioLei((e) => (pg === null ? null : e.trecho));
  const ouvindo = pg !== null;
  const [seguindo, setSeguindo] = useState(true);
  const seguindoRef = useRef(seguindo);
  seguindoRef.current = seguindo;
  const [exemplo, setExemplo] = useState<{ cartao: string; nome: string; html: string; passos: number[] } | null>(null);
  const [dispensado, setDispensado] = useState<string | null>(null);
  const [aula, setAula] = useState<{ pg: number; trecho?: number; telaCheia: boolean } | null>(null);
  const kAula = useAudioLei((e) => (paginaDaAula(e.blocoId, cadernoId) === null ? null : e.trecho));

  // a fila: uma página depois da outra, só as que têm áudio
  useEffect(() => {
    lerSo(null);
    definirRoteiro({
      acabou: (x) => {
        const n = paginaDoAudio(x, cadernoId);
        const a = paginaDaAula(x, cadernoId);
        if (n !== null) guardarParou(cadernoId, "audio", n, 0);
        if (a !== null) guardarParou(cadernoId, qualAula(a), a, 0);
      },
      proximo: (x) => {
        const n = paginaDoAudio(x, cadernoId);
        const prox = n === null ? undefined : [...(audios?.keys() ?? [])].find((p) => p > n);
        return prox ? { id: idDaPagina(cadernoId, prox) } : null;
      },
    });
  }, [audios, cadernoId]);
  useEffect(() => fecharAudio, [cadernoId]);

  // os botões de ouvir, ao lado do nome de cada assunto
  useLayoutEffect(() => {
    if (!pronto || !raizRef.current || !audios) return;
    porOuvir(raizRef.current, audios, pg, {
      audio: lerParou(cadernoId, "audio")?.pg ?? null,
      aula: lerParou(cadernoId, "aula")?.pg ?? null,
      resumo: !!lerParou(cadernoId, "resumo"),
    });
  }, [pronto, raizRef, audios, pg, cadernoId, aula]);

  useEffect(() => {
    if (pg !== null && k !== null) guardarParou(cadernoId, "audio", pg, k);
  }, [cadernoId, pg, k]);
  useEffect(() => {
    if (aula && kAula !== null) guardarParou(cadernoId, qualAula(aula.pg), aula.pg, kAula);
  }, [cadernoId, aula, kAula]);
  const fecharAula = useCallback(() => setAula(null), []);

  const levarAte = useCallback(
    (el: HTMLElement, sempre: boolean) => {
      const r = el.getBoundingClientRect();
      const caixa = document.querySelector(".exemplo-falado > div") ?? document.querySelector(".tocador-lei > div");
      const rodape = caixa?.getBoundingClientRect().top ?? window.innerHeight;
      const alto = linha() + 8;
      if (!sempre && r.top >= alto && r.bottom <= rodape - 16) return;
      // cartão mais alto que o espaço: mostra o começo dele
      const sobra = Math.max(0, rodape - alto - r.height);
      window.scrollTo({ top: r.top + window.scrollY - alto - Math.min(sobra, (rodape - alto) * 0.2), behavior: document.hidden ? "instant" : "smooth" });
    },
    [linha]
  );

  /** Leva a tela ao que a voz explica, virando a página se for preciso. */
  const mostrar = useCallback(
    (sempre: boolean) => {
      const raiz = raizRef.current;
      const estado = audioAgora();
      const n = paginaDoAudio(estado.blocoId, cadernoId);
      if (!raiz || n === null || estado.trecho === null) return;
      const alvo = trechosDaPagina(estado.blocoId!)[estado.trecho]?.b[0];
      const el = alvo === undefined ? null : emDestaque(raiz, alvo);
      if ((paginas && paginaRef.current !== n) || (el && !el.getClientRects().length)) irPara(n, "instant");
      if (el) requestAnimationFrame(() => levarAte(el, sempre));
    },
    [raizRef, cadernoId, paginas, paginaRef, irPara, levarAte]
  );

  // o trecho de agora: acende no caderno e, se for um exemplo resolvido, abre a caixinha no passo certo
  useLayoutEffect(() => {
    const raiz = raizRef.current;
    if (!raiz || pg === null || k === null) {
      setExemplo(null);
      return;
    }
    const bs = trechosDaPagina(idDaPagina(cadernoId, pg))[k]?.b ?? [];
    const els = [...new Set(bs.map((b) => emDestaque(raiz, b)).filter((e) => e !== null))];
    els.forEach((e) => e.classList.add("falando"));
    const ex = exemploFalado(raiz, bs);
    const cartao = ex?.cartao.querySelector<HTMLElement>(".rf-n")?.dataset.b ?? null;
    setExemplo((antes) => {
      if (!ex || !cartao) return null;
      if (antes?.cartao === cartao) return { ...antes, passos: ex.passos };
      const copia = ex.cartao.querySelector(".rf-ex")!.cloneNode(true) as HTMLElement;
      copia.querySelectorAll<HTMLElement>("[data-b]").forEach((e) => {
        e.dataset.eb = e.dataset.b;
        e.removeAttribute("data-b"); // o grifo vale só no caderno
      });
      return { cartao, nome: textoSemBotoes(ex.cartao.querySelector(".rf-n")), html: copia.outerHTML, passos: ex.passos };
    });
    if (!cartao) setDispensado(null);
    return () => els.forEach((e) => e.classList.remove("falando"));
  }, [raizRef, cadernoId, pg, k]);

  useEffect(() => {
    if (pg === null || k === null || canetaRef.current) return;
    if (seguindoRef.current) return mostrar(false);
    // rolou para outro lugar, mas a voz já chegou no que está na tela: volta a acompanhar
    const r = raizRef.current?.querySelector(".falando")?.getBoundingClientRect();
    if (r && r.height > 0 && r.top >= linha() && r.bottom <= window.innerHeight - ALTURA_TOCADOR) setSeguindo(true);
  }, [pg, k, exemplo?.cartao, mostrar, raizRef, linha, canetaRef]);

  // rolar, virar a página ou usar o teclado solta a tela da voz
  useEffect(() => {
    if (!ouvindo) return;
    const soltar = (e: Event) => {
      if ((e.target as HTMLElement).closest?.(".tocador-lei, .exemplo-falado, [role=dialog]")) return;
      if (e.type === "touchmove" && canetaRef.current && (e as TouchEvent).touches.length < 2) return;
      if (e.type === "keydown" && !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "PageDown", "PageUp", "Home", "End", " "].includes((e as KeyboardEvent).key)) return;
      if (e.type === "mousedown" && (e as MouseEvent).clientX < document.documentElement.clientWidth) return;
      setSeguindo(false);
    };
    const eventos = ["wheel", "touchmove", "keydown", "mousedown"] as const;
    eventos.forEach((e) => window.addEventListener(e, soltar, { passive: true }));
    return () => eventos.forEach((e) => window.removeEventListener(e, soltar));
  }, [ouvindo, canetaRef]);

  // voltou para a tela depois de ouvir com ela apagada: mostra onde a voz está
  useEffect(() => {
    if (!ouvindo) return;
    const aoVoltar = () => {
      if (document.visibilityState === "visible" && seguindoRef.current && !canetaRef.current) mostrar(false);
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, [ouvindo, mostrar, canetaRef]);

  const tocar = useCallback(
    (n: number, trecho?: number) => {
      setSeguindo(true);
      setDispensado(null);
      void tocarBloco(idDaPagina(cadernoId, n), trecho);
    },
    [cadernoId]
  );

  // busca a página da tela antes da hora, para o "Ouvir" sair no toque
  const preparar = useCallback(
    (n: number) => {
      const tem = audios?.get(n);
      if (tem?.audio) prepararAudio(idDaPagina(cadernoId, n)).catch(() => {});
      if (tem?.aula) prepararAudio(idDaAula(cadernoId, n)).catch(() => {});
      if (n === 1 && audios?.has(PAGINA_RESUMO)) prepararAudio(idDaAula(cadernoId, PAGINA_RESUMO)).catch(() => {});
    },
    [audios, cadernoId]
  );

  // abriu outra janela por cima ((!) de um cartão, questões da ★): a voz espera e volta quando fechar
  const calou = useRef(false);
  const calar = useCallback(() => {
    calou.current = paginaDoAudio(audioAgora().blocoId, cadernoId) !== null && audioAgora().tocando;
    if (calou.current) alternar();
  }, [cadernoId]);
  const voltarAFalar = useCallback(() => {
    if (calou.current && paginaDoAudio(audioAgora().blocoId, cadernoId) !== null && !audioAgora().tocando) alternar();
    calou.current = false;
  }, [cadernoId]);

  /** Toque no caderno: o botão de ouvir, ou dois toques num lugar com o áudio aberto. true = já tratou. */
  const ultimo = useRef<{ el: Element | null; em: number }>({ el: null, em: 0 });
  const aoClicar = useCallback(
    (e: MouseEvent): boolean => {
      const alvo = e.target as HTMLElement;
      const botao = alvo.closest<HTMLElement>(".ouvir");
      const aberta = paginaDoAudio(audioAgora().blocoId, cadernoId);
      if (botao) {
        const n = Number(botao.dataset.pg);
        if (botao.matches(".ver-aula")) {
          const parou = lerParou(cadernoId, qualAula(n));
          fecharAudio();
          setAula({ pg: n, trecho: parou?.pg === n ? parou.k : undefined, telaCheia: pedirTelaCheia() });
        } else if (aberta === n) fecharAudio();
        else {
          const parou = lerParou(cadernoId, "audio");
          tocar(n, parou?.pg === n ? parou.k : undefined);
        }
        return true;
      }
      if (aberta === null) return false;
      const lugar = alvo.closest(".rf, tr, h3, .rev-t");
      const segundo = !!lugar && ultimo.current.el === lugar && e.timeStamp - ultimo.current.em <= DOIS_TOQUES_MS;
      ultimo.current = segundo ? { el: null, em: 0 } : { el: lugar, em: e.timeStamp };
      if (!segundo) return false;
      const t = trechoDoLugar(trechosDaPagina(idDaPagina(cadernoId, aberta)), alvo);
      if (t === null) return false;
      window.getSelection()?.removeAllRanges(); // no computador, dois cliques selecionam a palavra
      tocar(aberta, t);
      return true;
    },
    [cadernoId, tocar]
  );

  const rotulos = useMemo(
    () => new Map((pg === null || k === null ? [] : trechosDaPagina(idDaPagina(cadernoId, pg))).map((t, i) => [i, t.nome])),
    [cadernoId, pg, k]
  );

  const tocador = aula ? (
    <AulaPagina
      cadernoId={cadernoId}
      pagina={aula.pg}
      trecho={aula.trecho}
      telaCheia={aula.telaCheia}
      titulo={tituloDaPagina(raizRef.current, aula.pg)}
      caderno={nome}
      aoFechar={fecharAula}
    />
  ) : ouvindo && (
    <>
      {/* espaço para o fim da página subir acima do tocador e da caixinha do exemplo */}
      <div style={{ height: `calc(46dvh + ${ALTURA_TOCADOR}px)` }} aria-hidden />
      {exemplo && exemplo.cartao !== dispensado && (
        <ExemploFalado
          nome={exemplo.nome}
          html={exemplo.html}
          passos={exemplo.passos}
          fonte={fonte}
          cheia={cheia}
          aoFechar={() => setDispensado(exemplo.cartao)}
        />
      )}
      <TocadorLei
        titulo={tituloDaPagina(raizRef.current, pg)}
        lei={nome}
        rotulos={rotulos}
        seguindo={seguindo}
        aoLocalizar={() => {
          setSeguindo(true);
          setDispensado(null);
          mostrar(true);
        }}
        cheia={cheia}
        unidade="página"
      />
    </>
  );

  return { tocador, acima: ouvindo ? ALTURA_TOCADOR : 0, preparar, calar, voltarAFalar, aoClicar };
}
