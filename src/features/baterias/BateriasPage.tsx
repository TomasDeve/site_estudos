import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { ChevronRight, Flag, ListChecks, Printer, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Bateria } from "@/types/db";
import {
  useBaterias,
  useExcluirBateria,
  useQuestoesDaBateria,
  useSituacaoBaterias,
  useZerarBateria,
  type QuestaoDeBateria,
} from "@/api/baterias";
import { useTopicos } from "@/api/topicos";
import { useMaterias } from "@/api/materias";
import { fmtData } from "@/lib/dates";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { MenuMais } from "@/components/MenuMais";
import { FullScreenSpinner } from "@/components/Spinner";
import { corDesempenho } from "@/features/conteudos/desempenho";
import { ResumoRapido } from "@/features/conteudos/ResumoRapido";
import { GrifosLayer } from "@/features/conteudos/grifos";
import { FolhaImpressao } from "@/features/impressao/FolhaImpressao";
import { useOpcoesFolha } from "@/features/impressao/opcoes";
import type { MateriaImpressao } from "@/features/impressao/organizar";
import { TemporizadorQuestao } from "@/features/conteudos/TemporizadorQuestao";
import { Cabecalho } from "./Cabecalho";
import { GradeBateria, nomeCurto, rolarAteQuestao, type GrupoBateria } from "./GradeBateria";
import { ListaQuestoes } from "./ListaQuestoes";
import { PilulaMateria } from "./PilulaMateria";
import { placarDe } from "./placar";
import { agruparPor, materiaDaBateria } from "./todas";

/**
 * Seção "Baterias": cada bateria é uma prova (ou parte dela) separada para resolver de
 * uma vez — as questões na ordem da prova, com o número dela. Resolvida no papel (o PDF
 * ou o "Imprimir" daqui), a correção é aqui pelo mesmo número, com tudo do caderno
 * (comentário, resumo, dúvida com IA). As questões continuam no caderno do assunto;
 * a bateria só as junta. Quem cria é a importação do QConcursos. Abre em aba própria.
 *
 * Os simulados (prova inteira, `tipo = 'simulado'`) têm seção própria em /simulados,
 * com a mesma tela; em /baterias ficam as provas de uma matéria, divididas por matéria.
 */
type TipoBateria = Bateria["tipo"];

const SECAO: Record<TipoBateria, { base: string; titulo: string; outra: TipoBateria }> = {
  bateria: { base: "/baterias", titulo: "Baterias", outra: "simulado" },
  simulado: { base: "/simulados", titulo: "Simulados", outra: "bateria" },
};

export function BateriasPage({ tipo = "bateria" }: { tipo?: TipoBateria }) {
  const { bateriaId } = useParams();
  return bateriaId ? (
    <BateriaAberta bateriaId={bateriaId} tipo={tipo} />
  ) : (
    <ListaBaterias tipo={tipo} />
  );
}

