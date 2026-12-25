import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronDown, Lightbulb, TriangleAlert } from "lucide-react";
import { Modal } from "@/components/Modal";
import { htmlDosItens, type Remissao } from "./textoLei";

/** Texto citado até este tamanho já abre à mostra; maior que isso, fica recolhido. */
const LEI_CURTA = 900;

/** "pena de **1/3**" → o trecho entre ** em destaque. */
function Rico({ children }: { children: string }) {
  return children.split("**").map((p, i) =>
    i % 2 ? (
      <strong key={i} className="font-bold text-white">
        {p}
      </strong>
    ) : (
      p
    )
  );
}

/** O quadro do (!): o que a referência quer dizer, os casos, um exemplo e o texto da lei citada. */
export function RemissaoLei({ remissao, aoFechar, lista }: { remissao: Remissao | null; aoFechar: () => void; lista: string }) {
  return (
    <Modal
      open={!!remissao}
      onClose={aoFechar}
      width="max-w-2xl"
      title={
        remissao && (
          <>
            <span className="block text-xs font-bold text-gold">{remissao.t}</span>
            <span className="mt-0.5 block text-base font-bold leading-snug text-white">{remissao.s}</span>
          </>
        )
      }
    >
      {remissao && <Conteudo r={remissao} lista={lista} />}
    </Modal>
  );
}

function Conteudo({ r, lista }: { r: Remissao; lista: string }) {
  const leis = useMemo(() => r.l.map((c) => ({ ...c, html: { __html: htmlDosItens(c.it) } })), [r]);
  const curta = r.l.reduce((s, c) => s + c.it.reduce((n, x) => n + x[2].length, 0), 0) <= LEI_CURTA;
  const casos = r.c ?? [];
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-txt">
      <p>
        <Rico>{r.r}</Rico>
      </p>

      {casos.length > 0 && (
        <div className={`grid gap-2.5 ${casos.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {casos.map((c) => (
            <section key={c.t} className="rounded-xl border border-line/60 bg-navy-900/60 px-3.5 py-3">
              <h3 className="text-sm font-bold leading-snug text-white">{c.t}</h3>
              {c.e && <p className="mt-0.5 text-xs font-semibold text-blue">{c.e}</p>}
              <ul className="mt-2 space-y-1.5 text-sm leading-snug text-dim">
                {c.i.map((x) =>
                  x.startsWith("Ex.: ") ? (
                    <li key={x} className="italic text-mut">
                      {x}
                    </li>
                  ) : (
                    <li key={x} className="flex gap-2">
                      <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                      <span className="min-w-0">
                        <Rico>{x}</Rico>
                      </span>
                    </li>
                  )
                )}
              </ul>
            </section>
          ))}
        </div>
      )}

      {r.x && (
        <div className="flex gap-3 rounded-xl bg-blue/10 px-3.5 py-3 text-sm leading-relaxed">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden />
          <p className="min-w-0">
            <b className="text-blue">Exemplo: </b>
            <Rico>{r.x}</Rico>
          </p>
        </div>
      )}
      {r.a && (
        <div className="flex gap-3 rounded-xl bg-red/10 px-3.5 py-3 text-sm leading-relaxed">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-red" aria-hidden />
          <p className="min-w-0">
            <b className="text-red">Cuidado na prova: </b>
            <Rico>{r.a}</Rico>
          </p>
        </div>
      )}

      <details key={r.t + r.b} open={curta} className="group rounded-xl border border-line/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-3 text-sm font-bold text-txt [&::-webkit-details-marker]:hidden">
          O que diz a lei
          <ChevronDown className="size-4 text-mut transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-4 border-t border-line/40 px-3.5 py-3">
          {leis.map((c) => (
            <div key={c.n}>
              <p className="mb-1.5 text-xs font-bold text-gold">{c.n}</p>
              <div className="lei citada" dangerouslySetInnerHTML={c.html} />
              {c.bloco && (
                <Link
                  to={`${lista}/${c.bloco}?art=${c.art}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue transition-colors hover:text-txt"
                >
                  Abrir o artigo inteiro <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
