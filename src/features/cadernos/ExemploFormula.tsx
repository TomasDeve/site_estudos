import { Caixinha } from "@/components/Caixinha";
import { textoSemBotoes } from "./estrelasCaderno";

/** O exemplo resolvido de uma fórmula: já vem escondido no cartão dela, no HTML do caderno. */
export interface Exemplo {
  nome: string;
  html: string;
}

/** Lê o exemplo do cartão em que está o (!). Cópia sem `data-b`: o grifo vale só no caderno. */
// eslint-disable-next-line react-refresh/only-export-components
export function lerExemplo(botao: HTMLElement): Exemplo | null {
  const cartao = botao.closest(".rf");
  const exemplo = cartao?.querySelector(".rf-ex");
  if (!cartao || !exemplo) return null;
  const copia = document.createElement("div");
  for (const el of [cartao.querySelector(".fx"), exemplo]) if (el) copia.append(el.cloneNode(true));
  copia.querySelectorAll("[data-b]").forEach((el) => el.removeAttribute("data-b"));
  return { nome: textoSemBotoes(cartao.querySelector(".rf-n")) || "Exemplo", html: copia.innerHTML };
}

/** A caixinha que o (!) abre por cima do caderno: a fórmula e o exemplo resolvido. */
export function CaixaExemplo({ exemplo, fonte, onFechar }: { exemplo: Exemplo; fonte: number; onFechar: () => void }) {
  return (
    <Caixinha titulo={exemplo.nome} rotulo={`Exemplo resolvido: ${exemplo.nome}`} onFechar={onFechar}>
      <div className="cad ex-caixa" style={{ fontSize: fonte }} dangerouslySetInnerHTML={{ __html: exemplo.html }} />
    </Caixinha>
  );
}
