import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Materia, Topico, TopicoQuestao } from "@/types/db";
import {
  useMarcarCardAnkiQuestao,
  useMarcarRefazer,
  useQuestoesPorIds,
  useResponderQuestao,
  useSalvarGrifos,
} from "@/api/topicoQuestoes";
import { useResumosDeQuestoes, useTopicosComLei } from "@/api/topicoTextos";
import { useRegistrarClique } from "@/api/questaoLogs";
import { hojeISO } from "@/lib/dates";
import { Spinner } from "@/components/Spinner";
import {
  comCampoAtualizado,
  alternativasRiscadas,
  comAlternativasRiscadas,
  type CampoGrifavel,
  type Grifo,
} from "@/features/conteudos/grifos";
import { DuvidaIAModal } from "@/features/conteudos/DuvidaIAModal";
import { useAdicionarQuestaoAoResumo } from "@/features/conteudos/adicionarAoResumo";
import { ConferirNaLeiModal } from "@/features/conteudos/ConferirNaLeiModal";
import { EditarTrechoResumoModal } from "@/features/conteudos/EditarTrechoResumoModal";
import { idsNoResumo } from "@/features/conteudos/resumoBlocos";
import { estaResolvida, valorAcerta } from "@/features/conteudos/questaoModelo";
import { avisarQuestaoRespondida } from "@/features/conteudos/TemporizadorQuestao";
import { QuestaoImpressaoCard } from "@/features/impressao/ImpressaoPage";
import { ancoraQuestao } from "./GradeBateria";

/**
 * Os cards das questões de uma bateria (ou de vários simulados juntos), com tudo do
 * caderno: responder, grifar, comentário, resumo, dúvida com IA e lei. `ids` diz quais
 * aparecem e em que ordem; a que ainda não chegou em `porId` mostra o "carregando".
 */
