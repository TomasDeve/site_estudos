import { ExternalLink } from "lucide-react";
import { Secao } from "./partes";
import { PADROES_POLICIAS_CIVIS, REDACOES_REAIS, type RedacaoReal } from "./redacoesReais";

function Link({ nome, url }: { nome: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline"
    >
      {nome}
      <ExternalLink className="size-3" aria-hidden />
    </a>
  );
}

function CartaoRedacao({ r }: { r: RedacaoReal }) {
  return (
    <article className="rounded-xl border border-line/40 bg-navy-900/40 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-mut">{r.prova}</span>
        <span className="rounded-full bg-green/15 px-2 py-0.5 text-[11px] font-bold text-green">
          {r.nota}
          {r.percentual != null && r.percentual < 100 && ` · ${r.percentual}%`}
        </span>
      </div>
      <h3 className="mt-1 text-[15px] font-semibold leading-snug text-txt">{r.tema}</h3>
      <ol className="mt-1.5 space-y-0.5 text-xs text-dim">
        {r.aspectos.map((a, i) => (
          <li key={i}>
            <span className="font-bold text-gold">{i + 1}</span> {a}
          </li>
        ))}
      </ol>

      <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-mut">Como foi montada</p>
      <ol className="mt-1 space-y-1.5">
        {r.paragrafos.map((p, i) => (
          <li key={i} className="flex gap-2 text-sm leading-snug text-txt">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-navy-700 text-[11px] font-bold text-dim">
              {i + 1}
            </span>
            <span className="min-w-0">{p}</span>
          </li>
        ))}
      </ol>

      <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-mut">Por que tirou nota alta</p>
      <ul className="mt-1 space-y-1">
        {r.licoes.map((l, i) => (
          <li key={i} className="text-sm leading-snug text-dim">
            <span className="text-green">✓</span> {l}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[11px] leading-snug text-mut">{r.origemDaNota}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {r.fontes.map((f) => (
          <Link key={f.url} nome={f.nome} url={f.url} />
        ))}
      </div>
    </article>
  );
}

/**
 * Redações reais de provas policiais da Cebraspe com nota de 90% ou mais (o texto fica na
 * fonte; aqui vai a análise) e o que a banca esperava nas polícias civis.
 */
export function RedacoesReais() {
  return (
    <div className="space-y-5">
      <Secao titulo="Redações de aprovados">
        <p className="-mt-1 mb-3 text-xs leading-relaxed text-mut">
          A Cebraspe não publica as redações dos candidatos. Estas foram mostradas pelos próprios aprovados, com a nota
          que eles informaram. O texto inteiro está no link de cada uma; aqui fica o que estudar nela.
        </p>
        <div className="space-y-3">
          {REDACOES_REAIS.map((r) => (
            <CartaoRedacao key={r.id} r={r} />
          ))}
        </div>
      </Secao>

      <Secao titulo="O que a banca esperava nas polícias civis">
        <p className="-mt-1 mb-3 text-xs leading-relaxed text-mut">
          Não há redação de polícia civil com nota publicada. O padrão de resposta oficial mostra o que a nota máxima
          exigia em cada aspecto.
        </p>
        <ul className="space-y-3">
          {PADROES_POLICIAS_CIVIS.map((p) => (
            <li key={p.prova} className="rounded-xl border border-line/40 bg-navy-900/40 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-mut">{p.prova}</p>
              <p className="mt-0.5 text-[15px] font-semibold leading-snug text-txt">{p.tema}</p>
              <ol className="mt-1.5 space-y-1">
                {p.esperado.map((e, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-snug text-dim">
                    <span className="font-bold text-gold">{i + 1}</span>
                    <span className="min-w-0">{e}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-2">
                <Link nome="Padrão de resposta oficial" url={p.url} />
              </div>
            </li>
          ))}
        </ul>
      </Secao>

      <p className="px-1 text-xs leading-relaxed text-mut">
        Achou a redação de um aprovado (PC PE ou outra polícia civil) com a nota? Mande o print ou o link no chat do
        Claude que ela entra aqui com a análise.
      </p>
    </div>
  );
}
