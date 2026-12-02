import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import type { RedacaoParagrafo } from "@/types/db";
import { Spinner } from "@/components/Spinner";
import type { CorrecaoParagrafo, CorrecaoRedacao } from "@/api/paragrafos";
import { PARTES_REDACAO, TEMAS, TIPOS, TODAS_AS_PARTES, type TipoParagrafo } from "./paragrafos";
import { Secao, corDaNota } from "./partes";

export type FiltroFeitas = "redacao" | "paragrafo";

const fmt = (n: number, casas = 1) => n.toLocaleString("pt-BR", { maximumFractionDigits: casas });
const dataCurta = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
const nomeDoTema = (id: string) => TEMAS.find((t) => t.id === id)?.tema ?? id;

/** Os conceitos de cada aspecto da redação (null no aspecto cujo parágrafo ele não escreveu). */
function conceitosDaRedacao(p: RedacaoParagrafo): (number | null)[] {
  const c = p.correcao as CorrecaoRedacao | null;
  const partes = c?.partes ?? TODAS_AS_PARTES;
  return [c?.aspecto1, c?.aspecto2, c?.aspecto3].map((a, i) => {
    const parte = PARTES_REDACAO.find((x) => x.aspecto === i)!;
    return partes.includes(parte.id) && a?.conceito != null ? a.conceito : null;
  });
}

/** Qual parágrafo do treino é (introdução, 1º ou 2º desenvolvimento, conclusão). */
function parteDoParagrafo(p: RedacaoParagrafo): string {
  if (p.tipo === "introducao") return "intro";
  if (p.tipo === "conclusao") return "fim";
  return p.aspecto === 1 ? "p2" : "p1";
}

const media = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

