import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * Leitura em tela cheia: somem o topo, o menu e as abas do site e, onde o navegador deixa, a barra
 * dele também. O trecho que está no alto da tela continua no lugar quando o espaço muda.
 * `linha` = até onde vai o que fica grudado no topo (px); `trechos` = o que conta como trecho.
 */
export function useTelaCheia(
  raizRef: RefObject<HTMLDivElement | null>,
  linha: () => number,
  trechos = "[data-b]"
): [boolean, () => void] {
  const [cheia, setCheia] = useState(false);
  const lugarRef = useRef<{ el: HTMLElement; px: number } | null>(null);
  const linhaRef = useRef(linha);
  linhaRef.current = linha;

  const guardar = useCallback(() => {
    const y = linhaRef.current();
    const el = Array.from(raizRef.current?.querySelectorAll<HTMLElement>(trechos) ?? []).find(
      (e) => e.getBoundingClientRect().bottom > y
    );
    lugarRef.current = el ? { el, px: el.getBoundingClientRect().top - y } : null;
  }, [raizRef, trechos]);

  const alternar = () => {
    guardar();
    setCheia(!cheia);
    // no iPhone o navegador não oferece tela cheia: some só o que é do site
    if (!cheia) document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  // saiu pelo botão voltar do celular ou pelo Esc
  useEffect(() => {
    const aoMudar = () => {
      if (document.fullscreenElement || !document.documentElement.classList.contains("leitura-cheia")) return;
      guardar();
      setCheia(false);
    };
    document.addEventListener("fullscreenchange", aoMudar);
    return () => {
      document.removeEventListener("fullscreenchange", aoMudar);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [guardar]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("leitura-cheia", cheia);
    window.dispatchEvent(new Event("resize")); // mede de novo o topo já sem (ou com) o cabeçalho
    // o navegador ainda leva um instante para esconder a barra dele: segura o trecho no lugar até lá
    const fim = performance.now() + 700;
    let raf = 0;
    const segurar = () => {
      const l = lugarRef.current;
      if (!l?.el.isConnected) return;
      const d = l.el.getBoundingClientRect().top - l.px - linhaRef.current();
      if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: "instant" });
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
  }, [cheia]);

  return [cheia, alternar];
}
