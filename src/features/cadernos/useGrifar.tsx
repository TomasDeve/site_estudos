import "./grifos.css";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { PencilLine, Play, Repeat, Trash2, X } from "lucide-react";
import type { NovoGrifo } from "@/api/cadernoLeitor";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { ancoraDe, apagarGrifo, desenharGrifo, grifosDesenhados, type Ancora, type GrifoDesenho } from "./ancoras";

/**
 * Grifar num texto do site (cadernos e lei seca): selecionar abre a barra com as quatro cores; tocar
 * num grifo abre a mesma barra para trocar a cor, anotar ou apagar. O texto fica no DOM (blocos com
 * data-b, ver ancoras.ts); aqui ficam a barra, a nota e o desenho dos grifos salvos.
 */

// Os botões da barra seguram a seleção ao encostar o dedo, mas só agem no clique: agindo antes, a barra
// some no meio do toque e o clique cai no texto que estava embaixo dela.
const segurar = (e: PointerEvent) => e.preventDefault();

// eslint-disable-next-line react-refresh/only-export-components
export const CORES = [
  { id: "amarelo", nome: "Amarelo", fundo: "rgb(240 200 80)" },
  { id: "verde", nome: "Verde", fundo: "rgb(63 191 127)" },
  { id: "rosa", nome: "Rosa", fundo: "rgb(236 72 153)" },
  { id: "azul", nome: "Azul", fundo: "rgb(79 157 222)" },
] as const;

type Trecho = { ini: Ancora; fim: Ancora; texto: string };
type Barra = ({ tipo: "nova" } & Trecho) | { tipo: "grifo"; id: string };

/** O trecho do caderno (ou da lei) que uma seleção pega; null se não pega texto nenhum. */
function trechoDe(raiz: HTMLElement, r: Range): Trecho | null {
  // sem os botões do site que ficam no meio do texto (★, selos)
  const pedaco = r.cloneContents();
  pedaco.querySelectorAll("[data-nt]").forEach((e) => e.remove());
  const texto = (pedaco.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!texto) return null;
  const ini = ancoraDe(raiz, r.startContainer, r.startOffset, false);
  const fim = ancoraDe(raiz, r.endContainer, r.endOffset, true);
  if (!ini || !fim || (ini.b === fim.b && ini.o >= fim.o)) return null;
  // vale a ordem na página: o número do bloco nem sempre cresce (os que entraram depois levam números altos)
  const [a, b] = [ini.b, fim.b].map((n) => raiz.querySelector(`[data-b="${n}"]`));
  const posicao = a && b && a !== b ? a.compareDocumentPosition(b) : 0;
  if (posicao & Node.DOCUMENT_POSITION_PRECEDING && !(posicao & Node.DOCUMENT_POSITION_CONTAINS)) return null;
  return { ini, fim, texto: texto.slice(0, 600) };
}

export interface GravarGrifo {
  criar: { mutate: (g: NovoGrifo) => void };
  editar: { mutate: (g: { id: string; cor?: string; nota?: string }) => void };
  apagar: { mutate: (id: string) => void };
}

