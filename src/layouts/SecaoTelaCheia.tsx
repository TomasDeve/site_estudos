import { useCallback, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useOutletContext } from "react-router";
import { Maximize, Minimize } from "lucide-react";
import { useTelaCheia } from "@/features/lei/useTelaCheia";
import "@/features/cadernos/grifos.css";

interface CtxTelaCheia {
  cheia: boolean;
  alternarCheia: () => void;
}

/** O que segura o lugar da página quando ela entra ou sai da tela cheia. */
const TRECHOS = "li, section, p, textarea";

/**
 * Moldura das seções que ocupam a largura toda dentro do site e têm tela cheia: Baterias,
 * Simulados e Redação. A tela cheia mora aqui, e não em cada tela, para continuar ligada ao
 * abrir uma prova da lista e ao voltar; sair da seção desliga.
 *
 * O que gruda na tela usa duas medidas, zeradas em tela cheia: `--topo-site` (o cabeçalho do
 * site, que só existe no celular) e `--abas-site` (as abas de baixo do celular).
 */
export function SecaoTelaCheia() {
  const externo = useOutletContext<object>();
  const { pathname } = useLocation();
  const raizRef = useRef<HTMLDivElement>(null);
  const linha = useCallback(() => {
    const barra = raizRef.current?.querySelector("header");
    return barra ? Math.max(0, barra.getBoundingClientRect().bottom) : 0;
  }, []);
  const [cheia, alternarCheia] = useTelaCheia(raizRef, linha, TRECHOS);

  useLayoutEffect(() => {
    const raiz = document.documentElement;
    const partes = [
      ["--topo-site", document.querySelector("header.some-na-leitura")],
      ["--abas-site", document.querySelector("nav.some-na-leitura")],
    ] as const;
    const medir = () => {
      for (const [nome, el] of partes) raiz.style.setProperty(nome, `${el?.getBoundingClientRect().height ?? 0}px`);
    };
    medir();
    raiz.classList.add("na-secao");
    const ro = new ResizeObserver(medir);
    for (const [, el] of partes) if (el) ro.observe(el);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
      raiz.classList.remove("na-secao");
      for (const [nome] of partes) raiz.style.removeProperty(nome);
    };
  }, []);

  // Cada tela da seção começa do alto (a página é a mesma do resto do site).
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div ref={raizRef}>
      <Outlet context={{ ...externo, cheia, alternarCheia }} />
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSecaoCheia(): CtxTelaCheia {
  return useOutletContext<CtxTelaCheia>();
}

/** O botão do canto do topo, igual ao da Lei seca e dos cadernos. */
export function BotaoTelaCheia() {
  const { cheia, alternarCheia } = useSecaoCheia();
  const rotulo = cheia ? "Sair da tela cheia" : "Tela cheia";
  return (
    <button
      type="button"
      onClick={alternarCheia}
      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line/50 text-dim transition-colors hover:text-txt"
      aria-label={rotulo}
      title={rotulo}
    >
      {cheia ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
    </button>
  );
}
