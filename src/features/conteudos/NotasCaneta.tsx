import { useLayoutEffect, useRef, useState } from "react";
import { PencilLine, Trash2 } from "lucide-react";
import { Button } from "@/components/Button";
import { Caixinha } from "@/components/Caixinha";
import { CORES, type Cor, type Traco } from "./caneta";

/**
 * O que se escreve por cima do caderno com a caneta (ver AreaCaneta.tsx): o texto solto e o (!), que
 * abre a observação numa caixinha.
 */

const valorDe = (cor: Cor) => CORES.find((c) => c.id === cor)?.valor ?? CORES[0].valor;
const CAIXA_TEXTO = "max-w-[min(18em,100%)] whitespace-pre-wrap rounded-md border px-1.5 py-0.5 font-semibold leading-snug [overflow-wrap:anywhere]";
const fundo = (cor: Cor) => ({ color: valorDe(cor), borderColor: `color-mix(in srgb, ${valorDe(cor)} 40%, transparent)`, background: "rgb(9 17 30 / 0.9)" });

/** O texto solto ou o (!), no lugar dele. `parada`: com a caneta ligada quem recebe o toque é a camada dela. */
export function Nota({ traco, x, y, fonte, parada, onAbrir }: { traco: Traco; x: number; y: number; fonte: number; parada: boolean; onAbrir: () => void }) {
  const texto = traco.texto ?? "";
  const toque = parada ? "pointer-events-none" : "cursor-pointer";
  const lugar = { left: x, top: y };
  if (traco.tipo === "obs") {
    return (
      <button
        type="button"
        data-nota={traco.id}
        onClick={onAbrir}
        title={texto}
        aria-label={`Observação: ${texto}`}
        className={`absolute z-[4] flex size-[1.6em] select-none items-center justify-center rounded-full font-extrabold leading-none text-navy-950 shadow-md shadow-navy-950/60 after:absolute after:-inset-2 print:hidden ${toque}`}
        style={{ ...lugar, fontSize: fonte, background: valorDe(traco.cor) }}
      >
        !
      </button>
    );
  }
  return (
    <button
      type="button"
      data-nota={traco.id}
      onClick={onAbrir}
      aria-label={`Texto: ${texto}`}
      className={`absolute z-[4] w-max select-none text-left print:hidden ${CAIXA_TEXTO} ${toque}`}
      style={{ ...lugar, fontSize: fonte, ...fundo(traco.cor) }}
    >
      {texto}
    </button>
  );
}

/** Escrever o texto solto no próprio lugar dele. Vale ao tocar fora ou com Esc. */
export function EditorTexto({
  inicial,
  cor,
  x,
  y,
  fonte,
  onMudar,
  onPronto,
}: {
  inicial: string;
  cor: Cor;
  x: number;
  y: number;
  fonte: number;
  onMudar: (texto: string) => void;
  onPronto: (texto: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const crescer = () => {
    const el = ref.current!;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
    onMudar(el.value);
  };
  useLayoutEffect(() => {
    const el = ref.current!;
    crescer();
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <textarea
      ref={ref}
      data-editor
      defaultValue={inicial}
      rows={1}
      placeholder="Escreva aqui"
      aria-label="Texto"
      onInput={crescer}
      onBlur={(e) => onPronto(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        e.currentTarget.blur();
      }}
      className={`absolute z-[6] block w-[16em] resize-none overflow-hidden outline-none ring-2 ring-gold/60 placeholder:font-normal placeholder:text-mut print:hidden ${CAIXA_TEXTO}`}
      style={{ left: x, top: y, fontSize: fonte, ...fundo(cor) }}
    />
  );
}

/** A caixinha do (!): a observação para ler, com Editar e Apagar; nova, já abre para escrever. */
export function CaixaObservacao({
  inicial,
  onMudar,
  onPronto,
}: {
  inicial: string;
  onMudar: (texto: string) => void;
  onPronto: (texto: string) => void;
}) {
  const [editando, setEditando] = useState(!inicial);
  const [texto, setTexto] = useState(inicial);
  const campoRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = campoRef.current;
    if (!editando || !el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, [editando]);

  return (
    <Caixinha
      titulo="Observação"
      alta
      onFechar={() => onPronto(texto)}
      rodape={
        <>
          {inicial && (
            <Button variant="ghost" size="sm" onClick={() => onPronto("")}>
              <Trash2 className="size-4" /> Apagar
            </Button>
          )}
          <span className="flex-1" />
          {editando ? (
            <Button size="sm" onClick={() => onPronto(texto)} disabled={!texto.trim()}>
              Salvar
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setEditando(true)}>
              <PencilLine className="size-4" /> Editar
            </Button>
          )}
        </>
      }
    >
      <div className="p-4">
        {editando ? (
          <textarea
            ref={campoRef}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              onMudar(e.target.value);
            }}
            rows={5}
            aria-label="Observação"
            placeholder="Escreva a observação"
            className="block w-full rounded-xl border border-line/60 bg-navy-900 px-3 py-2 text-base leading-relaxed text-txt outline-none focus:border-gold"
          />
        ) : (
          <p className="whitespace-pre-wrap text-base leading-relaxed text-txt [overflow-wrap:anywhere]">{texto}</p>
        )}
      </div>
    </Caixinha>
  );
}
