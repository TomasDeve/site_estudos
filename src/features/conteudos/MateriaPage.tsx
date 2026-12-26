import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ArrowLeft, BookOpen, Calculator, GripVertical, Plus, Scale, Sparkles, Target, Unlink } from "lucide-react";
import { toast } from "sonner";
import { useConcursoAtual } from "@/layouts/ConcursoLayout";
import { etiquetaDeConcursoParado, etiquetaDoProprioConcurso, nomeDaArea } from "@/lib/concursoInfo";
import { useCadernosNoSite } from "@/api/cadernoLeitor";
import { useMateriasComLei } from "@/api/leiSeca";
import { useCadernos } from "@/api/cadernos";
import { useConcursos } from "@/api/concursos";
import {
  useConcursoMaterias,
  useDesvincularMateria,
  useMaterias,
  useRiscarTopico,
  useSetTopicosIncluidos,
} from "@/api/materias";
import { useCriarTopico, useReordenarTopicos, useTopicos } from "@/api/topicos";
import { useTopicoLinks } from "@/api/topicoLinks";
import { useTopicoTextos, type TextoMeta } from "@/api/topicoTextos";
import { useQuestoesResumo, type QuestaoResumo } from "@/api/topicoQuestoes";
import { estaResolvida } from "./questaoModelo";
import { useQuestaoLogsPorMateria, useQuestaoLogsPorTopico } from "@/api/questaoLogs";
import { useRedacoes } from "@/api/redacoes";
import { ordenarTopicosDoVinculo, topicosDoConcurso } from "@/lib/progresso";
import type { QuestaoLog, TopicoLink } from "@/types/db";
import { Card, CardBody } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";
import { FullScreenSpinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TopicoRow } from "./TopicoRow";
import { MateriaEstudo } from "./MateriaEstudo";
import { ResumosDaMateriaModal } from "./ResumosDaMateriaModal";
import { RedacoesPanel } from "./RedacoesPanel";
import { INFO_CONCURSOS } from "@/features/informacoes/infoConcursos";
import { STATUS_INFO } from "./statusInfo";
import { corDesempenho, desempenhoGeral, desempenhoRecente } from "./desempenho";
import { DesempenhoRecenteChip } from "./DesempenhoRecenteChip";
import { placar24h, Ultimas24hChip } from "./Ultimas24hChip";

