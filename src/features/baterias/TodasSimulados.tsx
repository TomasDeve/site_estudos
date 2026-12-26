import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { Bateria, Materia, Topico } from "@/types/db";
import { useBaterias, useSituacaoBaterias, type QuestaoDeBateria } from "@/api/baterias";
import { useQuestoesEmLotes } from "@/api/topicoQuestoes";
import { useTopicos } from "@/api/topicos";
import { useMaterias } from "@/api/materias";
import { EmptyState } from "@/components/EmptyState";
import { FullScreenSpinner } from "@/components/Spinner";
import { corDesempenho } from "@/features/conteudos/desempenho";
import { GrifosLayer } from "@/features/conteudos/grifos";
import { MostrarMais } from "@/features/conteudos/MostrarMais";
import { ResumoRapido } from "@/features/conteudos/ResumoRapido";
import { Cabecalho } from "./Cabecalho";
import { GradeBateria, nomeCurto, rolarAteQuestao, type GrupoBateria } from "./GradeBateria";
import { ListaQuestoes } from "./ListaQuestoes";
import { placarDe } from "./placar";
import { agruparPor, nomeCurtoSimulado, questoesDosSimulados } from "./todas";

/** Quantas questões entram por vez na lista (chegar ao fim traz mais). */
const POR_VEZ = 20;

/**
 * Simulados › Todas: as questões de todos os simulados juntas. Escolhida a matéria (fica
 * no endereço, `?materia=`), aparecem o desempenho nela, a grade de números separada por
 * simulado (a mesma da prova, com o % de cada um) e as questões para olhar uma a uma.
 */
export function TodasSimulados() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: baterias, isLoading: carregandoBaterias } = useBaterias();
  const { data: situacao, isLoading: carregandoSituacao } = useSituacaoBaterias();
  const { data: topicos, isLoading: carregandoTopicos } = useTopicos();
  const { data: materias, isLoading: carregandoMaterias } = useMaterias();

  const topicoPorId = useMemo(() => new Map((topicos ?? []).map((t) => [t.id, t])), [topicos]);
  const materiaPorId = useMemo(() => new Map((materias ?? []).map((m) => [m.id, m])), [materias]);
  const todas = useMemo(
    () => questoesDosSimulados(baterias ?? [], situacao ?? []),
    [baterias, situacao]
  );
  // As matérias na ordem da prova mais recente.
  const porMateria = useMemo(
    () => agruparPor(todas, (q) => topicoPorId.get(q.topico_id)?.materia_id ?? ""),
    [todas, topicoPorId]
  );

  const pedida = params.get("materia");
  const materiaId = pedida && porMateria.has(pedida) ? pedida : null;
  const materia = materiaId ? materiaPorId.get(materiaId) : undefined;

  useEffect(() => {
    const anterior = document.title;
    document.title = materia ? `Simulados · ${nomeCurto(materia.nome)}` : "Simulados · Todas";
    return () => {
      document.title = anterior;
    };
  }, [materia]);

  if (carregandoBaterias || carregandoSituacao || carregandoTopicos || carregandoMaterias) {
    return <FullScreenSpinner />;
  }

  function escolher(id: string | null) {
    setParams(id ? { materia: id } : {}, { replace: true });
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <GrifosLayer />
      <Cabecalho titulo="Simulados · Todas as questões" onVoltar={() => navigate("/simulados")} />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-3 pb-24 pt-4 sm:px-6 sm:py-6">
        {todas.length === 0 ? (
          <EmptyState
            icon="🏁"
            title="Nenhuma questão de simulado ainda"
            message="Quando houver um simulado, as questões dele aparecem aqui, com o filtro por matéria."
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matéria">
              <PilulaMateria
                rotulo="Todas"
                titulo="Todas as matérias"
                questoes={todas}
                ativa={materiaId === null}
                onClick={() => escolher(null)}
              />
              {[...porMateria].map(([id, questoes]) => {
                const nome = materiaPorId.get(id)?.nome ?? "Outras";
                return (
                  <PilulaMateria
                    key={id}
                    rotulo={nomeCurto(nome)}
                    titulo={nome}
                    questoes={questoes}
                    ativa={materiaId === id}
                    onClick={() => escolher(id)}
                  />
                );
              })}
            </div>
            {/* `key`: trocar de matéria fecha a questão aberta e recomeça a lista */}
            <Selecao
              key={materiaId ?? "todas"}
              questoes={materiaId ? porMateria.get(materiaId)! : todas}
              materia={materia}
              comGrade={materiaId !== null}
              baterias={baterias ?? []}
              topicoPorId={topicoPorId}
              materiaPorId={materiaPorId}
            />
          </>
        )}
      </main>
      <ResumoRapido />
    </div>
  );
}

