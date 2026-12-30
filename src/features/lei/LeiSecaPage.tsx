import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Check, ChevronDown, Headphones, Search, Star, X } from "lucide-react";
import { useLeiAudios, useLeiBlocos, useLeiLeituras, useLeiRevisoes, type BlocoLei } from "@/api/leiSeca";
import { useConcursoMaterias, useMaterias } from "@/api/materias";
import { Card, CardBody } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ProgressBar } from "@/components/ProgressBar";
import { FullScreenSpinner } from "@/components/Spinner";
import { useConcursoAtual } from "@/layouts/ConcursoLayout";
import type { LeiLeitura } from "@/types/db";
import { lerSo, prepararAudio, tocarBloco } from "./audioLei";
import { comEstrelas, escolherEstrelas, filtroDaVoz, NIVEIS, parteComEstrelas, useEstrelas } from "./estrelas";
import { filaDaRevisao, type Revisao } from "./revisaoLei";
import { caiNaMateria, chaveArtigo, duracao, emHoras, lidosDoBloco, procurarArtigos, rotuloArtigo, siglaDaLei } from "./textoLei";

/**
 * Lei seca: os textos de lei do edital, por matéria → lei → bloco de leitura (um assunto, de 1 a 16
 * minutos). Mostra o que já foi lido, continua de onde parou e acha artigo por número ou título.
 */

/** Um bloco entra em "Mais cobrados" a partir de tantas questões reais do banco. */
const MINIMO_COBRADO = 10;

function useSessao<T>(chave: string, inicial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const s = sessionStorage.getItem(chave);
      return s === null ? inicial : (JSON.parse(s) as T);
    } catch {
      return inicial;
    }
  });
  return [
    v,
    (n) => {
      setV(n);
      try {
        sessionStorage.setItem(chave, JSON.stringify(n));
      } catch {
        /* sem sessionStorage */
      }
    },
  ];
}