export function MateriaPage() {
  const concurso = useConcursoAtual();
  const { materiaId } = useParams();
  const navigate = useNavigate();

  const { data: materias, isLoading: l1 } = useMaterias();
  const { data: vinculos, isLoading: l2 } = useConcursoMaterias();
  const { data: topicos, isLoading: l3 } = useTopicos();
  const { data: links, isLoading: l4 } = useTopicoLinks();
  const { data: textos } = useTopicoTextos();
  const { data: logs } = useQuestaoLogsPorTopico();
  const { data: logsMateria } = useQuestaoLogsPorMateria(materiaId);
  const { data: redacoes } = useRedacoes();
  const { data: concursos } = useConcursos();
  const { data: cadernos } = useCadernos();
  const { data: cadernosNoSite } = useCadernosNoSite();
  const { data: comLei } = useMateriasComLei();

  const criarTopico = useCriarTopico();
  const reordenarTopicos = useReordenarTopicos();
  const setTopicosIncluidos = useSetTopicosIncluidos();
  const desvincular = useDesvincularMateria();
  const riscarTopico = useRiscarTopico();

  const sensors = useSensors(
    // distância de ativação: um clique curto na alça não conta como arraste
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const [novoTopico, setNovoTopico] = useState("");
  const [adicionando, setAdicionando] = useState(false);
  const [confirmarRemocao, setConfirmarRemocao] = useState(false);
  const [modalResumos, setModalResumos] = useState(false);

  const irPara = `/concurso/${concurso.id}/conteudos`;

  // Matérias deste concurso, na ordem do edital (para navegar entre elas).
  const meusVinculos = useMemo(
    () =>
      (vinculos ?? [])
        .filter((v) => v.concurso_id === concurso.id)
        .sort((a, b) => a.ordem - b.ordem),
    [vinculos, concurso.id]
  );
  const idx = meusVinculos.findIndex((v) => v.materia_id === materiaId);
  const vinculo = idx >= 0 ? meusVinculos[idx] : undefined;
  const materia = (materias ?? []).find((m) => m.id === materiaId);

  // Assuntos deste concurso (recorte do edital), na ordem do recorte.
  const meusTopicos = useMemo(() => {
    const doConcurso = topicosDoConcurso(topicos ?? [], concurso, vinculos ?? []).filter(
      (t) => t.materia_id === materiaId
    );
    return ordenarTopicosDoVinculo(doConcurso, vinculo?.topicos_incluidos);
  }, [topicos, materiaId, concurso, vinculos, vinculo?.topicos_incluidos]);
  // Questões (só as colunas leves) dos assuntos desta matéria.
  const idsDosTopicos = useMemo(() => meusTopicos.map((t) => t.id), [meusTopicos]);
  const { data: questoes } = useQuestoesResumo(idsDosTopicos);
  const temRecorte = !!vinculo?.topicos_incluidos;
  const linksPorTopico = useMemo(() => {
    const mapa = new Map<string, TopicoLink[]>();
    for (const l of links ?? []) {
      const arr = mapa.get(l.topico_id) ?? [];
      arr.push(l);
      mapa.set(l.topico_id, arr);
    }
    return mapa;
  }, [links]);
  const textosPorTopico = useMemo(() => {
    const mapa = new Map<string, TextoMeta[]>();
    for (const t of textos ?? []) {
      if (!t.topico_id) continue; // textos gerais da matéria não entram por tópico
      const arr = mapa.get(t.topico_id) ?? [];
      arr.push(t);
      mapa.set(t.topico_id, arr);
    }
    return mapa;
  }, [textos]);
  const questoesPorTopico = useMemo(() => {
    const mapa = new Map<string, QuestaoResumo[]>();
    for (const q of questoes ?? []) {
      const arr = mapa.get(q.topico_id) ?? [];
      arr.push(q);
      mapa.set(q.topico_id, arr);
    }
    return mapa;
  }, [questoes]);
  const logsPorTopico = useMemo(() => {
    const mapa = new Map<string, QuestaoLog[]>();
    for (const l of logs ?? []) {
      if (!l.topico_id) continue;
      const arr = mapa.get(l.topico_id) ?? [];
      arr.push(l);
      mapa.set(l.topico_id, arr);
    }
    return mapa;
  }, [logs]);

  // Todos os registros da matéria: os avulsos (sem assunto, do antigo registro
  // manual) + os dos seus assuntos. Base do desempenho acumulado e da janela das
  // últimas questões.
  const logsDaMateria = useMemo(() => {
    const ids = new Set(meusTopicos.map((t) => t.id));
    const dosTopicos = (logs ?? []).filter((l) => l.topico_id && ids.has(l.topico_id));
    return [...(logsMateria ?? []), ...dosTopicos];
  }, [logs, logsMateria, meusTopicos]);

  // Desempenho em questões acumulado da matéria (tópicos + registros avulsos).
  const desempenho = useMemo(() => desempenhoGeral(logsDaMateria), [logsDaMateria]);

  if (l1 || l2 || l3 || l4) return <FullScreenSpinner />;

  if (!materia || !vinculo) {
    return (
      <EmptyState
        icon="🔍"
        title="Matéria não encontrada neste concurso"
        message="Ela pode ter sido removida do concurso."
        action={
          <Link to={irPara} className="text-sm font-semibold text-gold hover:underline">
            ← Voltar para Conteúdos
          </Link>
        }
      />
    );
  }

  // Assuntos riscados neste concurso: seguem visíveis (riscados), mas ficam fora
  // da conta de progresso — como se não estivessem no edital.
  const topicosRiscados = new Set(vinculo.topicos_riscados ?? []);
  const contaveis = meusTopicos.filter((t) => !topicosRiscados.has(t.id));

  // Assuntos desta matéria com ao menos um texto/resumo salvo — habilita e conta
  // o botão "Resumos dos assuntos".
  const assuntosComResumo = meusTopicos.filter(
    (t) => (textosPorTopico.get(t.id) ?? []).length > 0
  ).length;

  const concluidos = contaveis.filter((t) => t.status === "concluido").length;
  const pct = contaveis.length === 0 ? 0 : Math.round((concluidos / contaveis.length) * 100);
  const cor = desempenho.pct !== null ? corDesempenho(desempenho.pct) : null;
  // Se o chip das "Últimas N" vai aparecer — para não deixar a linha de chips
  // vazia quando não há desempenho recente com o que comparar.
  const recente = desempenhoRecente(logsDaMateria);
  const temChipRecente = recente.vale && recente.pct !== null;
  // Questões do site dos assuntos desta matéria — base do chip "Últimas 24h".
  const questoesDaMateria = meusTopicos.flatMap((t) => questoesPorTopico.get(t.id) ?? []);
  const tem24h = placar24h(questoesDaMateria).total > 0;

  // Questões por IA da matéria inteira (todos os assuntos) — alimentam o modo
  // misturado, do jeito que caem na prova. Só contam as ainda não arquivadas.
  const idsTopicos = new Set(meusTopicos.map((t) => t.id));
  const questoesIA = (questoes ?? []).filter(
    (q) => idsTopicos.has(q.topico_id) && q.status !== "arquivada"
  );
  const pendentesIA = questoesIA.filter((q) => !estaResolvida(q)).length;

  // Etiquetas "COMUM X": some a do próprio concurso e a de concurso pausado/arquivado.
  const etiquetaVisivel = (tag: string) =>
    !etiquetaDoProprioConcurso(tag, concurso.slug) && !etiquetaDeConcursoParado(tag, concursos ?? []);

  // Caderno desta matéria que já dá para ler no site (inteiro ou só alguns assuntos).
  const cadernoNoSite = (cadernos ?? []).find(
    (c) => c.concurso_id === concurso.id && c.materia_id === materia.id && cadernosNoSite?.has(c.id)
  );

  const partesDoCaderno = (cadernoNoSite && cadernosNoSite?.get(cadernoNoSite.id)) || [];

  const temLei = !!comLei?.has(materia.id);

  const ehRedacao = materia.tipo === "redacao";
  const redacoesDaMateria = (redacoes ?? []).filter(
    (r) => r.materia_id === materia.id && r.concurso_id === concurso.id
  );

  function onReordenarTopico(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const de = meusTopicos.findIndex((t) => t.id === active.id);
    const para = meusTopicos.findIndex((t) => t.id === over.id);
    if (de < 0 || para < 0) return;
    const novaOrdem = arrayMove(meusTopicos, de, para);
    if (temRecorte && vinculo) {
      // Concurso com recorte: reordena só a ordem deste concurso (não mexe nos outros).
      setTopicosIncluidos.mutate({ id: vinculo.id, topicos_incluidos: novaOrdem.map((t) => t.id) });
    } else {
      reordenarTopicos.mutate(novaOrdem);
    }
  }

  async function onAddTopico(e: FormEvent) {
    e.preventDefault();
    const titulo = novoTopico.trim();
    if (!titulo) return;
    try {
      const todosDaMateria = (topicos ?? []).filter((t) => t.materia_id === materia!.id);
      const maiorOrdem = todosDaMateria.reduce((m, t) => Math.max(m, t.ordem), -1);
      const novo = await criarTopico.mutateAsync({
        materia_id: materia!.id,
        titulo,
        ordem: maiorOrdem + 1,
        nucleo_comum: concurso.somente_nucleo,
      });
      // Concurso com recorte: o assunto novo já entra neste concurso (senão sumiria da tela).
      if (temRecorte && vinculo && novo) {
        await setTopicosIncluidos.mutateAsync({
          id: vinculo.id,
          topicos_incluidos: [...(vinculo.topicos_incluidos ?? []), novo.id],
        });
      }
      setNovoTopico("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
    }
  }

  // Legenda dos status dos assuntos, na linha do título "Tópicos do edital".
  const legendaStatus = (
    <div className="ml-auto flex shrink-0 items-center gap-2.5 text-[11px] text-mut">
      {Object.entries(STATUS_INFO).map(([k, v]) => (
        <span key={k} className="flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-full border"
            style={{
              borderColor: v.cor,
              background: k === "nao_estudado" ? "transparent" : v.cor,
            }}
          />
          <span className="max-sm:hidden">{v.label}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="space-y-5">
      <Link
        to={irPara}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-mut transition-colors hover:text-gold"
      >
        <ArrowLeft className="size-3.5" /> Conteúdos
      </Link>

      {/* Cabeçalho imersivo da matéria */}
      <Card
        className="overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(70% 140% at 100% 0%, ${concurso.cor}1c, transparent 60%)`,
        }}
      >
        <CardBody>
          {/* No celular os botões descem para uma linha própria, abaixo do título
              (lado a lado eles espremiam o nome e vazavam da tela). */}
          <div className="flex flex-wrap items-start gap-x-4 gap-y-3.5">
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-xl text-2xl sm:size-14 sm:rounded-2xl sm:text-3xl"
              style={{
                background: `linear-gradient(135deg, ${concurso.cor}33, ${concurso.cor}0d)`,
                boxShadow: `inset 0 0 0 1px ${concurso.cor}30`,
              }}
            >
              {materia.icone}
            </span>
            <div className="min-w-0 flex-[1_1_12rem]">
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-xl font-extrabold leading-tight tracking-tight sm:text-2xl ${
                    vinculo.riscada ? "text-mut line-through decoration-red/50" : "text-txt"
                  }`}
                >
                  {materia.nome}
                </h1>
                {vinculo.riscada && (
                  <span className="rounded-full bg-red/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red">
                    Riscada
                  </span>
                )}
                <span className="whitespace-nowrap rounded-full bg-navy-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-dim">
                  {nomeDaArea(concurso, vinculo.area)}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {/* Progresso dos assuntos concluídos */}
                <div className="flex items-center gap-3">
                  <ProgressBar value={pct} color={concurso.cor} size="md" className="flex-1" />
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-dim">
                    {concluidos}/{contaveis.length} · {pct}%
                  </span>
                </div>

                {/* Desempenho em questões: geral + tendência recente, lado a lado */}
                {(desempenho.pct !== null || temChipRecente || tem24h) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {desempenho.pct !== null && cor && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${cor.texto} ${cor.fundo}`}
                        title={`${desempenho.acertos}/${desempenho.total} questões registradas nos tópicos`}
                      >
                        <Target className="size-3.5" /> {desempenho.pct}% em questões
                        <span className="font-normal text-mut">
                          ({desempenho.acertos}/{desempenho.total})
                        </span>
                      </span>
                    )}
                    <DesempenhoRecenteChip logs={logsDaMateria} />
                    <Ultimas24hChip questoes={questoesDaMateria} />
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 max-sm:w-full sm:shrink-0 sm:justify-end">
              {cadernoNoSite && (
                <Link
                  to={`/concurso/${concurso.id}/cadernos/${cadernoNoSite.id}`}
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue/40 bg-blue/10 px-3 text-sm font-semibold text-blue transition-colors hover:bg-blue/15 max-sm:h-10 max-sm:flex-1"
                  title="Ler, grifar e responder o caderno desta matéria no site"
                >
                  <BookOpen className="size-3.5" /> Abrir caderno
                </Link>
              )}
              {temLei && (
                <Link
                  to={`/concurso/${concurso.id}/lei-seca?m=${materia.id}`}
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue/40 bg-blue/10 px-3 text-sm font-semibold text-blue transition-colors hover:bg-blue/15 max-sm:h-10 max-sm:flex-1"
                  title="Ler e grifar os textos de lei desta matéria"
                >
                  <Scale className="size-3.5" /> Lei seca
                </Link>
              )}
              {!ehRedacao && questoesIA.length > 0 && (
                <a
                  href={`/questoes/materia/${materia.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-sm font-semibold transition-colors max-sm:h-10 max-sm:flex-1 ${
                    pendentesIA > 0
                      ? "border-gold/40 bg-gold/10 text-gold hover:border-gold/60 hover:bg-gold/15"
                      : "border-green/40 bg-green/10 text-green hover:bg-green/15"
                  }`}
                  title="Abre um caderno com as questões da IA desta matéria, misturando todos os assuntos (nova aba)"
                >
                  <Sparkles className="size-3.5" />
                  <span className="max-sm:hidden">Resolver</span> Questões (
                  {pendentesIA > 0 ? pendentesIA : questoesIA.length})
                </a>
              )}
              {/* Contabilidade: atalho para o laboratório de lançamentos (no celular, é a porta de entrada) */}
              {materia.slug === "conta" && (
                <a
                  href="/contabilidade"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue/40 bg-blue/10 px-3 text-sm font-semibold text-blue transition-colors hover:bg-blue/15 max-sm:h-10 max-sm:flex-1"
                  title="Laboratório de lançamentos: lança e vê o efeito no balanço, no balancete e na DRE (nova aba)"
                >
                  <Calculator className="size-3.5" /> Na prática
                </a>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Recado de estudo da matéria: primeira coisa que se lê ao abrir */}
      <MateriaEstudo materia={materia} />

      {/* Redação: as notas dos treinos */}
      {ehRedacao && (
        <RedacoesPanel
          concursoId={concurso.id}
          materiaId={materia.id}
          cor={concurso.cor}
          vinculo={vinculo}
          redacoes={redacoesDaMateria}
          regra={INFO_CONCURSOS[concurso.slug]?.redacao}
        />
      )}

      {/* Tópicos da matéria */}
      <Card>
        <CardBody>
          {/* Cabeçalho dos tópicos: título, "Ver resumos" e a legenda de status */}
          <div className="mb-3 border-b border-line/30 pb-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-txt">Tópicos do edital</h2>
                {assuntosComResumo > 0 && (
                  <button
                    onClick={() => setModalResumos(true)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line/60 px-2 py-1 text-[11px] text-mut transition-colors hover:border-line hover:text-gold"
                    title="Ver, num lugar só, os resumos de todos os assuntos desta matéria (ótimo para transformar em cards no Anki)"
                  >
                    <BookOpen className="size-3.5" />
                    <span className="max-sm:hidden">Ver resumos</span>
                    <span className="rounded-full bg-gold/15 px-1.5 font-semibold tabular-nums text-gold">
                      {assuntosComResumo}
                    </span>
                  </button>
                )}
              </div>

              {legendaStatus}
            </div>
          </div>

          {meusTopicos.length === 0 ? (
            <p className="py-4 text-center text-sm text-mut">
              Nenhum tópico ainda. Adicione o primeiro abaixo.
            </p>
          ) : (
            <>
              {meusTopicos.length > 1 && (
                <p className="mb-1.5 flex items-center gap-1 text-[11px] text-mut">
                  <GripVertical className="size-3" /> Arraste pela alça para organizar os assuntos na
                  ordem que quiser.
                </p>
              )}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                onDragEnd={onReordenarTopico}
              >
                <SortableContext
                  items={meusTopicos.map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="mt-1">
                    {meusTopicos.map((t, i) => (
                      <TopicoRow
                        key={t.id}
                        topico={t}
                        links={linksPorTopico.get(t.id) ?? []}
                        logs={logsPorTopico.get(t.id) ?? []}
                        textos={textosPorTopico.get(t.id) ?? []}
                        questoes={questoesPorTopico.get(t.id) ?? []}
                        isLast={i === meusTopicos.length - 1}
                        etiquetaVisivel={etiquetaVisivel}
                        riscado={topicosRiscados.has(t.id)}
                        noCaderno={
                          cadernoNoSite && {
                            base: `/concurso/${concurso.id}/cadernos/${cadernoNoSite.id}`,
                            partes: partesDoCaderno.filter((p) => p.topico_id === t.id),
                          }
                        }
                        onToggleRiscar={() =>
                          riscarTopico.mutate({
                            vinculoId: vinculo.id,
                            topicoId: t.id,
                            riscar: !topicosRiscados.has(t.id),
                          })
                        }
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            </>
          )}

          <div className="mt-3 border-t border-line/30 pt-3">
            {adicionando ? (
              <form onSubmit={onAddTopico} className="flex items-center gap-2">
                <Input
                  autoFocus
                  placeholder="Título do novo tópico"
                  value={novoTopico}
                  onChange={(e) => setNovoTopico(e.target.value)}
                  className="!h-9 flex-1 !text-sm"
                />
                <Button size="sm" type="submit" variant="secondary" loading={criarTopico.isPending}>
                  Adicionar
                </Button>
                <Button size="sm" type="button" variant="ghost" onClick={() => setAdicionando(false)}>
                  Cancelar
                </Button>
              </form>
            ) : (
              <button
                onClick={() => setAdicionando(true)}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-dim transition-colors hover:text-gold"
              >
                <Plus className="size-3.5" /> Novo tópico
              </button>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Remover a matéria do concurso */}
      <div className="flex justify-end">
        <button
          onClick={() => setConfirmarRemocao(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-mut transition-colors hover:text-red"
          title="Remove a matéria deste concurso (o progresso fica guardado no catálogo)"
        >
          <Unlink className="size-3.5" /> Remover do concurso
        </button>
      </div>

      <ResumosDaMateriaModal
        open={modalResumos}
        onClose={() => setModalResumos(false)}
        materiaId={materia.id}
        materiaNome={materia.nome}
        topicos={meusTopicos.filter((t) => (textosPorTopico.get(t.id) ?? []).length > 0)}
      />

      <ConfirmDialog
        open={confirmarRemocao}
        onClose={() => setConfirmarRemocao(false)}
        onConfirm={() => {
          desvincular.mutate(vinculo.id);
          setConfirmarRemocao(false);
          navigate(irPara);
        }}
        title="Remover matéria do concurso?"
        message={`"${materia.nome}" sai deste concurso, mas a matéria e o progresso dos tópicos continuam no catálogo (e em outros concursos que a usam).`}
        confirmLabel="Remover"
        danger
      />
    </div>
  );
}