/** "( Português 71% )": escolhe a matéria, já com o % de acerto na cor do desempenho. */
function PilulaMateria({
  rotulo,
  titulo,
  questoes,
  ativa,
  onClick,
}: {
  rotulo: string;
  titulo: string;
  questoes: QuestaoDeBateria[];
  ativa: boolean;
  onClick: () => void;
}) {
  const { pct } = placarDe(questoes);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativa}
      title={`${titulo} · ${questoes.length} ${questoes.length === 1 ? "questão" : "questões"}`}
      className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
        ativa
          ? "border-gold/50 bg-gold/15 text-gold"
          : "border-line/60 text-dim hover:border-line hover:bg-navy-700/60 hover:text-txt"
      }`}
    >
      {rotulo}
      {pct !== null && <span className={`tabular-nums ${corDesempenho(pct).texto}`}>{pct}%</span>}
    </button>
  );
}

function Selecao({
  questoes,
  materia,
  comGrade,
  baterias,
  topicoPorId,
  materiaPorId,
}: {
  questoes: QuestaoDeBateria[];
  /** Ausente em "Todas". */
  materia: Materia | undefined;
  /** Só com a matéria escolhida: em "Todas" seriam centenas de números. */
  comGrade: boolean;
  baterias: Bateria[];
  topicoPorId: ReadonlyMap<string, Topico>;
  materiaPorId: ReadonlyMap<string, Materia>;
}) {
  // Questão aberta pela grade de números: mostra só ela (null = todas).
  const [foco, setFoco] = useState<string | null>(null);
  const [limite, setLimite] = useState(POR_VEZ);
  const mais = useCallback(() => setLimite((l) => l + POR_VEZ), []);

  const porSimulado = useMemo(() => agruparPor(questoes, (q) => q.bateria_id ?? ""), [questoes]);
  const numeroDe = useMemo(
    () => new Map(questoes.map((q, i) => [q.id, q.bateria_numero ?? i + 1])),
    [questoes]
  );
  const grupos = useMemo<GrupoBateria[]>(
    () =>
      [...porSimulado].map(([id, qs]) => ({
        id,
        nome: nomeCurtoSimulado(baterias.find((b) => b.id === id)?.nome ?? "Simulado"),
        icone: "🏁",
        ids: qs.map((q) => q.id),
      })),
    [porSimulado, baterias]
  );

  const ids = foco ? [foco] : questoes.slice(0, limite).map((q) => q.id);
  // O conteúdo vem um lote por simulado (as questões do mesmo texto chegam juntas). Com a
  // matéria escolhida vêm todos, para qualquer número da grade abrir na hora; em "Todas",
  // só os que estão na tela, para não baixar as centenas de uma vez.
  const naTela = new Set(ids);
  const lotes = grupos
    .filter((g) => comGrade || g.ids.some((id) => naTela.has(id)))
    .map((g) => g.ids);
  const { porId, falhou } = useQuestoesEmLotes(lotes);

  const restantes = foco ? 0 : questoes.length - ids.length;

  return (
    <>
      <Desempenho questoes={questoes} materia={materia} />
      {comGrade && (
        <GradeBateria
          lista={questoes}
          numeroDe={numeroDe}
          grupos={grupos}
          atual={foco}
          onSelecionar={(id) => {
            setFoco(id);
            rolarAteQuestao(id);
          }}
        />
      )}
      <ListaQuestoes
        ids={ids}
        porId={porId}
        numeroDe={numeroDe}
        topicoPorId={topicoPorId}
        materiaPorId={materiaPorId}
        falhou={falhou}
      />
      {restantes > 0 && <MostrarMais restantes={restantes} porVez={POR_VEZ} onMais={mais} />}
    </>
  );
}

/** O desempenho na matéria escolhida (ou em tudo), somando os simulados. */
function Desempenho({
  questoes,
  materia,
}: {
  questoes: QuestaoDeBateria[];
  materia: Materia | undefined;
}) {
  const { respondidas, acertos, pct } = placarDe(questoes);
  const erros = respondidas - acertos;
  const faltam = questoes.length - respondidas;
  const cor = pct !== null ? corDesempenho(pct) : null;
  return (
    <section
      aria-label="Desempenho"
      className="flex items-center gap-3 rounded-xl border border-line/50 bg-navy-900/60 px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold leading-snug text-txt">
          {materia ? `${materia.icone} ${materia.nome}` : "Todas as matérias"}
        </h2>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs tabular-nums text-dim">
          <span>
            {questoes.length} {questoes.length === 1 ? "questão" : "questões"}
          </span>
          {respondidas > 0 && (
            <>
              <span className="text-green">
                {acertos} {acertos === 1 ? "certa" : "certas"}
              </span>
              <span className="text-red">
                {erros} {erros === 1 ? "errada" : "erradas"}
              </span>
            </>
          )}
          {faltam > 0 && <span>{faltam} sem responder</span>}
        </p>
      </div>
      {pct !== null && cor && (
        <p className={`shrink-0 text-3xl font-bold tabular-nums ${cor.texto}`}>{pct}%</p>
      )}
    </section>
  );
}
