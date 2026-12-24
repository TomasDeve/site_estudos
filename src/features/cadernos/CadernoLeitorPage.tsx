import "./leitor.css";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, BookOpen, Maximize, Minimize, Minus, PencilLine, Plus, ScrollText, Trash2, X } from "lucide-react";
import { useCadernos } from "@/api/cadernos";
import {
  salvarCadernoLeitura,
  useCadernoConteudo,
  useCadernoGrifos,
  useCadernoLeitura,
  useCadernoRespostas,
  useGrifoMutations,
  useRespostaMutations,
} from "@/api/cadernoLeitor";
import { FullScreenSpinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import type { CadernoResposta } from "@/types/db";
import { ancoraDe, apagarGrifo, desenharGrifo, grifosDesenhados, type Ancora } from "./ancoras";
import { acertou, pintarQuestao, prepararQuestoes, respostaDaQuestao, resumoRespostas } from "./questoesCaderno";
import { arrumarViradas, mapearPaginas, type Trecho } from "./viradas";

/**
 * Caderno no site: o caderno impresso (mesmo conteúdo e mesmas páginas do PDF) para ler, grifar,
 * anotar e responder as questões (as dos exemplos resolvidos também). Fundo escuro; a resposta fica
 * coberta até ele escolher uma letra e tocar em "Responder".
 */

const CORES = [
  { id: "amarelo", nome: "Amarelo", fundo: "rgb(240 200 80)" },
  { id: "verde", nome: "Verde", fundo: "rgb(63 191 127)" },
  { id: "rosa", nome: "Rosa", fundo: "rgb(236 72 153)" },
  { id: "azul", nome: "Azul", fundo: "rgb(79 157 222)" },
] as const;

const FONTE_MIN = 13;
const FONTE_MAX = 23;
const FONTE_PADRAO = 16;

// "paginas": uma página do caderno por vez, arrastando para o lado para virar; "rolagem": tudo corrido
type Modo = "paginas" | "rolagem";
const CHAVE_MODO = "caderno.modo";

/** O escolhido neste aparelho; sem escolha, páginas no celular (toque) e rolagem no computador. */
function lerModo(): Modo {
  try {
    const v = localStorage.getItem(CHAVE_MODO);
    if (v === "paginas" || v === "rolagem") return v;
  } catch {
    /* sem localStorage */
  }
  return window.matchMedia("(pointer: coarse)").matches ? "paginas" : "rolagem";
}

type Barra = { tipo: "nova"; ini: Ancora; fim: Ancora; texto: string } | { tipo: "grifo"; id: string };

function lerNumero(chave: string, padrao: number): number {
  try {
    const v = Number(localStorage.getItem(chave));
    return Number.isFinite(v) && v > 0 ? v : padrao;
  } catch {
    return padrao;
  }
}
function gravar(chave: string, v: number) {
  try {
    localStorage.setItem(chave, String(v));
  } catch {
    /* sem localStorage */
  }
}

// O HTML do caderno entra uma vez só; grifos e respostas mexem direto no DOM. O memo garante
// que mudar a fonte não recria o conteúdo (o React compara o __html e não toca no DOM).
const Conteudo = memo(function Conteudo({
  html,
  fonte,
  raizRef,
}: {
  html: string;
  fonte: number;
  raizRef: RefObject<HTMLDivElement | null>;
}) {
  // o objeto precisa ser o mesmo: com um novo, o React remonta o HTML ao mudar a letra e apaga grifos e respostas
  const conteudo = useMemo(() => ({ __html: html }), [html]);
  return <div ref={raizRef} className="cad" style={{ fontSize: fonte }} dangerouslySetInnerHTML={conteudo} />;
});

export function CadernoLeitorPage() {
  const { cadernoId, concursoId } = useParams();
  const [params] = useSearchParams();
  const { data: cadernos } = useCadernos();
  const caderno = cadernos?.find((c) => c.id === cadernoId);
  const { data: conteudo, isLoading } = useCadernoConteudo(cadernoId);
  const { data: leitura, isFetched: leituraPronta } = useCadernoLeitura(cadernoId);
  const { data: grifos } = useCadernoGrifos(cadernoId);
  const { data: respostas } = useCadernoRespostas(cadernoId);
  const gm = useGrifoMutations(cadernoId ?? "");
  const rm = useRespostaMutations(cadernoId ?? "");

  const raizRef = useRef<HTMLDivElement | null>(null);
  const barraTopoRef = useRef<HTMLDivElement | null>(null);
  // altura do cabeçalho do site no celular (no computador ele some) e da barra do caderno:
  // a barra gruda logo abaixo do cabeçalho, e "ir para a página" para logo abaixo das duas
  const [topo, setTopo] = useState({ cab: 0, barra: 56 });
  const topoRef = useRef(topo);
  topoRef.current = topo;
  const [pronto, setPronto] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [totalQuestoes, setTotalQuestoes] = useState(0);
  const [fonte, setFonte] = useState(() => lerNumero("caderno.fonte", FONTE_PADRAO));
  const [barra, setBarra] = useState<Barra | null>(null);
  const [nota, setNota] = useState<{ id: string; texto: string } | null>(null);
  const [irAberto, setIrAberto] = useState(false);
  const [irValor, setIrValor] = useState("");
  const [modo, setModo] = useState<Modo>(lerModo);
  const modoRef = useRef(modo);
  modoRef.current = modo;
  const areaRef = useRef<HTMLDivElement | null>(null);
  const folhaRef = useRef<HTMLDivElement | null>(null);
  const janelaRef = useRef<HTMLDivElement | null>(null);
  const paginaRef = useRef(1);
  paginaRef.current = pagina;
  const virandoRef = useRef(false);
  const trechosRef = useRef<Trecho[]>([]);
  // imagem de uma tela (Excel, Word…) aberta grande
  const [zoom, setZoom] = useState<{ src: string; alt: string; largura: number } | null>(null);
  useEffect(() => {
    if (!zoom) return;
    // no captura: a seta não vira a página por trás e o Esc fecha só a imagem
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(null);
      if (e.key.startsWith("Arrow")) e.stopPropagation();
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [zoom]);

  // tela cheia: some o topo, o menu e as abas do site e, onde o navegador deixa, a barra dele também
  const [cheia, setCheia] = useState(false);
  const lugarRef = useRef<{ el: HTMLElement; fracao: number; px: number } | null>(null);

  const respostasRef = useRef(new Map<string, CadernoResposta>());
  respostasRef.current = new Map((respostas ?? []).map((r) => [r.questao, r]));

  useLayoutEffect(() => {
    const cab = document.querySelector<HTMLElement>("header.sticky");
    const barraEl = barraTopoRef.current;
    const medir = () =>
      setTopo({
        cab: cab && cab.offsetParent !== null ? cab.getBoundingClientRect().height : 0,
        barra: barraEl?.getBoundingClientRect().height ?? 56,
      });
    medir();
    const ro = new ResizeObserver(medir);
    if (cab) ro.observe(cab);
    if (barraEl) ro.observe(barraEl);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [conteudo?.html]);

  // conteúdo montado → liga tudo
  useLayoutEffect(() => {
    if (conteudo?.html && raizRef.current) {
      prepararQuestoes(raizRef.current);
      arrumarViradas(raizRef.current);
      trechosRef.current = mapearPaginas(raizRef.current);
      setTotalQuestoes(raizRef.current.querySelectorAll(".q[data-q]").length);
      setPronto(true);
    }
  }, [conteudo?.html]);

  // modo páginas: só os blocos da página ficam montados (com o caderno inteiro atrás, virar trava no
  // celular) e a janela corta na marca, para o caso de a página virar no meio de um quadro
  const recortar = useCallback((n: number) => {
    const raiz = raizRef.current;
    const janela = janelaRef.current;
    if (!raiz || !janela) return;
    for (const t of trechosRef.current) t.el.classList.toggle("fora", n < t.de || n > t.ate);
    const base = raiz.getBoundingClientRect().top;
    const altura = (pg: number) => {
      const m = raiz.querySelector<HTMLElement>(`.pgm[data-pg="${pg}"]`);
      return m?.getClientRects().length ? m.getBoundingClientRect().top - base : null;
    };
    const ini = n > 1 ? altura(n) ?? 0 : 0;
    const fim = altura(n + 1) ?? raiz.offsetHeight;
    raiz.style.marginTop = `${-ini}px`;
    janela.style.height = `${fim - ini}px`;
  }, []);

  const irAoAlto = useCallback(() => {
    const folha = folhaRef.current;
    if (!folha) return;
    const alto = folha.getBoundingClientRect().top + window.scrollY - topoRef.current.cab - topoRef.current.barra - 8;
    window.scrollTo({ top: Math.max(0, alto), behavior: "instant" });
  }, []);

  const mostrarPagina = useCallback(
    (n: number) => {
      paginaRef.current = n;
      setPagina(n);
      setBarra(null);
      recortar(n);
      irAoAlto();
    },
    [recortar, irAoAlto]
  );

  /** Vira a página: +1 = próxima, -1 = anterior. `de` = quanto o dedo já arrastou (px). */
  const virar = useCallback(
    async (dir: 1 | -1, de = 0) => {
      const janela = janelaRef.current;
      const raiz = raizRef.current;
      if (!janela || !raiz || virandoRef.current) return;
      const n = paginaRef.current + dir;
      const largura = janela.offsetWidth;
      const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const andar = (a: number, b: number, ms: number) => {
        janela.style.transform = b ? `translateX(${b}px)` : "";
        if (parado) return Promise.resolve();
        const anim = janela.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], {
          duration: ms,
          easing: "cubic-bezier(0.25, 0.7, 0.3, 1)",
        });
        // com a aba escondida a animação pode não terminar: não deixa a virada presa
        return Promise.race([anim.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + 250))]);
      };
      if (!raiz.querySelector(`.pgm[data-pg="${n}"]`)) {
        void andar(de, 0, 180); // primeira ou última página: volta para o lugar
        return;
      }
      virandoRef.current = true;
      await andar(de, -dir * largura, 150);
      virandoRef.current = false;
      if (modoRef.current !== "paginas" || !janela.isConnected) {
        janela.style.transform = "";
        return;
      }
      mostrarPagina(n);
      void andar(dir * largura, 0, 210);
    },
    [mostrarPagina]
  );

  const irPara = useCallback((n: number, comportamento: ScrollBehavior = "smooth") => {
    if (modoRef.current === "paginas") {
      mostrarPagina(n);
      return;
    }
    const el = raizRef.current?.querySelector<HTMLElement>(`#pg-${n}`);
    if (el) el.scrollIntoView({ behavior: comportamento, block: "start" });
  }, [mostrarPagina]);

  // trecho que está no alto da tela, para a leitura não sair do lugar quando a tela muda de tamanho
  const guardarLugar = useCallback(() => {
    const linha = topoRef.current.cab + topoRef.current.barra;
    lugarRef.current = null;
    for (const el of raizRef.current?.querySelectorAll<HTMLElement>("[data-b]") ?? []) {
      const r = el.getBoundingClientRect();
      if (r.height === 0 || r.bottom <= linha) continue;
      lugarRef.current =
        r.top < linha ? { el, fracao: (linha - r.top) / r.height, px: 0 } : { el, fracao: 0, px: r.top - linha };
      return;
    }
  }, []);

  const voltarAoLugar = useCallback(() => {
    const l = lugarRef.current;
    if (!l?.el.isConnected) return false;
    if (!l.el.getClientRects().length) {
      irAoAlto(); // era o fim da página anterior, que o modo páginas esconde
      return true;
    }
    const r = l.el.getBoundingClientRect();
    const d = r.top + l.fracao * r.height - l.px - (topoRef.current.cab + topoRef.current.barra);
    if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: "instant" });
    return true;
  }, [irAoAlto]);

  function trocarModo() {
    const novo: Modo = modo === "paginas" ? "rolagem" : "paginas";
    guardarLugar();
    setModo(novo);
    try {
      localStorage.setItem(CHAVE_MODO, novo);
    } catch {
      /* sem localStorage */
    }
  }

  // troca de modo: recorta (ou solta) o caderno e continua no mesmo trecho
  useLayoutEffect(() => {
    const raiz = raizRef.current;
    const janela = janelaRef.current;
    if (!pronto || !raiz || !janela) return;
    if (modo === "paginas") recortar(paginaRef.current);
    else {
      for (const t of trechosRef.current) t.el.classList.remove("fora");
      raiz.style.marginTop = "";
      janela.style.height = "";
    }
    voltarAoLugar();
    const quadro = requestAnimationFrame(() => {
      voltarAoLugar(); // o navegador ainda pode ajustar a rolagem no primeiro quadro
      lugarRef.current = null;
    });
    if (modo !== "paginas") return () => cancelAnimationFrame(quadro);
    // a página muda de altura ao abrir uma resposta, mudar a letra ou virar o aparelho
    const ro = new ResizeObserver(() => recortar(paginaRef.current));
    ro.observe(raiz);
    return () => {
      cancelAnimationFrame(quadro);
      ro.disconnect();
    };
  }, [modo, pronto, recortar, voltarAoLugar]);

  // modo páginas: arrastar para o lado (celular) ou usar as setas do teclado (computador)
  useEffect(() => {
    const area = areaRef.current;
    const janela = janelaRef.current;
    if (!pronto || modo !== "paginas" || !area || !janela) return;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let dx = 0;
    let fase: "nada" | "esperando" | "virando" = "nada";
    const selecionando = () => !(window.getSelection()?.isCollapsed ?? true);
    const desistir = () => {
      if (fase === "virando") {
        janela.style.transform = "";
        janela.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 160, easing: "ease-out" });
      }
      fase = "nada";
    };
    const comecar = (e: TouchEvent) => {
      if (e.touches.length !== 1 || virandoRef.current || selecionando()) return desistir();
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = e.timeStamp;
      dx = 0;
      fase = "esperando";
    };
    const mover = (e: TouchEvent) => {
      if (fase === "nada") return;
      if (selecionando()) return desistir(); // segurou para grifar
      const x = e.touches[0].clientX - x0;
      const y = e.touches[0].clientY - y0;
      if (fase === "esperando") {
        if (Math.hypot(x, y) < 10) return;
        if (Math.abs(x) < Math.abs(y) * 1.2) {
          fase = "nada"; // está rolando a página
          return;
        }
        fase = "virando";
        janela.getAnimations().forEach((a) => a.cancel());
      }
      const vizinha = raizRef.current?.querySelector(`.pgm[data-pg="${paginaRef.current + (x < 0 ? 1 : -1)}"]`);
      dx = vizinha ? x : x * 0.25;
      janela.style.transform = `translateX(${dx}px)`;
    };
    const soltar = (e: TouchEvent) => {
      if (fase !== "virando") {
        fase = "nada";
        return;
      }
      const rapido = Math.abs(dx) > 30 && Math.abs(dx) / Math.max(1, e.timeStamp - t0) > 0.25;
      if (!rapido && Math.abs(dx) < janela.offsetWidth * 0.18) return desistir();
      fase = "nada";
      void virar(dx < 0 ? 1 : -1, dx);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select, [role=dialog]")) return;
      void virar(e.key === "ArrowRight" ? 1 : -1);
    };
    area.addEventListener("touchstart", comecar, { passive: true });
    area.addEventListener("touchmove", mover, { passive: true });
    area.addEventListener("touchend", soltar);
    area.addEventListener("touchcancel", desistir);
    window.addEventListener("keydown", tecla);
    return () => {
      area.removeEventListener("touchstart", comecar);
      area.removeEventListener("touchmove", mover);
      area.removeEventListener("touchend", soltar);
      area.removeEventListener("touchcancel", desistir);
      window.removeEventListener("keydown", tecla);
      janela.style.transform = "";
    };
  }, [pronto, modo, virar]);

  const alternarCheia = () => {
    guardarLugar();
    setCheia(!cheia);
    // no iPhone o navegador não oferece tela cheia: some só o que é do site
    if (!cheia) document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  // saiu pelo botão voltar do celular ou pelo Esc
  useEffect(() => {
    const aoMudar = () => {
      if (document.fullscreenElement || !document.documentElement.classList.contains("leitura-cheia")) return;
      guardarLugar();
      setCheia(false);
    };
    document.addEventListener("fullscreenchange", aoMudar);
    return () => {
      document.removeEventListener("fullscreenchange", aoMudar);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [guardarLugar]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("leitura-cheia", cheia);
    window.dispatchEvent(new Event("resize")); // mede de novo o topo já sem (ou com) o cabeçalho
    // o navegador ainda leva um instante para esconder a barra dele: segura o trecho no lugar até lá
    const fim = performance.now() + 700;
    let raf = 0;
    const segurar = () => {
      if (!voltarAoLugar()) return;
      if (performance.now() < fim) raf = requestAnimationFrame(segurar);
      else lugarRef.current = null;
    };
    const soltar = () => {
      lugarRef.current = null;
    };
    raf = requestAnimationFrame(segurar);
    window.addEventListener("touchmove", soltar, { passive: true });
    window.addEventListener("wheel", soltar, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("touchmove", soltar);
      window.removeEventListener("wheel", soltar);
      document.documentElement.classList.remove("leitura-cheia");
    };
  }, [cheia, voltarAoLugar]);

  // o navegador não restaura a rolagem antiga por cima da página salva do caderno
  useEffect(() => {
    const antes = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = antes;
    };
  }, []);

  // onde a leitura parou: neste aparelho na hora; no banco logo depois, para valer nos outros
  const parouRef = useRef({ pagina: 0, em: 0 });
  const envioRef = useRef<{ timer: number; enviar: () => void } | null>(null);
  const guardarPagina = useCallback((id: string, n: number, em = Date.now()) => {
    parouRef.current = { pagina: n, em };
    gravar(`caderno.pg.${id}`, n);
    gravar(`caderno.pg.${id}.em`, em);
    if (envioRef.current) clearTimeout(envioRef.current.timer);
    const enviar = () => {
      envioRef.current = null;
      void salvarCadernoLeitura(id, n, em);
    };
    envioRef.current = { timer: window.setTimeout(enviar, 700), enviar };
  }, []);

  // saiu do caderno, trocou de aplicativo ou apagou a tela antes de enviar: envia já
  useEffect(() => {
    const enviarJa = () => {
      if (!envioRef.current) return;
      clearTimeout(envioRef.current.timer);
      envioRef.current.enviar();
    };
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") enviarJa();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    return () => {
      document.removeEventListener("visibilitychange", aoEsconder);
      enviarJa();
    };
  }, []);

  // ao abrir: ?pg=N, senão a página em que parou (a mais recente entre este aparelho e o banco),
  // senão a página seguinte à do plano. Só depois do salto a página atual passa a ser gravada (gravandoRef).
  const abriuRef = useRef(false);
  const gravandoRef = useRef(false);
  // internet ruim: não segura a leitura esperando o banco, abre na página deste aparelho
  const [cansou, setCansou] = useState(false);
  useEffect(() => {
    if (!pronto) return;
    const t = setTimeout(() => setCansou(true), 1200);
    return () => clearTimeout(t);
  }, [pronto]);
  useEffect(() => {
    if (!pronto || abriuRef.current || !caderno || !(leituraPronta || cansou)) return;
    abriuRef.current = true;
    const aqui = {
      pagina: lerNumero(`caderno.pg.${caderno.id}`, 0),
      em: lerNumero(`caderno.pg.${caderno.id}.em`, 0),
    };
    // página guardada aqui antes de o banco também guardar (sem hora): vale se estiver mais adiante
    const antiga = aqui.em === 0 && aqui.pagina > (leitura?.pagina ?? 0);
    const parou = leitura && leitura.pagina > 0 && leitura.em >= aqui.em && !antiga ? leitura : aqui;
    const pedida = Number(params.get("pg")) || 0;
    const alvo = Math.max(
      1,
      pedida ||
        parou.pagina ||
        (caderno.pagina_atual > 0 ? Math.min(caderno.pagina_atual + 1, caderno.total_paginas) : 0)
    );
    // sem hora nenhuma e sem resposta do banco, fica 0: se ela chegar atrasada, vale a do banco
    parouRef.current = { pagina: alvo, em: pedida ? Date.now() : parou.em || (leitura ? Date.now() : 0) };
    setTimeout(() => {
      if (!raizRef.current?.isConnected) return; // já saiu do caderno
      gravandoRef.current = true;
      const agora = paginaRef.current;
      if (pedida || agora !== parouRef.current.pagina) guardarPagina(caderno.id, agora);
      // o banco ficou para trás deste aparelho; sem resposta dele, espera virar a página para não apagar a de outro
      else if (leitura && parou.em === 0) guardarPagina(caderno.id, agora);
      else if (leitura && leitura.em < parou.em) guardarPagina(caderno.id, agora, parou.em);
    }, 800);
    if (alvo > 1 || modoRef.current === "paginas") requestAnimationFrame(() => irPara(alvo, "instant"));
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pronto, caderno, params, irPara, leitura, leituraPronta, cansou, guardarPagina]);

  // voltou para esta aba depois de ler mais em outro aparelho (ou o banco demorou): continua de lá
  useEffect(() => {
    if (!abriuRef.current || !leitura || leitura.pagina < 1 || leitura.em <= parouRef.current.em) return;
    parouRef.current = leitura;
    if (leitura.pagina !== paginaRef.current) irPara(leitura.pagina, "instant");
  }, [leitura, irPara]);

  // grifos: desenha os novos, atualiza cor/nota e tira os apagados (também os vindos de outro aparelho)
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz || !grifos) return;
    const ids = new Set(grifos.map((g) => g.id));
    for (const id of grifosDesenhados(raiz)) if (!ids.has(id)) apagarGrifo(raiz, id);
    for (const g of grifos) desenharGrifo(raiz, g);
  }, [pronto, grifos]);

  // respostas: pinta cada questão pelo que está salvo
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz || !respostas) return;
    const mapa = new Map(respostas.map((r) => [r.questao, r]));
    raiz.querySelectorAll<HTMLElement>(".q[data-q]").forEach((q) => pintarQuestao(raiz, q, mapa.get(q.dataset.q!)));
  }, [pronto, respostas]);

  // página atual pela rolagem (última marca "pág. N" que já passou do topo)
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz) return;
    let marcas = Array.from(raiz.querySelectorAll<HTMLElement>(".pgm[data-pg]"));
    let raf = 0;
    function medir() {
      if (modoRef.current === "paginas") return; // aqui a página muda ao virar, não ao rolar
      if (!marcas[0]?.isConnected) marcas = Array.from(raizRef.current?.querySelectorAll<HTMLElement>(".pgm[data-pg]") ?? []);
      const linha = topoRef.current.cab + topoRef.current.barra + 40;
      let lo = 0;
      let hi = marcas.length - 1;
      let achou = 0;
      while (lo <= hi) {
        const meio = (lo + hi) >> 1;
        if (marcas[meio].getBoundingClientRect().top <= linha) {
          achou = meio;
          lo = meio + 1;
        } else hi = meio - 1;
      }
      setPagina(Number(marcas[achou]?.dataset.pg ?? 1));
    }
    const agendar = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(medir);
    };
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    medir();
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(raf);
    };
  }, [pronto]);

  useEffect(() => {
    if (pronto && caderno && gravandoRef.current && pagina !== parouRef.current.pagina) guardarPagina(caderno.id, pagina);
  }, [pagina, pronto, caderno, guardarPagina]);

  // seleção de texto dentro do caderno → barra de grifar
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz) return;
    let raf = 0;
    function avaliar() {
      const sel = window.getSelection();
      const limpar = () => setBarra((b) => (b?.tipo === "nova" ? null : b));
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return limpar();
      const r = sel.getRangeAt(0);
      if (!raiz!.contains(r.commonAncestorContainer)) return limpar();
      const texto = r.toString().replace(/\s+/g, " ").trim();
      if (!texto) return limpar();
      const ini = ancoraDe(raiz!, r.startContainer, r.startOffset, false);
      const fim = ancoraDe(raiz!, r.endContainer, r.endOffset, true);
      if (!ini || !fim || ini.b > fim.b || (ini.b === fim.b && ini.o >= fim.o)) return limpar();
      setBarra({ tipo: "nova", ini, fim, texto: texto.slice(0, 600) });
    }
    const agendar = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(avaliar);
    };
    document.addEventListener("selectionchange", agendar);
    return () => {
      document.removeEventListener("selectionchange", agendar);
      cancelAnimationFrame(raf);
    };
  }, [pronto]);

  const salvarResposta = rm.salvar.mutate;
  const apagarResposta = rm.refazer.mutate;

  // toques no caderno: escolher, responder, riscar, refazer, espiar a resposta, abrir um grifo, sumário
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz) return;
    function aoClicar(e: MouseEvent) {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && raiz!.contains(sel.anchorNode)) return; // está selecionando para grifar
      const alvo = e.target as HTMLElement;
      setBarra((b) => (b?.tipo === "grifo" ? null : b));
      const tela = alvo.closest<HTMLImageElement>(".tela img");
      if (tela) {
        setZoom({ src: tela.currentSrc || tela.src, alt: tela.alt, largura: Number(tela.getAttribute("width")) });
        return;
      }
      const q = alvo.closest<HTMLElement>(".q[data-q]");
      const chave = q?.dataset.q ?? "";
      const atual = respostasRef.current.get(chave);

      const tes = alvo.closest<HTMLElement>(".tes");
      if (tes && q) {
        const l = tes.closest<HTMLElement>("[data-l]")?.dataset.l;
        if (!l || atual?.letra) return;
        const ris = new Set(atual?.riscadas ?? []);
        if (ris.has(l)) ris.delete(l);
        else ris.add(l);
        const r = { questao: chave, letra: null, certa: null, riscadas: [...ris].sort(), respondida_em: null };
        pintarQuestao(raiz!, q, r);
        salvarResposta(r);
        return;
      }
      if (alvo.closest(".refazer") && q) {
        const res = respostaDaQuestao(raiz!, chave);
        if (res) delete res.dataset.espiada;
        pintarQuestao(raiz!, q, undefined);
        apagarResposta(chave);
        return;
      }
      const ir = alvo.closest<HTMLElement>("[data-ir]");
      if (ir) {
        irPara(Number(ir.dataset.ir));
        return;
      }
      const alt = alvo.closest<HTMLElement>("[data-l]");
      if (alt && q && !atual?.letra && !alt.classList.contains("riscada")) {
        // só escolhe: dá para trocar, desmarcar (tocando de novo) ou riscar antes de responder
        if (q.dataset.escolha === alt.dataset.l) delete q.dataset.escolha;
        else q.dataset.escolha = alt.dataset.l;
        pintarQuestao(raiz!, q, atual);
        return;
      }
      if (alvo.closest(".responder") && q) {
        const letra = q.dataset.escolha;
        if (!letra || atual?.letra) return;
        const r = {
          questao: chave,
          letra,
          certa: acertou(letra, q.dataset.gab ?? ""),
          riscadas: atual?.riscadas ?? [],
          respondida_em: new Date().toISOString(),
        };
        pintarQuestao(raiz!, q, r);
        salvarResposta(r);
        return;
      }
      const mark = alvo.closest<HTMLElement>("mark.gr[data-h]");
      if (mark) {
        setBarra({ tipo: "grifo", id: mark.dataset.h! });
        return;
      }
      const coberta = alvo.closest<HTMLElement>(".res[data-r]:not(.aberta), .cobre:not(.aberta)");
      if (coberta) {
        coberta.classList.add("aberta");
        coberta.dataset.espiada = "1";
        return;
      }
      const tr = alvo.closest<HTMLElement>("table.pega-t tbody tr:not(.pgm)");
      if (tr) tr.classList.toggle("vista");
    }
    raiz.addEventListener("click", aoClicar);
    return () => raiz.removeEventListener("click", aoClicar);
  }, [pronto, irPara, salvarResposta, apagarResposta]);

  function criarGrifo(cor: string, comNota = false) {
    const raiz = raizRef.current;
    if (barra?.tipo !== "nova" || !raiz) return;
    const g = {
      id: crypto.randomUUID(),
      ini_b: barra.ini.b,
      ini_o: barra.ini.o,
      fim_b: barra.fim.b,
      fim_o: barra.fim.o,
      texto: barra.texto,
      cor,
      nota: "",
    };
    window.getSelection()?.removeAllRanges();
    desenharGrifo(raiz, g);
    gm.criar.mutate(g);
    if (comNota) {
      setBarra({ tipo: "grifo", id: g.id });
      setNota({ id: g.id, texto: "" });
    } else setBarra(null);
  }

  function mudarFonte(d: number) {
    setFonte((f) => {
      const n = Math.max(FONTE_MIN, Math.min(FONTE_MAX, f + d));
      gravar("caderno.fonte", n);
      return n;
    });
  }

  if (isLoading || !cadernos) return <FullScreenSpinner />;
  if (!caderno || !conteudo) {
    return (
      <EmptyState
        icon="📒"
        title="Este caderno ainda não está no site"
        message="Os cadernos que podem ser lidos aqui aparecem com o botão Abrir na seção Cadernos."
      />
    );
  }

  const { respondidas, certas } = resumoRespostas(respostas ?? []);
  const titulo = caderno.titulo.replace(/\s*\(.*\)\s*$/, "");
  const grifoAtivo = barra?.tipo === "grifo" ? grifos?.find((g) => g.id === barra.id) : undefined;
  const erroAoSalvar = gm.criar.isError || gm.editar.isError || gm.apagar.isError || rm.salvar.isError || rm.refazer.isError;

  return (
    <div className="-mt-2 md:-mt-4">
      <div
        ref={barraTopoRef}
        className="sticky z-30 -mx-4 mb-3 border-b border-line/40 bg-navy-950/90 px-4 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6"
        style={{ top: topo.cab, paddingTop: cheia ? "calc(0.5rem + env(safe-area-inset-top))" : undefined }}
      >
        <div className="flex items-center gap-2">
          <Link
            to={`/concurso/${concursoId}/cadernos`}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-dim transition-colors hover:bg-navy-700/50 hover:text-txt"
            aria-label="Voltar para os cadernos"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-txt">{titulo}</p>
            <p className="truncate text-[11px] text-mut">
              <button
                type="button"
                onClick={() => {
                  setIrValor(String(pagina));
                  setIrAberto((v) => !v);
                }}
                className="cursor-pointer font-semibold text-dim underline decoration-dotted underline-offset-2 hover:text-txt"
              >
                pág. {pagina} de {caderno.total_paginas}
              </button>
              {totalQuestoes > 0 && (
                <>
                  {" "}
                  · {respondidas}/{totalQuestoes} questões
                  {respondidas > 0 && <span className="text-green"> · {certas} certas</span>}
                </>
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="flex rounded-xl border border-line/50">
              <button
                type="button"
                onClick={() => mudarFonte(-1)}
                disabled={fonte <= FONTE_MIN}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-dim transition-colors hover:text-txt disabled:opacity-40"
                aria-label="Diminuir a letra"
              >
                <Minus className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => mudarFonte(1)}
                disabled={fonte >= FONTE_MAX}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-dim transition-colors hover:text-txt disabled:opacity-40"
                aria-label="Aumentar a letra"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={trocarModo}
              className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-line/50 text-dim transition-colors hover:text-txt"
              aria-label={modo === "paginas" ? "Mudar para rolagem" : "Mudar para páginas"}
              title={modo === "paginas" ? "Mudar para rolagem" : "Mudar para páginas (arrastar para o lado ou setas ← →)"}
            >
              {modo === "paginas" ? <ScrollText className="size-4" /> : <BookOpen className="size-4" />}
            </button>
            <button
              type="button"
              onClick={alternarCheia}
              className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-line/50 text-dim transition-colors hover:text-txt"
              aria-label={cheia ? "Sair da tela cheia" : "Tela cheia"}
              title={cheia ? "Sair da tela cheia" : "Tela cheia"}
            >
              {cheia ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </button>
          </div>
        </div>
        {irAberto && (
          <form
            className="mt-2 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Math.max(1, Math.min(caderno.total_paginas, Math.round(Number(irValor))));
              if (n) irPara(n);
              setIrAberto(false);
            }}
          >
            <label className="text-xs text-dim" htmlFor="ir-pg">
              Ir para a página
            </label>
            <input
              id="ir-pg"
              type="number"
              inputMode="numeric"
              min={1}
              max={caderno.total_paginas}
              value={irValor}
              onChange={(e) => setIrValor(e.target.value)}
              autoFocus
              className="w-20 rounded-lg border border-line/60 bg-navy-900 px-2 py-1 text-sm text-txt outline-none focus:border-gold"
            />
            <Button type="submit" size="sm">
              Ir
            </Button>
          </form>
        )}
        {erroAoSalvar && (
          <p className="mt-1.5 text-[11px] font-semibold text-red">
            A última marcação não foi salva (sem internet?). Ela volta ao normal quando recarregar.
          </p>
        )}
      </div>

      <div
        ref={areaRef}
        className={`-mx-4 px-4 sm:-mx-6 sm:px-6 ${modo === "paginas" ? "area-paginas" : ""}`}
        style={{ ["--topo" as string]: `${topo.cab + topo.barra + 8}px` }}
      >
        <div ref={folhaRef} className="folha-cad">
          <div ref={janelaRef} className="janela-cad">
            <Conteudo html={conteudo.html} fonte={fonte} raizRef={raizRef} />
          </div>
        </div>
      </div>

      {barra &&
        createPortal(
          <div
            className={`fixed inset-x-0 z-50 flex justify-center px-3 md:bottom-6 ${
              cheia
                ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]"
                : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-60"
            }`}
          >
            <div className="w-full max-w-md rounded-2xl border border-line/60 bg-navy-800/95 p-2.5 shadow-pop backdrop-blur-xl">
              {barra.tipo === "grifo" && grifoAtivo?.nota && (
                <p className="mb-2 max-h-28 overflow-y-auto whitespace-pre-wrap rounded-lg bg-navy-900/80 px-3 py-2 text-[13px] leading-snug text-txt">
                  {grifoAtivo.nota}
                </p>
              )}
              <div className="flex items-center gap-1.5">
                <span className="pl-1 pr-0.5 text-[11px] font-bold uppercase tracking-wider text-mut">
                  {barra.tipo === "nova" ? "Grifar" : "Grifo"}
                </span>
                {CORES.map((c) => {
                  const ativa = barra.tipo === "grifo" && grifoAtivo?.cor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.nome}
                      title={c.nome}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        if (barra.tipo === "nova") criarGrifo(c.id);
                        else if (grifoAtivo && grifoAtivo.cor !== c.id) gm.editar.mutate({ id: grifoAtivo.id, cor: c.id });
                      }}
                      className={`size-8 shrink-0 cursor-pointer rounded-full border-2 transition-transform active:scale-90 ${
                        ativa ? "border-white" : "border-transparent"
                      }`}
                      style={{ background: c.fundo }}
                    />
                  );
                })}
                <span className="flex-1" />
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (barra.tipo === "nova") criarGrifo("amarelo", true);
                    else if (grifoAtivo) setNota({ id: grifoAtivo.id, texto: grifoAtivo.nota });
                  }}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-semibold text-dim hover:bg-navy-700/60 hover:text-txt"
                >
                  <PencilLine className="size-4" />
                  Nota
                </button>
                {barra.tipo === "grifo" && grifoAtivo && (
                  <button
                    type="button"
                    onClick={() => {
                      if (raizRef.current) apagarGrifo(raizRef.current, grifoAtivo.id);
                      gm.apagar.mutate(grifoAtivo.id);
                      setBarra(null);
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-dim hover:bg-navy-700/60 hover:text-red"
                    aria-label="Apagar o grifo"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (barra.tipo === "nova") window.getSelection()?.removeAllRanges();
                    setBarra(null);
                  }}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-dim hover:bg-navy-700/60 hover:text-txt"
                  aria-label="Fechar"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {zoom &&
        createPortal(
          // no celular a imagem abre maior que a tela e rola para os lados; tocar fecha
          <div className="fixed inset-0 z-50 flex cursor-zoom-out overflow-auto bg-black/85 p-3" onClick={() => setZoom(null)}>
            <img
              src={zoom.src}
              alt={zoom.alt}
              className="m-auto h-auto max-w-none rounded-lg"
              style={{ width: `min(${zoom.largura}px, max(100%, ${Math.round(zoom.largura / 1.3)}px))` }}
            />
          </div>,
          document.body
        )}

      <Modal
        open={!!nota}
        onClose={() => setNota(null)}
        title="Nota no grifo"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setNota(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (nota) gm.editar.mutate({ id: nota.id, nota: nota.texto.trim() });
                setNota(null);
                setBarra(null);
              }}
            >
              Salvar
            </Button>
          </div>
        }
      >
        <textarea
          value={nota?.texto ?? ""}
          onChange={(e) => setNota((n) => (n ? { ...n, texto: e.target.value } : n))}
          rows={4}
          autoFocus
          placeholder="Sua anotação sobre este trecho"
          className="w-full rounded-xl border border-line/60 bg-navy-900 px-3 py-2 text-sm text-txt outline-none focus:border-gold"
        />
      </Modal>
    </div>
  );
}