export function useGrifar({
  raizRef,
  pronto,
  grifos,
  gravar,
  cheia,
  ouvir,
  acima = 0,
}: {
  raizRef: RefObject<HTMLDivElement | null>;
  /** o texto já está na tela */
  pronto: boolean;
  grifos: GrifoDesenho[] | undefined;
  gravar: GravarGrifo;
  /** leitura em tela cheia: a barra desce para o rodapé */
  cheia: boolean;
  /** texto com áudio: tocar a partir do trecho marcado, ou repetir só ele */
  ouvir?: (ini: number, fim: number, repetir: boolean) => void;
  /** altura (px) do que já ocupa o rodapé, para a barra não cobrir */
  acima?: number;
}): {
  barra: ReactNode;
  fechar: () => void;
  fecharGrifo: () => void;
  abrirGrifo: (id: string) => void;
  /** Grifa sem passar pela barra (marca-texto) e devolve como desfazer. */
  grifar: (r: Range, cor: string) => (() => void) | null;
  /** Apaga e devolve como desfazer. */
  apagarPorId: (id: string) => (() => void) | null;
} {
  const [barra, setBarra] = useState<Barra | null>(null);
  const [nota, setNota] = useState<{ id: string; texto: string } | null>(null);
  const tocouNaBarra = useRef(-Infinity);

  const fechar = useCallback(() => setBarra(null), []);
  const fecharGrifo = useCallback(() => setBarra((b) => (b?.tipo === "grifo" ? null : b)), []);
  const abrirGrifo = useCallback((id: string) => setBarra({ tipo: "grifo", id }), []);

  // desenha os novos, atualiza cor/nota e tira os apagados (também os vindos de outro aparelho)
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz || !grifos) return;
    const ids = new Set(grifos.map((g) => g.id));
    for (const id of grifosDesenhados(raiz)) if (!ids.has(id)) apagarGrifo(raiz, id);
    for (const g of grifos) desenharGrifo(raiz, g);
  }, [pronto, grifos, raizRef]);

  // seleção de texto dentro do conteúdo → barra de grifar
  useEffect(() => {
    const raiz = raizRef.current;
    if (!pronto || !raiz) return;
    let raf = 0;
    function avaliar() {
      const sel = window.getSelection();
      const limpar = () => {
        // o próprio toque na barra pode desfazer a seleção: ela espera o clique terminar
        if (performance.now() - tocouNaBarra.current < 700) return;
        setBarra((b) => (b?.tipo === "nova" ? null : b));
      };
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return limpar();
      const r = sel.getRangeAt(0);
      if (!raiz!.contains(r.commonAncestorContainer)) return limpar();
      const trecho = trechoDe(raiz!, r);
      if (!trecho) return limpar();
      setBarra({ tipo: "nova", ...trecho });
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
  }, [pronto, raizRef]);

  function novoGrifo({ ini, fim, texto }: Trecho, cor: string): NovoGrifo {
    const g = { id: crypto.randomUUID(), ini_b: ini.b, ini_o: ini.o, fim_b: fim.b, fim_o: fim.o, texto, cor, nota: "" };
    porDeVolta(g);
    return g;
  }
  function porDeVolta(g: NovoGrifo) {
    if (raizRef.current) desenharGrifo(raizRef.current, g);
    gravar.criar.mutate(g);
  }
  function tirar(id: string) {
    if (raizRef.current) apagarGrifo(raizRef.current, id);
    gravar.apagar.mutate(id);
  }
  function grifar(r: Range, cor: string) {
    const trecho = raizRef.current && trechoDe(raizRef.current, r);
    if (!trecho) return null;
    const { id } = novoGrifo(trecho, cor);
    return () => tirar(id);
  }
  function apagarPorId(id: string) {
    const g = grifos?.find((x) => x.id === id) as NovoGrifo | undefined;
    if (!g) return null;
    const { ini_b, ini_o, fim_b, fim_o, texto, cor, nota } = g;
    tirar(id);
    return () => porDeVolta({ id, ini_b, ini_o, fim_b, fim_o, texto, cor, nota });
  }

  function criarGrifo(cor: string, comNota = false) {
    if (barra?.tipo !== "nova") return;
    window.getSelection()?.removeAllRanges();
    const g = novoGrifo(barra, cor);
    if (comNota) {
      setBarra({ tipo: "grifo", id: g.id });
      setNota({ id: g.id, texto: "" });
    } else setBarra(null);
  }

  const grifoAtivo = barra?.tipo === "grifo" ? grifos?.find((g) => g.id === barra.id) : undefined;

  function tocar(repetir: boolean) {
    const [ini, fim] = barra?.tipo === "nova" ? [barra.ini.b, barra.fim.b] : [grifoAtivo?.ini_b, grifoAtivo?.fim_b];
    if (ini === undefined || fim === undefined) return;
    window.getSelection()?.removeAllRanges();
    setBarra(null);
    ouvir?.(ini, fim, repetir);
  }

  const ui = (
    <>
      {barra &&
        createPortal(
          <div
            className={`fixed inset-x-0 z-50 flex justify-center px-3 md:bottom-6 ${
              cheia
                ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]"
                : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-60"
            }`}
            style={{ marginBottom: acima }}
          >
            <div
              onPointerDown={() => {
                tocouNaBarra.current = performance.now();
              }}
              className="w-full max-w-md rounded-2xl border border-line/60 bg-navy-800/95 p-2.5 shadow-pop backdrop-blur-xl"
            >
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
                      onPointerDown={segurar}
                      onClick={() => {
                        if (barra.tipo === "nova") criarGrifo(c.id);
                        else if (grifoAtivo && grifoAtivo.cor !== c.id) gravar.editar.mutate({ id: grifoAtivo.id, cor: c.id });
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
                  onPointerDown={segurar}
                  onClick={() => {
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
                      tirar(grifoAtivo.id);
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
                  onPointerDown={segurar}
                  onClick={() => {
                    if (barra.tipo === "nova") window.getSelection()?.removeAllRanges();
                    setBarra(null);
                  }}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-dim hover:bg-navy-700/60 hover:text-txt"
                  aria-label="Fechar"
                >
                  <X className="size-4" />
                </button>
              </div>
              {ouvir && (
                <div className="mt-2 flex gap-2 border-t border-line/40 pt-2">
                  {[
                    { repetir: false, nome: "Ouvir daqui", Icone: Play },
                    { repetir: true, nome: "Repetir este trecho", Icone: Repeat },
                  ].map(({ repetir, nome, Icone }) => (
                    <button
                      key={nome}
                      type="button"
                      onPointerDown={segurar}
                      onClick={() => tocar(repetir)}
                      className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-navy-700/50 px-2 text-xs font-semibold text-txt transition-colors hover:bg-navy-700"
                    >
                      <Icone className="size-4 shrink-0 text-gold" />
                      {nome}
                    </button>
                  ))}
                </div>
              )}
            </div>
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
                if (nota) gravar.editar.mutate({ id: nota.id, nota: nota.texto.trim() });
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
    </>
  );

  return { barra: ui, fechar, fecharGrifo, abrirGrifo, grifar, apagarPorId };
}
