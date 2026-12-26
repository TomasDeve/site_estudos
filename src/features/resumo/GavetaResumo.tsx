import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Spinner } from "@/components/Spinner";
import { carregarTela } from "@/lib/carregarTela";
import {
  EVENTO_ABRIR_QUADRO,
  telaDoPedido,
  telaPai,
  type PedidoQuadro,
  type TelaResumo,
} from "./navegacaoResumo";

// O quadro só baixa quando a gaveta abre (e assim não entra no pacote das páginas de questões).
const QuadroResumo = lazy(() => carregarTela(() => import("./QuadroResumo")).then((m) => ({ default: m.QuadroResumo })));

const botaoTopo =
  "shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-txt sm:p-1.5";

/**
 * O quadro do resumo nas páginas de questões: abre numa gaveta pela direita (no celular, a
 * tela toda) pelo "Ver no quadro" do aviso de "Adicionado ao resumo", já na questão. O botão
 * fixo que também o abria saiu em 26/12/2026.
 */
export function GavetaResumo() {
  const [tela, setTela] = useState<TelaResumo | null>(null);

  useEffect(() => {
    const h = (e: Event) => {
      setTela(telaDoPedido((e as CustomEvent<PedidoQuadro>).detail ?? {}));
    };
    window.addEventListener(EVENTO_ABRIR_QUADRO, h);
    return () => window.removeEventListener(EVENTO_ABRIR_QUADRO, h);
  }, []);

  if (!tela) return null;
  return createPortal(
    <aside className="quadro-gaveta fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-line/60 bg-navy-950 shadow-pop sm:w-[32rem]">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <Spinner />
          </div>
        }
      >
        <QuadroResumo
          tela={tela}
          irPara={(t) => setTela(t)}
          voltar={() => setTela(telaPai(tela))}
          onFechar={() => setTela(null)}
          acoesTopo={
            <button onClick={() => setTela(null)} className={botaoTopo} title="Fechar (Esc)" aria-label="Fechar">
              <X className="size-4" />
            </button>
          }
        />
      </Suspense>
    </aside>,
    document.body
  );
}