export function ListaQuestoes({
  ids,
  porId,
  numeroDe,
  topicoPorId,
  materiaPorId,
  falhou = false,
}: {
  ids: string[];
  /** As questões já carregadas (também as que não estão na tela: o grifo vale para as irmãs do texto). */
  porId: ReadonlyMap<string, TopicoQuestao>;
  numeroDe: ReadonlyMap<string, number>;
  topicoPorId: ReadonlyMap<string, Topico>;
  materiaPorId: ReadonlyMap<string, Materia>;
  /** A busca do conteúdo falhou: troca o "carregando" pelo aviso. */
  falhou?: boolean;
}) {
  const responder = useResponderQuestao();
  const marcarRefazer = useMarcarRefazer();
  const marcarAnki = useMarcarCardAnkiQuestao();
  const clique = useRegistrarClique();
  const salvarGrifos = useSalvarGrifos();

  const [duvida, setDuvida] = useState<TopicoQuestao | null>(null);
  const [naLei, setNaLei] = useState<TopicoQuestao | null>(null);
  const [verResumoDe, setVerResumoDe] = useState<TopicoQuestao | null>(null);

  const { data: comLei } = useTopicosComLei();
  const {
    adicionar: adicionarAoResumo,
    pendenteId: resumindoId,
    adicionadas,
    esquecer,
  } = useAdicionarQuestaoAoResumo();
  const { data: resumos } = useResumosDeQuestoes();
  const idsNoBanco = useMemo(() => {
    const set = new Set<string>();
    for (const r of resumos ?? []) {
      for (const id of idsNoResumo(r.conteudo)) set.add(id);
    }
    return set;
  }, [resumos]);

  // Originais das reformuladas (reveladas só após responder).
  const idsOriginais = useMemo(() => {
    const out = new Set<string>();
    for (const q of porId.values()) {
      if (q.reformulada_de && !porId.has(q.reformulada_de)) out.add(q.reformulada_de);
    }
    return [...out];
  }, [porId]);
  const { data: originais } = useQuestoesPorIds(idsOriginais);
  const originalDe = (q: TopicoQuestao) =>
    q.reformulada_de
      ? (porId.get(q.reformulada_de) ?? originais?.find((o) => o.id === q.reformulada_de))
      : undefined;

  const materiaDe = (q: TopicoQuestao) =>
    materiaPorId.get(topicoPorId.get(q.topico_id)?.materia_id ?? "");

  function erro(err: unknown) {
    toast.error(err instanceof Error ? err.message : String(err));
  }

  /** `valor: null` é o "responder de novo"; boolean = Certo/Errado; string = letra. */
  async function onResponder(q: TopicoQuestao, valor: boolean | string | null) {
    const estreia = valor !== null && !estaResolvida(q);
    // Igual às Questões: responder com o cronômetro de 3 min rodando pausa ele.
    if (estreia) avisarQuestaoRespondida();
    try {
      await responder.mutateAsync({
        id: q.id,
        resposta: typeof valor === "boolean" ? valor : null,
        respostaLetra: typeof valor === "string" ? valor : null,
      });
      // Mesma regra do caderno: só a estreia conta no desempenho do assunto.
      if (estreia && valor !== null) {
        clique.mutate({
          data: hojeISO(),
          materiaId: topicoPorId.get(q.topico_id)?.materia_id ?? null,
          topicoId: q.topico_id,
          acerto: valorAcerta(q, valor),
        });
      }
    } catch (err) {
      erro(err);
    }
  }

  // O grifo do "Texto associado" vale para as questões carregadas com o mesmo texto.
  function aoGrifar(q: TopicoQuestao, campo: CampoGrifavel, novos: Grifo[]) {
    const irmas =
      campo === "texto_associado" && q.texto_associado
        ? [...porId.values()].filter((x) => x.texto_associado === q.texto_associado)
        : [q];
    salvarGrifos.mutate({
      updates: irmas.map((x) => ({ id: x.id, grifos: comCampoAtualizado(x.grifos, campo, novos) })),
    });
  }

  function aoRiscar(q: TopicoQuestao, letra: string) {
    const atuais = new Set(alternativasRiscadas(q.grifos));
    if (atuais.has(letra)) atuais.delete(letra);
    else atuais.add(letra);
    salvarGrifos.mutate({
      updates: [{ id: q.id, grifos: comAlternativasRiscadas(q.grifos, [...atuais]) }],
    });
  }

  const resumoAberto = verResumoDe
    ? (resumos ?? []).find((r) => r.topico_id === verResumoDe.topico_id)
    : undefined;

  return (
    <div>
      <ul className="space-y-3">
        {ids.map((id) => {
          const q = porId.get(id);
          if (!q) {
            return (
              <li
                key={id}
                id={ancoraQuestao(id)}
                className="flex min-h-32 scroll-mt-20 items-center justify-center rounded-xl border border-line/40 bg-navy-800/40 px-3 text-center text-xs text-mut"
              >
                {falhou ? "Não foi possível carregar esta questão. Recarregue a página." : <Spinner />}
              </li>
            );
          }
          return (
            <QuestaoImpressaoCard
              key={q.id}
              questao={q}
              numero={numeroDe.get(q.id) ?? 0}
              onResponder={onResponder}
              onGrifar={(campo, g) => aoGrifar(q, campo, g)}
              onToggleRisco={(letra) => aoRiscar(q, letra)}
              onRefazer={(x, marcar) =>
                marcarRefazer.mutate({ id: x.id, refazer: marcar }, { onError: erro })
              }
              origem={originalDe(q)}
              onDuvida={() => setDuvida(q)}
              onConferirLei={comLei?.has(q.topico_id) ? () => setNaLei(q) : undefined}
              onAdicionarResumo={() =>
                void adicionarAoResumo({
                  questao: q,
                  materiaNome: materiaDe(q)?.nome,
                  assunto: topicoPorId.get(q.topico_id)?.titulo,
                  destino: { topicoId: q.topico_id },
                })
              }
              resumindo={resumindoId === q.id}
              naResumo={idsNoBanco.has(q.id) || adicionadas.has(q.id)}
              onVerResumo={() => setVerResumoDe(q)}
              onCardAnki={(marcar) => marcarAnki.mutate({ id: q.id, card_anki: marcar }, { onError: erro })}
              ancora={ancoraQuestao(q.id)}
            />
          );
        })}
      </ul>

      {duvida && (
        <DuvidaIAModal
          questao={duvida}
          materiaNome={materiaDe(duvida)?.nome}
          assunto={topicoPorId.get(duvida.topico_id)?.titulo}
          onClose={() => setDuvida(null)}
        />
      )}

      {naLei && (
        <ConferirNaLeiModal
          questao={naLei}
          topicoId={naLei.topico_id}
          numero={numeroDe.get(naLei.id)}
          onClose={() => setNaLei(null)}
        />
      )}

      {verResumoDe && (
        <EditarTrechoResumoModal
          questaoId={verResumoDe.id}
          destino={{ topicoId: verResumoDe.topico_id }}
          resumoTextoId={resumoAberto?.id}
          conteudoBanco={resumoAberto?.conteudo ?? ""}
          onRemovido={() => esquecer(verResumoDe.id)}
          onClose={() => setVerResumoDe(null)}
        />
      )}
    </div>
  );
}
