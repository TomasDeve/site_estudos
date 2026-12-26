import { useEffect, useMemo } from "react";
import { BadgeCheck, BookOpen, BookOpenCheck, ChevronRight, Flame, PenLine, Shapes } from "lucide-react";
import type { RedacaoParagrafo } from "@/types/db";
import { Button } from "@/components/Button";
import {
  embasamentoDoParagrafo,
  pontosDoParagrafo,
  TIPOS,
  type Sorteio,
  type TemaParagrafo,
  type TipoParagrafo,
} from "./paragrafos";
import { lerInformacao } from "./informacao";
import { Negrito, Proposta, corDaNota } from "./partes";
import { Bloco, Prova, Selo, decorarDoTema } from "./repertorio";
import { PROPOSTAS_SEMANA, posicaoDoTema, temaDaProposta, type Chance, type PropostaSemana } from "./semanas";

const COR_CHANCE: Record<Chance, string> = {
  "muito alta": "bg-red/15 text-red",
  alta: "bg-amber/15 text-amber",
  média: "bg-blue/15 text-blue",
  possível: "bg-navy-700 text-dim",
};

function SeloChance({ chance }: { chance: Chance }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${COR_CHANCE[chance]}`}>
      <Flame className="size-3" aria-hidden />
      Chance {chance}
    </span>
  );
}

function propostaDe(temaId: string): PropostaSemana | undefined {
  return PROPOSTAS_SEMANA.find((p) => p.temaId === temaId);
}

/** A redação digitada mais recente de cada tema (o histórico vem do mais novo para o mais velho). */
function ultimaRedacaoPorTema(historico: RedacaoParagrafo[]): Map<string, RedacaoParagrafo> {
  const m = new Map<string, RedacaoParagrafo>();
  for (const p of historico) if (p.tipo === "redacao" && !m.has(p.tema_id)) m.set(p.tema_id, p);
  return m;
}

/** As propostas, da mais provável à menos provável: a meta é uma redação digitada por dia. */
export function PropostasDaSemana({
  historico,
  onEstudar,
  onRedigir,
  onVerUltima,
  comRascunho,
}: {
  historico: RedacaoParagrafo[];
  onEstudar: (tema: TemaParagrafo) => void;
  /** Abre a tela da redação digitada daquele tema (continua o rascunho, se houver). */
  onRedigir: (tema: TemaParagrafo) => void;
  /** Abre a última redação do tema: o texto (e a foto da folha) com a correção. */
  onVerUltima: (redacao: RedacaoParagrafo) => void;
  comRascunho: (temaId: string) => boolean;
}) {
  const ultimas = useMemo(() => ultimaRedacaoPorTema(historico), [historico]);

  return (
    <section id="propostas-da-semana" className="scroll-mt-20 rounded-card border border-line/50 bg-navy-800/80 px-4 py-4 shadow-card sm:px-5">
      <h2 className="text-[13px] font-bold uppercase tracking-wide text-dim">As {PROPOSTAS_SEMANA.length} propostas</h2>
      <p className="text-xs text-mut">Da que tem mais chance de cair para a que tem menos. Meta: uma redação digitada por dia.</p>

      <ol className="mt-4 space-y-2.5">
        {PROPOSTAS_SEMANA.map((p, i) => {
          const tema = temaDaProposta(p);
          const ultima = ultimas.get(p.temaId);
          const notaUltima = ultima?.nota != null ? Number(ultima.nota) : null;
          return (
            <li key={p.temaId} className="rounded-xl border border-line/40 bg-navy-900/40 p-3">
              <div className="flex gap-3">
                <span className="w-6 shrink-0 pt-0.5 text-right text-lg font-extrabold tabular-nums text-gold">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SeloChance chance={p.chance} />
                    <span className="text-[11px] text-mut">{tema.bloco}</span>
                  </div>
                  <p className="mt-1 text-[15px] font-semibold leading-snug text-txt">{tema.tema}</p>
                  <p className="mt-1 text-xs leading-relaxed text-dim">{p.porque}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-mut">
                    <span className="font-semibold text-dim">Também serve para:</span> {p.serveTambem.join(" · ")}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => onEstudar(tema)}>
                      <BookOpen className="size-3.5" />
                      Ver o tema
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onRedigir(tema)}>
                      <PenLine className="size-3.5" />
                      {comRascunho(p.temaId) ? "Continuar redação digitada" : "Fazer redação digitada"}
                    </Button>
                    {ultima && (
                      <button
                        type="button"
                        onClick={() => onVerUltima(ultima)}
                        title="Ver a redação e a correção"
                        className="inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-left text-[11px] text-mut hover:bg-navy-700/60 hover:text-dim"
                      >
                        Última em{" "}
                        {new Date(ultima.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                        {notaUltima != null && (
                          <>
                            {" · "}
                            <span className={`font-bold tabular-nums ${corDaNota(notaUltima / 3)}`}>
                              {notaUltima.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
                            </span>
                            /30
                          </>
                        )}
                        <span className="ml-1.5 font-semibold text-gold underline decoration-gold/40 underline-offset-2">
                          Ver correção
                        </span>
                        <ChevronRight className="size-3.5 text-gold" aria-hidden />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const PARTES: { id: string; titulo: string; tipo: TipoParagrafo; aspecto: number | null }[] = [
  { id: "intro", titulo: "Introdução", tipo: "introducao", aspecto: null },
  { id: "p1", titulo: "1º desenvolvimento", tipo: "desenvolvimento", aspecto: 0 },
  { id: "p2", titulo: "2º desenvolvimento", tipo: "desenvolvimento", aspecto: 1 },
  { id: "fim", titulo: "Conclusão", tipo: "conclusao", aspecto: 2 },
];

/**
 * O tema inteiro para estudar antes de escrever: a proposta, o "Para decorar" para o Anki,
 * o esqueleto parágrafo por parágrafo com as provas e a redação modelo completa.
 */
export function EstudoDoTema({
  tema,
  ancora,
  onEscrever,
  onRedigir,
  temRascunho = false,
  compacto = false,
}: {
  tema: TemaParagrafo;
  ancora?: string;
  onEscrever?: (s: Sorteio) => void;
  /** Abre a redação digitada deste tema (continua o rascunho, se houver). */
  onRedigir?: () => void;
  temRascunho?: boolean;
  /** Só o repertório (Para decorar, esqueleto e modelo): para o "Ver resposta" da redação inteira. */
  compacto?: boolean;
}) {
  const proposta = propostaDe(tema.id);
  const decorar = decorarDoTema(tema);
  const e = tema.esqueleto;

  useEffect(() => {
    if (!ancora) return;
    const id = window.setTimeout(() => document.getElementById(`estudo-${ancora}`)?.scrollIntoView({ block: "start" }), 50);
    return () => window.clearTimeout(id);
  }, [ancora]);

  const atalhos = [
    { id: "proposta", nome: "Proposta" },
    { id: "decorar", nome: "Para decorar" },
    { id: "esqueleto", nome: "Esqueleto" },
    { id: "modelo", nome: "Redação modelo" },
  ];
  const ir = (id: string) => document.getElementById(`estudo-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // no modo compacto a proposta já está na tela: a numeração começa no "Para decorar"
  const n = (i: number) => (compacto ? i - 1 : i);

  return (
    <div className="space-y-4">
      {!compacto && (
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {proposta && (
            <>
              <span className="text-xs font-bold tabular-nums text-gold">#{posicaoDoTema(tema.id)}</span>
              <SeloChance chance={proposta.chance} />
            </>
          )}
          <span className="text-[11px] text-mut">{tema.bloco}</span>
        </div>
        <h2 className="mt-1.5 text-xl font-bold leading-snug tracking-tight text-txt">{tema.tema}</h2>
        {proposta && (
          <>
            <p className="mt-1.5 text-sm leading-relaxed text-dim">{proposta.porque}</p>
            <p className="mt-1 text-xs text-mut">
              <span className="font-semibold text-dim">Também serve para:</span> {proposta.serveTambem.join(" · ")}
            </p>
          </>
        )}
        <nav className="mt-3 flex flex-wrap gap-1.5" aria-label="Atalhos do tema">
          {atalhos.map((a, i) => (
            <button
              key={a.id}
              onClick={() => ir(a.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line/60 bg-navy-800/80 px-3 py-1 text-xs font-semibold text-dim transition-colors hover:border-gold/50 hover:text-txt"
            >
              <span className="tabular-nums text-gold">{i + 1}</span>
              {a.nome}
            </button>
          ))}
        </nav>
      </div>
      )}

      {!compacto && (
        <div id="estudo-proposta" className="scroll-mt-20">
          <Proposta tema={tema} tipo="introducao" aspecto={null} />
        </div>
      )}

      {decorar.length > 0 && (
        <Bloco id="estudo-decorar" numero={n(2)} titulo="Para decorar → Anki" dica="Cada item vira um card: o número, a lei pelo nome e ano, o exemplo" Icone={Shapes} cor="text-blue">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {decorar.map((info, i) => (
              <Prova key={i} info={info} />
            ))}
          </div>
        </Bloco>
      )}

      <Bloco id="estudo-esqueleto" numero={n(3)} titulo="Esqueleto da redação" dica="Parágrafo por parágrafo, com a prova de cada ponto" Icone={BookOpenCheck} cor="text-gold">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(["dado", "lei", "caso"] as const).map((t) => (
            <Selo key={t} tipo={t} />
          ))}
        </div>
        <div className="space-y-4">
          {PARTES.map((parte) => {
            const pontos = pontosDoParagrafo(tema, parte.tipo, parte.aspecto);
            const provas = embasamentoDoParagrafo(tema, parte.tipo, parte.aspecto);
            return (
              <div key={parte.id} className="rounded-xl border border-line/50 bg-navy-900/40 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-txt">
                    {parte.titulo}
                    <span className="ml-1.5 text-[11px] font-semibold text-gold">
                      {TIPOS[parte.tipo].meta[0]} a {TIPOS[parte.tipo].meta[1]} linhas
                    </span>
                  </p>
                  {onEscrever && (
                    <Button size="sm" variant="ghost" onClick={() => onEscrever({ tema, tipo: parte.tipo, aspecto: parte.aspecto })}>
                      <PenLine className="size-3.5" />
                      Escrever
                    </Button>
                  )}
                </div>
                {parte.aspecto != null && (
                  <p className="mt-0.5 text-xs text-dim">
                    Aspecto {parte.aspecto + 1}: <span className="text-txt">{tema.aspectos[parte.aspecto].texto}</span>
                  </p>
                )}
                <ol className="mt-2.5 space-y-2.5">
                  {pontos.map((p, i) => (
                    <li key={i}>
                      <div className="flex gap-2">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[11px] font-extrabold text-gold">
                          {i + 1}
                        </span>
                        <p className="min-w-0 text-sm font-semibold leading-snug text-txt">
                          <Negrito texto={p} />
                        </p>
                      </div>
                      {provas[i] && (
                        <div className="mt-1.5 sm:pl-7">
                          <Prova info={lerInformacao(provas[i])} />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
                {parte.tipo === "introducao" && (
                  <p className="mt-2.5 rounded-lg bg-navy-800/60 p-2.5 text-[13px] leading-relaxed text-dim">
                    <span className="font-bold text-gold">Anúncio: </span>
                    Nesse sentido, vale citar <strong className="text-txt">{e.anuncia[0]}</strong>, expor{" "}
                    <strong className="text-txt">{e.anuncia[1]}</strong> e <strong className="text-txt">{e.anuncia[2]}</strong>.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Bloco>

      <Bloco id="estudo-modelo" numero={n(4)} titulo="Redação modelo · nota máxima" dica="Releia antes de escrever a sua" Icone={BadgeCheck} cor="text-green">
        <div className="space-y-3 rounded-xl border border-green/30 bg-navy-900/40 p-3 sm:p-4">
          {[tema.modelo.intro, tema.modelo.p1, tema.modelo.p2, tema.modelo.fim].map((par, i) => (
            <p key={i} className="indent-6 text-[15px] leading-relaxed text-txt">
              {par}
            </p>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-mut">
          Escrita no seu esqueleto e nos critérios da Cebraspe, com cerca de 28 linhas na sua letra. Não é o único jeito
          certo: use como régua, não como texto para decorar.
        </p>
      </Bloco>

      {!compacto && onRedigir && (
        <div className="sticky bottom-[calc(0.75rem+var(--abas-site,0px))] z-10 flex justify-center rounded-2xl border border-line/50 bg-navy-900/90 p-2 shadow-card backdrop-blur-sm">
          <Button onClick={onRedigir}>
            <PenLine className="size-4" />
            {temRascunho ? "Continuar redação digitada" : "Fazer redação digitada"}
          </Button>
        </div>
      )}
    </div>
  );
}