/** A lista: cada bateria (ou simulado) com o placar da correção. */
function ListaBaterias({ tipo }: { tipo: TipoBateria }) {
  const navigate = useNavigate();
  const { data: todas, isLoading: carregandoBaterias } = useBaterias();
  const { data: situacao, isLoading: carregandoSituacao } = useSituacaoBaterias();
  const secao = SECAO[tipo];
  const outra = SECAO[secao.outra];
  const baterias = useMemo(() => (todas ?? []).filter((b) => b.tipo === tipo), [todas, tipo]);

  useEffect(() => {
    const anterior = document.title;
    document.title = tipo === "simulado" ? "Simulados" : "Baterias de questões";
    return () => {
      document.title = anterior;
    };
  }, [tipo]);

  const porBateria = useMemo(() => {
    const mapa = new Map<string, QuestaoDeBateria[]>();
    for (const q of situacao ?? []) {
      if (!q.bateria_id) continue;
      const lista = mapa.get(q.bateria_id) ?? [];
      lista.push(q);
      mapa.set(q.bateria_id, lista);
    }
    return mapa;
  }, [situacao]);

  if (carregandoBaterias || carregandoSituacao) return <FullScreenSpinner />;

  function voltar() {
    // Aba aberta direto aqui não tem histórico: tenta fechar a aba.
    if (window.history.length > 1) navigate(-1);
    else window.close();
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecalho titulo={secao.titulo} onVoltar={voltar}>
        {/* A outra seção (no celular as duas não estão no menu de baixo) */}
        <Link
          to={outra.base}
          className="ml-auto flex shrink-0 items-center gap-1.5 rounded-lg border border-line/60 px-2.5 py-1.5 text-xs font-medium text-dim transition-colors hover:border-line hover:bg-navy-700/60 hover:text-txt"
        >
          {secao.outra === "simulado" ? (
            <Flag className="size-3.5 text-gold" />
          ) : (
            <ListChecks className="size-3.5 text-gold" />
          )}
          {outra.titulo}
        </Link>
      </Cabecalho>
      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pb-24 pt-4 sm:px-6 sm:py-6">
        {!baterias.length ? (
          <EmptyState
            icon={tipo === "simulado" ? "🏁" : "📋"}
            title={tipo === "simulado" ? "Nenhum simulado ainda" : "Nenhuma bateria ainda"}
            message={
              tipo === "simulado"
                ? "Um simulado é a prova inteira, com todas as matérias na ordem dela, para resolver no papel e corrigir aqui pelo número."
                : "Uma bateria junta as questões de uma prova na ordem dela, para resolver no papel e corrigir aqui pelo número. Para criar, cole as questões do QConcursos no chat e peça para separar como bateria."
            }
          />
        ) : tipo === "bateria" ? (
          <BateriasPorMateria baterias={baterias} porBateria={porBateria} />
        ) : (
          <ul className="space-y-2.5">
            <ItemTodas questoes={baterias.flatMap((b) => porBateria.get(b.id) ?? [])} />
            {baterias.map((b) => (
              <ItemBateria
                key={b.id}
                bateria={b}
                base={secao.base}
                questoes={porBateria.get(b.id) ?? []}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

/** Chave do grupo das baterias sem uma matéria principal (ver `materiaDaBateria`). */
const VARIAS = "varias";

/**
 * As baterias divididas por matéria: as pílulas no topo escolhem uma (fica no endereço,
 * `?materia=`) e cada matéria abre com o nome e o placar somado das baterias dela.
 */
function BateriasPorMateria({
  baterias,
  porBateria,
}: {
  baterias: Bateria[];
  porBateria: ReadonlyMap<string, QuestaoDeBateria[]>;
}) {
  const [params, setParams] = useSearchParams();
  const { data: topicos, isLoading: carregandoTopicos } = useTopicos();
  const { data: materias, isLoading: carregandoMaterias } = useMaterias();

  // A matéria da bateria mais recente vem primeiro; as misturadas, por último.
  const grupos = useMemo(() => {
    const materiaDoTopico = new Map((topicos ?? []).map((t) => [t.id, t.materia_id]));
    const materiaPorId = new Map((materias ?? []).map((m) => [m.id, m]));
    const porMateria = agruparPor(
      baterias,
      (b) => materiaDaBateria(porBateria.get(b.id) ?? [], (q) => materiaDoTopico.get(q.topico_id)) ?? VARIAS
    );
    return [...porMateria]
      .map(([id, lista]) => {
        const m = materiaPorId.get(id);
        return {
          id,
          nome: m?.nome ?? "Várias matérias",
          curto: m ? nomeCurto(m.nome) : "Várias",
          icone: m?.icone ?? "📋",
          baterias: lista,
          questoes: lista.flatMap((b) => porBateria.get(b.id) ?? []),
        };
      })
      .sort((a, b) => Number(a.id === VARIAS) - Number(b.id === VARIAS));
  }, [baterias, porBateria, topicos, materias]);

  if (carregandoTopicos || carregandoMaterias) return <FullScreenSpinner />;

  const escolhido = grupos.find((g) => g.id === params.get("materia"));
  function escolher(id: string | null) {
    setParams(id ? { materia: id } : {}, { replace: true });
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="space-y-6">
      {grupos.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matéria">
          <PilulaMateria
            rotulo="Todas"
            titulo="Todas as matérias"
            questoes={grupos.flatMap((g) => g.questoes)}
            ativa={!escolhido}
            onClick={() => escolher(null)}
          />
          {grupos.map((g) => (
            <PilulaMateria
              key={g.id}
              rotulo={g.curto}
              titulo={g.nome}
              questoes={g.questoes}
              ativa={escolhido?.id === g.id}
              onClick={() => escolher(g.id)}
            />
          ))}
        </div>
      )}
      {(escolhido ? [escolhido] : grupos).map((g) => {
        const { respondidas, acertos, pct } = placarDe(g.questoes);
        return (
          <section key={g.id} aria-label={g.nome}>
            <div className="mb-2.5 flex items-baseline gap-3 px-1">
              <h2 className="min-w-0 flex-1 text-sm font-bold text-txt">
                {g.icone} {g.nome}
              </h2>
              <p className="shrink-0 text-xs tabular-nums text-dim">
                {g.baterias.length} {g.baterias.length === 1 ? "bateria" : "baterias"}
                {pct !== null && (
                  <span className={`ml-3 font-semibold ${corDesempenho(pct).texto}`}>
                    {acertos}/{respondidas} · {pct}%
                  </span>
                )}
              </p>
            </div>
            <ul className="space-y-2.5">
              {g.baterias.map((b) => (
                <ItemBateria key={b.id} bateria={b} base={SECAO.bateria.base} questoes={porBateria.get(b.id) ?? []} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** "Todas": abre as questões de todos os simulados juntas, com o filtro por matéria. */
function ItemTodas({ questoes }: { questoes: Parameters<typeof placarDe>[0] }) {
  const placar = placarDe(questoes);
  return (
    <li>
      <Link
        to="/simulados/todas"
        className="flex items-center gap-3 rounded-xl border border-gold/40 bg-gold/5 p-3.5 transition-colors hover:border-gold/60 hover:bg-gold/10"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gold">Todas</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dim">
            <span className="tabular-nums">
              {questoes.length} {questoes.length === 1 ? "questão" : "questões"}, com filtro por matéria
            </span>
            {placar.pct !== null && (
              <span className={`font-semibold tabular-nums ${corDesempenho(placar.pct).texto}`}>
                {placar.acertos} {placar.acertos === 1 ? "acerto" : "acertos"} · {placar.pct}%
              </span>
            )}
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-gold" />
      </Link>
    </li>
  );
}

function ItemBateria({
  bateria: b,
  base,
  questoes,
}: {
  bateria: Bateria;
  base: string;
  questoes: Parameters<typeof placarDe>[0];
}) {
  const placar = placarDe(questoes);
  const cor = placar.pct !== null ? corDesempenho(placar.pct) : null;
  const { search } = useLocation();
  return (
    <li>
      <Link
        to={`${base}/${b.id}`}
        state={{ filtro: search }}
        className="flex items-center gap-3 rounded-xl border border-line/50 bg-navy-900/40 p-3.5 transition-colors hover:border-line hover:bg-navy-800/60"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-txt">{b.nome}</p>
          {b.origem && <p className="mt-0.5 truncate text-[11px] text-mut">{b.origem}</p>}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dim">
            <span className="tabular-nums">
              {questoes.length} {questoes.length === 1 ? "questão" : "questões"}
            </span>
            <span className="tabular-nums">
              Corrigidas{" "}
              <strong className="text-txt">
                {placar.respondidas}/{questoes.length}
              </strong>
            </span>
            {placar.pct !== null && cor && (
              <span className={`font-semibold tabular-nums ${cor.texto}`}>
                {placar.acertos} {placar.acertos === 1 ? "acerto" : "acertos"} · {placar.pct}%
              </span>
            )}
            <span className="text-mut">criada em {fmtData(b.created_at.slice(0, 10))}</span>
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-mut" />
      </Link>
    </li>
  );
}

/** Uma bateria aberta: a correção pelo número da prova e a folha para imprimir. */
function BateriaAberta({ bateriaId, tipo }: { bateriaId: string; tipo: TipoBateria }) {
  const navigate = useNavigate();
  // aberta pelo fim de uma leitura da Lei seca: o voltar leva de novo para a lei
  const origem = useLocation().state as { daLei?: boolean; filtro?: string } | null;
  const veioDaLei = !!origem?.daLei;
  const { data: baterias, isLoading: carregandoBaterias } = useBaterias();
  const { data: questoes, isLoading: carregandoQuestoes } = useQuestoesDaBateria(bateriaId);
  const { data: topicos, isLoading: carregandoTopicos } = useTopicos();
  const { data: materias, isLoading: carregandoMaterias } = useMaterias();
  const bateria = baterias?.find((b) => b.id === bateriaId);

  const zerar = useZerarBateria();
  const excluir = useExcluirBateria();
  const [opcoes] = useOpcoesFolha();

  // Questão aberta pela grade de números: mostra só ela (null = placar + todas).
  const [foco, setFoco] = useState<string | null>(null);

  // Nome da aba; ao imprimir (ou salvar em PDF) vira o nome do arquivo.
  useEffect(() => {
    if (!bateria) return;
    const anterior = document.title;
    // O nome do simulado já começa com "Simulado".
    const naTela = bateria.tipo === "simulado" ? bateria.nome : `Bateria · ${bateria.nome}`;
    document.title = naTela;
    const antes = () => {
      document.title = bateria.tipo === "simulado" ? bateria.nome : `Bateria ${bateria.nome}`;
    };
    const depois = () => {
      document.title = naTela;
    };
    window.addEventListener("beforeprint", antes);
    window.addEventListener("afterprint", depois);
    return () => {
      window.removeEventListener("beforeprint", antes);
      window.removeEventListener("afterprint", depois);
      document.title = anterior;
    };
  }, [bateria]);

  const lista = useMemo(() => questoes ?? [], [questoes]);
  const topicoPorId = useMemo(() => new Map((topicos ?? []).map((t) => [t.id, t])), [topicos]);
  const materiaPorId = useMemo(() => new Map((materias ?? []).map((m) => [m.id, m])), [materias]);
  const numeroDe = useMemo(
    () => new Map(lista.map((q, i) => [q.id, q.bateria_numero ?? i + 1])),
    [lista]
  );

  const porId = useMemo(() => new Map(lista.map((q) => [q.id, q])), [lista]);

  // A folha segue a ordem da prova: um bloco por matéria seguida (numa bateria de
  // Português, um só), com a prova de origem como título.
  const folha = useMemo(() => {
    const out: MateriaImpressao[] = [];
    for (const q of lista) {
      const mId = topicoPorId.get(q.topico_id)?.materia_id ?? "";
      const ultimo = out[out.length - 1];
      if (ultimo && ultimo.materiaId === mId) {
        ultimo.assuntos[0].questoes.push(q);
        continue;
      }
      const m = materiaPorId.get(mId);
      out.push({
        materiaId: mId,
        nome: m?.nome ?? "Questões",
        icone: m?.icone ?? "📋",
        assuntos: [
          { topicoId: bateriaId, titulo: bateria?.origem ?? bateria?.nome ?? "", questoes: [q] },
        ],
      });
    }
    return out;
  }, [lista, topicoPorId, materiaPorId, bateria, bateriaId]);

  // Matérias na ordem da prova: num simulado, cada uma abre com uma etiqueta na grade
  // ("Português 60%"), para ver onde vai cada matéria e onde se perdeu ponto.
  const porMateria = useMemo(() => {
    const out: GrupoBateria[] = [];
    for (const q of lista) {
      const mId = topicoPorId.get(q.topico_id)?.materia_id ?? "";
      let g = out.find((x) => x.id === mId);
      if (!g) {
        const m = materiaPorId.get(mId);
        g = { id: mId, nome: m?.nome ?? "Questões", icone: m?.icone ?? "📋", ids: [] };
        out.push(g);
      }
      g.ids.push(q.id);
    }
    return out;
  }, [lista, topicoPorId, materiaPorId]);

  if (carregandoBaterias || carregandoQuestoes || carregandoTopicos || carregandoMaterias) {
    return <FullScreenSpinner />;
  }

  // Volta para a seção da prova (um simulado aberto por um link antigo de /baterias vai para /simulados).
  const secao = SECAO[bateria?.tipo ?? tipo];
  // Aberta pela lista filtrada por matéria, volta para ela com o mesmo filtro.
  const enderecoLista = `${secao.base}${origem?.filtro ?? ""}`;
  const irParaLista = () => (veioDaLei ? navigate(-1) : navigate(enderecoLista));

  if (!bateria) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Cabecalho titulo={secao.titulo} onVoltar={irParaLista} />
        <main className="mx-auto w-full max-w-3xl flex-1 px-3 pt-4 sm:px-6 sm:py-6">
          <EmptyState
            icon="📋"
            title="Bateria não encontrada"
            message="Ela pode ter sido apagada. As questões continuam no caderno de cada assunto."
            action={
              <Link to={secao.base} className="text-sm font-semibold text-gold hover:underline">
                Ver a lista
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  function erro(err: unknown) {
    toast.error(err instanceof Error ? err.message : String(err));
  }

  function zerarRespostas() {
    if (!window.confirm(`Apagar as respostas das ${lista.length} questões para resolver a bateria de novo?`)) return;
    zerar.mutate(bateriaId, {
      onSuccess: () => toast.success("Respostas zeradas — a bateria está pronta para resolver de novo"),
      onError: erro,
    });
  }

  function apagarBateria() {
    if (
      !window.confirm(
        `Apagar a bateria “${bateria!.nome}”? As questões continuam no caderno de cada assunto.`
      )
    )
      return;
    excluir.mutate(bateriaId, {
      onSuccess: () => {
        toast.success("Bateria apagada");
        navigate(enderecoLista);
      },
      onError: erro,
    });
  }

  const placar = placarDe(lista);
  const questaoFoco = foco ? lista.find((q) => q.id === foco) : undefined;
  const cor = placar.pct !== null ? corDesempenho(placar.pct) : null;

  return (
    <div className="flex min-h-dvh flex-col print:block print:min-h-0">
      <GrifosLayer />
      <Cabecalho titulo={bateria.nome} onVoltar={irParaLista}>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <TemporizadorQuestao />
          <Button
            size="sm"
            className="shrink-0"
            onClick={() => window.print()}
            disabled={lista.length === 0}
            title="Imprimir (ou salvar em PDF) a bateria, só com as questões"
          >
            <Printer className="size-4" />
            Imprimir
          </Button>
        </div>
      </Cabecalho>

      <div className="flex-1">
        <main className="mx-auto w-full max-w-3xl space-y-4 px-3 pb-24 pt-4 sm:px-6 sm:py-6 print:hidden">
          {lista.length > 0 && (
            <GradeBateria
              lista={lista}
              numeroDe={numeroDe}
              grupos={porMateria}
              atual={questaoFoco?.id ?? null}
              onSelecionar={(id) => {
                setFoco(id);
                rolarAteQuestao(id);
              }}
            />
          )}

          {!questaoFoco && (
            <>
          {bateria.origem && <p className="text-xs text-mut">{bateria.origem}</p>}

          {/* Placar da correção */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line/50 bg-navy-900/60 px-3 py-2.5">
            <span className="text-xs text-dim">
              Corrigidas{" "}
              <strong className="tabular-nums text-txt">
                {placar.respondidas}/{lista.length}
              </strong>
            </span>
            {placar.pct !== null && cor && (
              <span className={`text-xs font-semibold tabular-nums ${cor.texto}`}>
                {placar.acertos} {placar.acertos === 1 ? "acerto" : "acertos"} · {placar.pct}%
              </span>
            )}
            <div className="ml-auto">
              <MenuMais
                itens={[
                  {
                    icone: <RotateCcw className="size-3.5" />,
                    label: "Zerar respostas",
                    onClick: zerarRespostas,
                  },
                  {
                    icone: <Trash2 className="size-3.5" />,
                    label: bateria.tipo === "simulado" ? "Apagar simulado" : "Apagar bateria",
                    onClick: apagarBateria,
                    danger: true,
                  },
                ]}
              />
            </div>
          </div>

            </>
          )}

          {lista.length === 0 ? (
            <p className="py-8 text-center text-sm text-mut">Esta bateria está vazia.</p>
          ) : (
            <ListaQuestoes
              ids={questaoFoco ? [questaoFoco.id] : lista.map((q) => q.id)}
              porId={porId}
              numeroDe={numeroDe}
              topicoPorId={topicoPorId}
              materiaPorId={materiaPorId}
            />
          )}
        </main>

        {/* A folha: só aparece ao imprimir, com as opções (colunas, letra) da seção Impressão */}
        <div className="hidden print:block">
          <FolhaImpressao
            materias={folha}
            numeroDe={numeroDe}
            opcoes={opcoes}
            concurso={bateria.nome}
          />
        </div>
      </div>

      <div className="print:hidden">
        <ResumoRapido />
      </div>
    </div>
  );
}