/** Onde ele perde nota: conceito médio de cada parte e erros de português por texto. */
function OndePerde({ feitas, filtro }: { feitas: RedacaoParagrafo[]; filtro: FiltroFeitas }) {
  const itens = useMemo(() => {
    if (filtro === "redacao") {
      const conceitos = feitas.map(conceitosDaRedacao);
      return [
        ...PARTES_REDACAO.filter((p) => p.aspecto != null).map((p) => ({
          nome: `${p.nome} · aspecto ${p.aspecto! + 1}`,
          valor: media(conceitos.map((c) => c[p.aspecto!]).filter((c): c is number => c != null)),
        })),
        { nome: "Erros de português", valor: media(feitas.map((p) => p.erros)), erros: true },
      ];
    }
    return [
      ...PARTES_REDACAO.map((parte) => ({
        nome: parte.nome,
        valor: media(
          feitas.filter((p) => parteDoParagrafo(p) === parte.id && p.conceito != null).map((p) => Number(p.conceito))
        ),
      })),
      { nome: "Erros de português", valor: media(feitas.map((p) => p.erros)), erros: true },
    ];
  }, [feitas, filtro]);

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {itens.map((it) => (
        <div key={it.nome} className="rounded-xl border border-line/40 bg-navy-900/40 px-3 py-2.5">
          <p className="text-[11px] leading-tight text-mut">{it.nome}</p>
          {it.valor == null ? (
            <p className="mt-1 text-sm text-mut">—</p>
          ) : "erros" in it ? (
            <p className="mt-1 text-lg font-extrabold tabular-nums text-txt">
              {fmt(it.valor)}
              <span className="ml-1 text-[11px] font-semibold text-mut">por texto</span>
            </p>
          ) : (
            <p className={`mt-1 text-lg font-extrabold tabular-nums ${corDaNota((it.valor / 3) * 10)}`}>
              {fmt(it.valor)}
              <span className="ml-1 text-[11px] font-semibold text-mut">de 3</span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/** Todos os erros de português dos textos do filtro, do mais novo para o mais velho. */
function ErrosDePortugues({ feitas }: { feitas: RedacaoParagrafo[] }) {
  const erros = feitas.flatMap((p) =>
    ((p.correcao as CorrecaoParagrafo | CorrecaoRedacao | null)?.erros ?? []).map((e, i) => ({ ...e, chave: `${p.id}:${i}`, data: p.created_at }))
  );
  if (erros.length === 0) return null;
  return (
    <details className="group rounded-xl border border-line/40 bg-navy-900/40">
      <summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold text-txt">
        Seus erros de português <span className="font-normal tabular-nums text-mut">({erros.length})</span>
        <span className="ml-2 text-xs font-normal text-mut group-open:hidden">· abrir</span>
      </summary>
      <ul className="divide-y divide-line/30 border-t border-line/40">
        {erros.map((e) => (
          <li key={e.chave} className="px-3 py-2">
            <p className="text-sm leading-snug">
              <span className="text-red line-through decoration-red/60">{e.trecho}</span>
              <span className="text-mut"> → </span>
              <span className="text-green">{e.correcao}</span>
              <span className="ml-1.5 text-[11px] text-mut">{dataCurta(e.data)}</span>
            </p>
            {e.explicacao && <p className="mt-0.5 text-xs leading-snug text-dim">{e.explicacao}</p>}
          </li>
        ))}
      </ul>
    </details>
  );
}

/**
 * O que ele já escreveu, para estudar onde erra: redações completas ou parágrafos,
 * com o resumo de onde perde nota, a lista (abre a correção) e os erros de português.
 */
export function MinhasRedacoes({
  historico,
  carregando,
  filtro,
  onFiltro,
  onAbrir,
  onApagar,
}: {
  historico: RedacaoParagrafo[];
  carregando: boolean;
  filtro: FiltroFeitas;
  onFiltro: (f: FiltroFeitas) => void;
  onAbrir: (p: RedacaoParagrafo) => void;
  onApagar: (p: RedacaoParagrafo) => void;
}) {
  const redacoes = historico.filter((p) => p.tipo === "redacao");
  const paragrafos = historico.filter((p) => p.tipo !== "redacao");
  const feitas = filtro === "redacao" ? redacoes : paragrafos;

  const opcoes: { valor: FiltroFeitas; rotulo: string; n: number }[] = [
    { valor: "redacao", rotulo: "Redações completas", n: redacoes.length },
    { valor: "paragrafo", rotulo: "Parágrafos", n: paragrafos.length },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/[0.06] p-1" role="tablist" aria-label="Filtrar o que você escreveu">
        {opcoes.map((o) => {
          const ativo = o.valor === filtro;
          return (
            <button
              key={o.valor}
              role="tab"
              aria-selected={ativo}
              onClick={() => onFiltro(o.valor)}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold transition-colors ${
                ativo ? "bg-navy-600 text-txt shadow-[0_2px_8px_rgb(0_0_0/0.35)]" : "text-dim hover:text-txt"
              }`}
            >
              {o.rotulo}
              <span className={`tabular-nums ${ativo ? "text-gold" : "text-mut"}`}>{o.n}</span>
            </button>
          );
        })}
      </div>

      {carregando ? (
        <div className="flex justify-center py-6">
          <Spinner className="size-5" />
        </div>
      ) : feitas.length === 0 ? (
        <p className="px-1 text-sm text-mut">
          {filtro === "redacao"
            ? "As redações completas corrigidas aparecem aqui. Comece por uma das propostas."
            : "Os parágrafos corrigidos aparecem aqui."}
        </p>
      ) : (
        <>
          <Secao titulo="Onde você perde nota">
            <OndePerde feitas={feitas} filtro={filtro} />
            <p className="mt-2 text-[11px] text-mut">
              Média dos conceitos que a IA deu ({feitas.length} {feitas.length === 1 ? "texto" : "textos"}). Abra cada
              um para ler o que faltou.
            </p>
            <div className="mt-3">
              <ErrosDePortugues feitas={feitas} />
            </div>
          </Secao>

          <Secao titulo={filtro === "redacao" ? "Redações completas" : "Parágrafos"}>
            <ul className="divide-y divide-line/40">
              {feitas.map((p) => {
                const nota = Number(p.nota ?? 0);
                const ehRedacao = p.tipo === "redacao";
                const conceitos = ehRedacao ? conceitosDaRedacao(p) : [];
                return (
                  <li key={p.id} className="flex items-center gap-2">
                    <button onClick={() => onAbrir(p)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 text-left">
                      <span
                        className={`w-10 shrink-0 text-right text-base font-extrabold tabular-nums ${corDaNota(nota / (ehRedacao ? 3 : 1))}`}
                        title={ehRedacao ? "Nota de 0 a 30" : "Nota de 0 a 10"}
                      >
                        {fmt(nota)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-txt">{nomeDoTema(p.tema_id)}</span>
                        <span className="flex flex-wrap gap-x-2 text-[11px] text-mut">
                          <span>{dataCurta(p.created_at)}</span>
                          {ehRedacao ? (
                            conceitos.map(
                              (c, i) =>
                                c != null && (
                                  <span key={i}>
                                    Asp. {i + 1}: <span className={`font-bold ${corDaNota((c / 3) * 10)}`}>{c}</span>
                                  </span>
                                )
                            )
                          ) : (
                            <span>
                              {TIPOS[p.tipo as TipoParagrafo]?.nome ?? p.tipo}
                              {p.tipo === "desenvolvimento" && ` · aspecto ${(p.aspecto ?? 0) + 1}`}
                            </span>
                          )}
                          <span>
                            {p.erros} {p.erros === 1 ? "erro" : "erros"}
                          </span>
                          {(p.correcao as { consultou_repertorio?: boolean } | null)?.consultou_repertorio && (
                            <span className="text-amber">viu a resposta</span>
                          )}
                        </span>
                      </span>
                    </button>
                    <button
                      onClick={() => onApagar(p)}
                      className="shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-red"
                      title="Apagar"
                      aria-label="Apagar"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Secao>
        </>
      )}
    </div>
  );
}