export function LeiSecaPage() {
  const concurso = useConcursoAtual();
  const { data: todos, isLoading: l1 } = useLeiBlocos();
  const { data: leituras, isLoading: l2 } = useLeiLeituras();
  const { data: materias, isLoading: l3 } = useMaterias();
  const { data: vinculos, isLoading: l4 } = useConcursoMaterias();
  const [params, setParams] = useSearchParams();
  const [materiaId, setMateriaId] = useSessao<string | null>("lei.materia", null);
  const [visao, setVisao] = useSessao<"leis" | "cobrados" | "revisao">("lei.visao", "leis");
  const [abertas, setAbertas] = useSessao<string[] | null>("lei.abertas", null);
  const [busca, setBusca] = useState("");
  const estrelas = useEstrelas();

  // no celular as matérias passam da tela: a escolhida fica sempre à vista
  const faixaRef = useRef<HTMLDivElement | null>(null);
  const carregou = !(l1 || l2 || l3 || l4);
  useEffect(() => {
    const faixa = faixaRef.current;
    const ativa = faixa?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (faixa && ativa) faixa.scrollLeft = ativa.offsetLeft - (faixa.clientWidth - ativa.offsetWidth) / 2;
  }, [materiaId, carregou]);

  // veio do botão "Lei seca" de uma matéria
  const pedida = params.get("m");
  useEffect(() => {
    if (!pedida) return;
    setMateriaId(pedida);
    setVisao("leis");
    setAbertas(null);
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedida]);

  // só as matérias deste concurso, na ordem dos textos
  const blocos = useMemo(() => {
    const minhas = new Set((vinculos ?? []).filter((v) => v.concurso_id === concurso.id).map((v) => v.materia_id));
    return (todos ?? []).filter((b) => minhas.has(b.materia_id));
  }, [todos, vinculos, concurso.id]);

  const porBloco = useMemo(() => new Map((leituras ?? []).map((l) => [l.bloco_id, l])), [leituras]);
  const feitos = (b: BlocoLei) => lidosDoBloco(b.indice, porBloco.get(b.id)?.lidos);

  const listaMaterias = useMemo(() => {
    const ids = [...new Set(blocos.map((b) => b.materia_id))];
    return ids.map((id) => {
      const meus = blocos.filter((b) => b.materia_id === id);
      const total = meus.reduce((s, b) => s + b.indice.length, 0);
      const lidos = meus.reduce((s, b) => s + lidosDoBloco(b.indice, porBloco.get(b.id)?.lidos), 0);
      return { id, nome: materias?.find((m) => m.id === id)?.nome ?? "", pct: total ? Math.floor((lidos / total) * 100) : 0 };
    });
  }, [blocos, materias, porBloco]);

  if (!carregou) return <FullScreenSpinner />;
  if (blocos.length === 0) {
    return (
      <EmptyState icon="⚖️" title="Nenhum texto de lei" message="As matérias deste concurso ainda não têm leis nesta seção." />
    );
  }

  const base = `/concurso/${concurso.id}/lei-seca`;
  const total = blocos.reduce((s, b) => s + b.indice.length, 0);
  const lidos = blocos.reduce((s, b) => s + feitos(b), 0);
  const restante = blocos.reduce((s, b) => s + b.palavras * (1 - feitos(b) / b.indice.length), 0);
  const geral = Math.floor((lidos / total) * 100);

  // continuar: o último bloco aberto; se ele já terminou, o próximo que falta
  const ultima = [...(leituras ?? [])]
    .filter((l) => blocos.some((b) => b.id === l.bloco_id))
    .sort((a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em))[0];
  const iUltimo = ultima ? blocos.findIndex((b) => b.id === ultima.bloco_id) : -1;
  // na lei em que ele lê só os artigos mais cobrados, o resto não conta como falta
  const falta = (b: BlocoLei) => {
    const seus = comEstrelas(b.indice, estrelas.leis[b.lei] ?? 0);
    return lidosDoBloco(seus, porBloco.get(b.id)?.lidos) < seus.length;
  };
  const continuar =
    iUltimo < 0
      ? blocos[0]
      : falta(blocos[iUltimo])
        ? blocos[iUltimo]
        : [...blocos.slice(iUltimo + 1), ...blocos.slice(0, iUltimo)].find(falta);

  const materiaAtiva = listaMaterias.some((m) => m.id === materiaId) ? materiaId : null;
  const visiveis = blocos.filter((b) => !materiaAtiva || caiNaMateria(b, materiaAtiva));
  const achados = busca.trim() ? procurarArtigos(visiveis, busca) : null;

  // grupos por lei, na ordem dos textos; as leis próprias da matéria antes das que ela só pega emprestado
  const grupos: { lei: string; blocos: BlocoLei[] }[] = [];
  for (const b of [...visiveis].sort(
    (a, z) => Number(!!materiaAtiva && a.materia_id !== materiaAtiva) - Number(!!materiaAtiva && z.materia_id !== materiaAtiva) || a.ordem - z.ordem
  )) {
    const g = grupos.find((x) => x.lei === b.lei);
    if (g) g.blocos.push(b);
    else grupos.push({ lei: b.lei, blocos: [b] });
  }
  // sem escolha dele: abre a lei em que está; numa matéria só, a primeira que falta
  const padrao = grupos.find((g) => continuar && iUltimo >= 0 && g.blocos.some((b) => b.id === continuar.id))
    ?? (materiaAtiva ? (grupos.find((g) => g.blocos.some(falta)) ?? grupos[0]) : undefined);
  const abertasAgora = new Set(abertas ?? (padrao ? [padrao.lei] : []));
  const alternar = (lei: string) => {
    const n = new Set(abertasAgora);
    if (n.has(lei)) n.delete(lei);
    else n.add(lei);
    setAbertas([...n]);
  };

  const cobrados = visiveis
    .filter((b) => b.incidencia >= MINIMO_COBRADO)
    .sort((a, b) => b.incidencia - a.incidencia);

  return (
    <div className="space-y-4">
      <Card
        className="overflow-hidden"
        style={{ backgroundImage: `radial-gradient(70% 140% at 100% 0%, ${concurso.cor}1f, transparent 60%)` }}
      >
        <CardBody>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="text-xs font-bold uppercase tracking-wider text-mut">Lei seca</h1>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold leading-none tabular-nums" style={{ color: concurso.cor }}>
                  {geral}%
                </span>
                <span className="text-sm text-dim">
                  <strong className="font-bold text-txt">{lidos.toLocaleString("pt-BR")}</strong> de{" "}
                  {total.toLocaleString("pt-BR")} artigos
                </span>
              </p>
            </div>
            {restante > 0 && (
              <p className="shrink-0 text-right text-xs text-mut">
                faltam
                <br />
                <strong className="text-sm font-bold tabular-nums text-dim">{duracao(restante)}</strong>
              </p>
            )}
          </div>
          <ProgressBar value={(lidos / total) * 100} color={concurso.cor} size="lg" className="mt-3.5" />
          {continuar && (
            <Link
              to={`${base}/${continuar.id}`}
              className="mt-4 flex items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 transition-colors hover:bg-gold/15"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gold">
                  {iUltimo < 0 ? "Começar" : "Continuar"}
                </span>
                <span className="block truncate text-sm font-bold text-txt">{continuar.titulo}</span>
                <span className="block truncate text-xs text-dim">
                  {siglaDaLei(continuar.lei, continuar.lei_nome)} · {continuar.faixa}
                </span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-gold" />
            </Link>
          )}
        </CardBody>
      </Card>

      <div
        ref={faixaRef}
        className="relative -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {[{ id: null, nome: "Todas", pct: geral }, ...listaMaterias].map((m) => {
          const ativa = m.id === materiaAtiva;
          return (
            <button
              key={m.id ?? "todas"}
              type="button"
              aria-pressed={ativa}
              onClick={() => {
                setMateriaId(m.id);
                setAbertas(null);
              }}
              className={`flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors ${
                ativa ? "border-gold/50 bg-gold/15 text-gold" : "border-line/60 bg-navy-800/60 text-dim hover:text-txt"
              }`}
            >
              {m.nome}
              {m.pct > 0 && <span className="tabular-nums opacity-75">{m.pct}%</span>}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Procurar artigo</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mut" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Artigo ou assunto: CP 155, flagrante…"
            className="h-10 w-full rounded-xl border border-line/60 bg-navy-900 pl-9 pr-9 text-sm text-txt outline-none placeholder:text-mut focus:border-gold [&::-webkit-search-cancel-button]:hidden"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca("")}
              className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-mut hover:text-txt"
              aria-label="Limpar a busca"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        {!achados && (
          <div className="flex h-10 shrink-0 rounded-xl border border-line/60 bg-navy-900 p-1 max-sm:w-full">
            {(
              [
                ["leis", "Por lei"],
                ["cobrados", "Mais cobrados"],
                ["revisao", "Revisão"],
              ] as const
            ).map(([id, nome]) => (
              <button
                key={id}
                type="button"
                aria-pressed={visao === id}
                onClick={() => setVisao(id)}
                className={`flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors max-sm:flex-auto max-sm:px-2 ${
                  visao === id ? "bg-navy-600 text-txt" : "text-mut hover:text-txt"
                }`}
              >
                {id === "cobrados" && <Star className="size-3.5 text-gold" />}
                {id === "revisao" && <Headphones className="size-3.5 text-gold" />}
                {nome}
              </button>
            ))}
          </div>
        )}
      </div>

      {achados ? (
        achados.length === 0 ? (
          <p className="py-8 text-center text-sm text-mut">Nenhum artigo encontrado.</p>
        ) : (
          <Card className="divide-y divide-line/40">
            {achados.map(({ bloco, artigo }) => (
              <Link
                key={`${bloco.id}/${chaveArtigo(artigo)}`}
                to={`${base}/${bloco.id}?art=${encodeURIComponent(chaveArtigo(artigo))}`}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-navy-700/40"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-txt">
                    <b className="font-bold text-gold-soft">Art. {rotuloArtigo(artigo.n)}</b> {artigo.r}
                  </span>
                  <span className="block truncate text-xs text-mut">
                    {siglaDaLei(artigo.f ?? bloco.lei, bloco.lei_nome)} · {bloco.titulo}
                  </span>
                </span>
                <Cobranca n={artigo.q ?? 0} minimo={1} />
              </Link>
            ))}
          </Card>
        )
      ) : visao === "revisao" ? (
        <FilaDeRevisao blocos={visiveis} leituras={leituras ?? []} base={base} materia={materiaAtiva} />
      ) : visao === "cobrados" ? (
        cobrados.length === 0 ? (
          <p className="py-8 text-center text-sm text-mut">Ainda há poucas questões reais desta matéria no seu banco.</p>
        ) : (
          <section>
            <p className="mb-2 text-xs text-mut">★ = quantas vezes as questões reais do seu banco citam o trecho.</p>
            <Card className="divide-y divide-line/40">
              {cobrados.map((b) => (
                <LinhaBloco key={b.id} bloco={b} leitura={porBloco.get(b.id)} para={`${base}/${b.id}`} comLei />
              ))}
            </Card>
          </section>
        )
      ) : (
        <div className="space-y-2">
          {grupos.map((g) => {
            const aberta = abertasAgora.has(g.lei);
            const n = g.blocos.reduce((s, b) => s + b.indice.length, 0);
            const f = g.blocos.reduce((s, b) => s + feitos(b), 0);
            const nivel = estrelas.leis[g.lei];
            const emprestada = materiaAtiva !== null && g.blocos.every((b) => b.materia_id !== materiaAtiva);
            return (
              <Card key={g.lei} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => alternar(g.lei)}
                  aria-expanded={aberta}
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-navy-700/30"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-txt">
                      {/* no nome popular fica mais fácil de achar: "Drogas", "Maria da Penha" */}
                      {g.lei.startsWith("l") ? g.blocos[0].lei_desc : g.blocos[0].lei_nome}
                    </span>
                    <span className="block truncate text-xs text-mut">
                      {emprestada
                        ? "Trechos que também caem nesta matéria"
                        : g.lei.startsWith("l")
                          ? g.blocos[0].lei_nome
                          : g.blocos[0].lei_desc}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className={`block text-xs font-bold tabular-nums ${f === n ? "text-green" : "text-dim"}`}>
                      {f === n ? "lida" : `${f}/${n}`}
                    </span>
                    <span className="block text-[11px] tabular-nums text-mut">
                      {nivel ? (
                        <span className="font-bold text-gold" title={`Aberta só com os artigos de ★ ${nivel} ou mais`}>
                          ★ {nivel}+
                        </span>
                      ) : (
                        duracao(g.blocos.reduce((s, b) => s + b.palavras, 0))
                      )}
                    </span>
                  </span>
                  <ChevronDown className={`size-4 shrink-0 text-mut transition-transform ${aberta ? "rotate-180" : ""}`} />
                </button>
                {f > 0 && f < n && <ProgressBar value={(f / n) * 100} color={concurso.cor} size="sm" className="px-4 pb-3" />}
                {aberta && (
                  <div className="divide-y divide-line/30 border-t border-line/40 bg-navy-950/25">
                    {g.blocos.map((b) => (
                      <LinhaBloco key={b.id} bloco={b} leitura={porBloco.get(b.id)} para={`${base}/${b.id}`} />
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Revisão em áudio: a voz passa só pelos blocos já lidos por completo e continua de onde parou. As
 * estrelas deixam só os artigos com tantas questões ou mais.
 */
function FilaDeRevisao({
  blocos,
  leituras,
  base,
  materia,
}: {
  blocos: BlocoLei[];
  leituras: LeiLeitura[];
  base: string;
  materia: string | null;
}) {
  const { data: revisoes, isLoading } = useLeiRevisoes();
  const { data: audios } = useLeiAudios();
  const nivel = useEstrelas().revisao;
  const fila = useMemo(() => filaDaRevisao(blocos, leituras, revisoes, nivel), [blocos, leituras, revisoes, nivel]);
  const primeiro = fila[0]?.bloco.id;
  useEffect(() => {
    if (primeiro && !isLoading) prepararAudio(primeiro).catch(() => {}); // para a voz sair no toque
  }, [primeiro, isLoading]);

  if (isLoading) return <p className="py-8 text-center text-sm text-mut">Abrindo a revisão…</p>;
  const niveis = (
    <div className="flex gap-1.5" role="group" aria-label="Só os artigos mais cobrados">
      {[0, ...NIVEIS].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={n === nivel}
          onClick={() => escolherEstrelas("revisao", n)}
          title={n ? `Só os artigos com ${n === 1 ? "1 questão" : `${n} questões`} ou mais` : "Todos os artigos já lidos"}
          className={`h-9 flex-1 cursor-pointer whitespace-nowrap rounded-xl border text-xs font-semibold tabular-nums transition-colors sm:flex-none sm:px-4 ${
            n === nivel ? "border-gold/50 bg-gold/15 text-gold" : "border-line/60 bg-navy-800/60 text-dim hover:text-txt"
          }`}
        >
          {n ? `★ ${n}+` : "Tudo"}
        </button>
      ))}
    </div>
  );
  if (!fila.length) {
    return (
      <section>
        {nivel > 0 && niveis}
        <p className="py-8 text-center text-sm text-mut">
          {nivel
            ? `Nenhum artigo já lido${materia ? " desta matéria" : ""} tem ★ ${nivel} ou mais.`
            : materia
              ? "Nenhum bloco desta matéria lido por completo ainda."
              : "Quando você ler um bloco inteiro, ele entra na revisão."}
        </p>
      </section>
    );
  }

  const semRevisar = fila.filter((x) => !x.revisao?.vezes).length;
  const comecou = fila.some((x) => x.revisao);
  /** Segundos de voz só dos artigos escolhidos (pela parte das palavras). */
  const segundos = (b: BlocoLei) => (audios?.get(b.id) ?? 0) * parteComEstrelas(b.indice, nivel);
  const tempo = (s: number) => emHoras(Math.max(1, Math.round(s / 60)));
  const artigos = fila.reduce((s, x) => s + comEstrelas(x.bloco.indice, nivel).length, 0);
  const aoTodo = tempo(fila.reduce((s, x) => s + segundos(x.bloco), 0));
  const detalhe = (bloco: BlocoLei, r: Revisao | undefined) => {
    const parou = r && r.posicao !== null ? bloco.indice[Math.floor(r.posicao / 10_000) - 1] : undefined;
    const seg = segundos(bloco);
    const seus = comEstrelas(bloco.indice, nivel);
    return [
      siglaDaLei(bloco.lei, bloco.lei_nome),
      // com as estrelas, quais artigos são; se forem muitos, quantos
      !nivel ? bloco.faixa : seus.length > 4 ? `${seus.length} artigos` : `${seus.length > 1 ? "arts." : "art."} ${seus.map((a) => rotuloArtigo(a.n)).join(", ")}`,
      seg && tempo(seg),
      parou && (parou.q ?? 0) >= nivel ? `parou no art. ${rotuloArtigo(parou.n)}` : r?.vezes ? `revisado ${r.vezes === 1 ? "1 vez" : `${r.vezes} vezes`}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const abrir = ({ bloco, revisao }: (typeof fila)[number]) => ({
    to: `${base}/${bloco.id}?revisao=${materia ?? "todas"}`,
    onClick: (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      lerSo(filtroDaVoz(blocos, () => nivel));
      void tocarBloco(bloco.id, revisao?.posicao ?? undefined);
    },
  });
  const [atual, ...depois] = fila;

  return (
    <section className="space-y-2">
      {niveis}
      <Link
        {...abrir(atual)}
        className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 transition-colors hover:bg-gold/15"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-navy-950">
          <Headphones className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-gold">
            {comecou ? "Continuar a revisão" : "Começar a revisão"}
          </span>
          <span className="block text-sm font-bold leading-snug text-txt">{atual.bloco.titulo}</span>
          <span className="block text-xs text-dim">{detalhe(atual.bloco, atual.revisao)}</span>
        </span>
      </Link>
      <p className="px-1 text-xs text-mut">
        {nivel
          ? `${artigos === 1 ? "1 artigo" : `${artigos} artigos`} em ${fila.length === 1 ? "1 bloco" : `${fila.length} blocos`}`
          : fila.length === 1
            ? "1 bloco já lido"
            : `${fila.length} blocos já lidos`}{" "}
        · {aoTodo} ·{" "}
        {semRevisar ? `${semRevisar} ainda sem revisar` : "todos revisados, repete do mais antigo"}
      </p>
      {depois.length > 0 && (
        <Card className="divide-y divide-line/40">
          {depois.map((x, i) => (
            <Link key={x.bloco.id} {...abrir(x)} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-navy-700/40">
              <span className="w-5 shrink-0 text-center text-xs font-bold tabular-nums text-mut">{i + 2}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug text-txt">{x.bloco.titulo}</span>
                <span className="block text-xs text-mut">{detalhe(x.bloco, x.revisao)}</span>
              </span>
            </Link>
          ))}
        </Card>
      )}
    </section>
  );
}

function Cobranca({ n, minimo }: { n: number; minimo: number }) {
  if (n < minimo) return null;
  return (
    <span
      className="flex shrink-0 items-center gap-1 text-xs font-bold tabular-nums text-gold"
      title={`${n} citações nas questões reais do seu banco`}
    >
      <Star className="size-3 fill-current" /> {n}
    </span>
  );
}

function LinhaBloco({
  bloco,
  leitura,
  para,
  comLei = false,
}: {
  bloco: BlocoLei;
  leitura: LeiLeitura | undefined;
  para: string;
  comLei?: boolean;
}) {
  const total = bloco.indice.length;
  const lidos = lidosDoBloco(bloco.indice, leitura?.lidos);
  const completo = lidos >= total;
  const voltas = leitura?.voltas ?? 0;
  return (
    <Link to={para} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-navy-700/40">
      {/* vazio = não começou; anel = em andamento; ✓ = lido */}
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
          completo ? "bg-green text-navy-950" : lidos === 0 ? "border-2 border-line" : ""
        }`}
        style={
          !completo && lidos > 0
            ? {
                background: `radial-gradient(closest-side, var(--color-navy-800) 68%, transparent 71%), conic-gradient(var(--color-green) ${
                  (lidos / total) * 100
                }%, var(--color-line) 0)`,
              }
            : undefined
        }
        aria-hidden
      >
        {completo && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug text-txt">{bloco.titulo}</span>
        <span className="block text-xs text-mut">
          {comLei && `${siglaDaLei(bloco.lei, bloco.lei_nome)} · `}
          {bloco.faixa} · {duracao(bloco.palavras)}
          {lidos > 0 && !completo && ` · ${lidos}/${total} lidos`}
          {voltas > 1 && ` · lido ${voltas} vezes`}
        </span>
      </span>
      <Cobranca n={bloco.incidencia} minimo={MINIMO_COBRADO} />
    </Link>
  );
}
