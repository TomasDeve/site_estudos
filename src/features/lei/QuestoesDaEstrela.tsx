import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { useQuestoesDaLei, type QuestaoDaLei } from "@/api/leiSeca";
import { useRegistrarClique } from "@/api/questaoLogs";
import { useResponderQuestao } from "@/api/topicoQuestoes";
import { Caixinha } from "@/components/Caixinha";
import { Spinner } from "@/components/Spinner";
import { ComentarioTexto } from "@/features/conteudos/ComentarioTexto";
import { anoDaFonte, parseFonteQC } from "@/features/conteudos/fonteQuestao";
import { partesDeTexto } from "@/features/conteudos/grifos";
import { alternativasDe, ehMultipla, estaResolvida, valorAcerta } from "@/features/conteudos/questaoModelo";
import { hojeISO } from "@/lib/dates";

/** O que abriu a caixinha: o artigo (ou inciso) e as questões atrás da estrela dele. */
export interface AlvoQuestoes {
  nome: string;
  ids: string[];
}

const CHAVE = "lei.questoes.respondidas";

/** Muitos comentários começam repetindo o gabarito numa linha só ("Certo."), que aqui já está em cima. */
const semGabarito = (c: string) => c.replace(/^\s*(?:gabarito:?\s*)?(?:certo|errado|(?:letra\s+)?[A-E])\s*[.!]?\s*\n+/i, "");

/**
 * As questões que cobram um artigo, da mais nova para a mais antiga. Tocar numa alternativa já responde.
 * Com "Já vir respondidas", a resposta fica embaixo de cada uma, depois do traço, e as alternativas não
 * dão pista: dá para tentar de cabeça antes de descer.
 */
export function QuestoesDaEstrela({ alvo, aoFechar }: { alvo: AlvoQuestoes; aoFechar: () => void }) {
  const { data, isError } = useQuestoesDaLei(alvo.ids);
  const responder = useResponderQuestao();
  const clique = useRegistrarClique();
  const [prontas, setProntas] = useState(() => {
    try {
      return localStorage.getItem(CHAVE) === "sim";
    } catch {
      return false;
    }
  });
  /** O que ele marcou nesta caixinha: toda vez que abre, as questões vêm em branco. */
  const [marcadas, setMarcadas] = useState<Record<string, string>>({});
  const questoes = useMemo(
    () => [...(data ?? [])].sort((a, b) => (anoDaFonte(b.fonte) ?? 0) - (anoDaFonte(a.fonte) ?? 0) || (b.fonte ?? "").localeCompare(a.fonte ?? "")),
    [data]
  );

  function trocar(sim: boolean) {
    setProntas(sim);
    try {
      localStorage.setItem(CHAVE, sim ? "sim" : "nao");
    } catch {
      /* sem localStorage */
    }
  }

  async function marcar(q: QuestaoDaLei, letra: string) {
    if (marcadas[q.id]) return;
    setMarcadas((m) => ({ ...m, [q.id]: letra }));
    // só a primeira vez conta, e não com a resposta à vista: o que ele já tinha feito fica como estava
    if (prontas || estaResolvida(q)) return;
    const valor = ehMultipla(q) ? letra : letra === "C";
    try {
      // com await, e não com os avisos do mutate: eles se perdem ao responder duas seguidas ou fechar logo
      await responder.mutateAsync({
        id: q.id,
        resposta: typeof valor === "boolean" ? valor : null,
        respostaLetra: typeof valor === "string" ? valor : null,
      });
      await clique.mutateAsync({ data: hojeISO(), materiaId: q.topicos?.materia_id ?? null, topicoId: q.topico_id, acerto: valorAcerta(q, valor) });
    } catch {
      toast.error("Sem conexão: esta resposta não foi guardada.");
    }
  }

  const total = data?.length ?? alvo.ids.length;
  return (
    <Caixinha titulo={`${alvo.nome} · ${total === 1 ? "1 questão" : `${total} questões`}`} onFechar={aoFechar} larga>
      <label className="sticky top-0 z-10 flex min-h-11 cursor-pointer select-none items-center gap-2.5 border-b border-line/50 bg-navy-800 px-4 text-sm text-txt">
        <input type="checkbox" checked={prontas} onChange={(e) => trocar(e.target.checked)} className="size-4 shrink-0 cursor-pointer accent-gold" />
        Já vir respondidas
      </label>
      {!data ? (
        <div className="flex min-h-40 items-center justify-center px-4 text-center text-sm text-mut">
          {isError ? "Não foi possível carregar as questões. Feche e tente de novo." : <Spinner />}
        </div>
      ) : (
        <ol className="divide-y divide-line/60">
          {questoes.map((q, i) => (
            <Questao key={q.id} q={q} numero={i + 1} marcada={marcadas[q.id]} aberta={prontas || !!marcadas[q.id]} aoMarcar={(l) => void marcar(q, l)} />
          ))}
        </ol>
      )}
    </Caixinha>
  );
}

function Questao({
  q,
  numero,
  marcada,
  aberta,
  aoMarcar,
}: {
  q: QuestaoDaLei;
  numero: number;
  marcada: string | undefined;
  aberta: boolean;
  aoMarcar: (letra: string) => void;
}) {
  const multipla = ehMultipla(q);
  const opcoes = multipla ? alternativasDe(q) : [{ letra: "C", texto: "Certo" }, { letra: "E", texto: "Errado" }];
  const certa = multipla ? q.gabarito_letra : q.gabarito ? "C" : "E";
  const explicadas = multipla ? opcoes.filter((a) => "explicacao" in a && a.explicacao) : [];
  const { id, codigo, banca, cargo } = parseFonteQC(q.fonte ?? "");
  const ano = anoDaFonte(q.fonte);
  return (
    <li className="px-4 py-5 text-[15px] leading-relaxed text-txt">
      <p className="flex items-baseline gap-2 font-bold">
        Questão {numero} {ano && <span className="tabular-nums text-gold">{ano}</span>}
      </p>
      <p className="mb-2.5 text-xs text-mut">{id ? [codigo, banca, cargo].filter(Boolean).join(" · ") : q.fonte}</p>

      {q.texto_associado?.trim() && (
        <details open={/\[imagem:/i.test(q.texto_associado)} className="mb-2.5 rounded-xl border border-line/60">
          <summary className="flex min-h-11 cursor-pointer items-center px-3.5 text-sm font-semibold text-gold">Texto associado</summary>
          <div className="space-y-2 whitespace-pre-wrap border-t border-line/40 px-3.5 py-3 text-sm text-dim">
            {partesDeTexto(q.texto_associado).map((p, i) =>
              p.tipo === "img" ? <img key={i} src={p.url} alt="Imagem da questão" loading="lazy" className="max-w-full rounded" /> : <span key={i}>{p.texto}</span>
            )}
          </div>
        </details>
      )}
      {q.contexto && <p className="mb-2 whitespace-pre-wrap border-l-2 border-line pl-2.5 text-sm italic text-dim">{q.contexto}</p>}
      <p className="whitespace-pre-wrap">{q.enunciado}</p>

      <div className={multipla ? "mt-3 space-y-1.5" : "mt-3 grid grid-cols-2 gap-2"}>
        {opcoes.map((a) => {
          const cor = !marcada
            ? "cursor-pointer border-line/60 bg-navy-900/40 hover:border-gold/50"
            : a.letra === certa
              ? "border-green/50 bg-green/10"
              : a.letra === marcada
                ? "border-red/50 bg-red/10"
                : "border-line/40 text-dim";
          return (
            <button
              key={a.letra}
              type="button"
              disabled={!!marcada}
              aria-pressed={a.letra === marcada}
              onClick={() => aoMarcar(a.letra)}
              className={`flex min-h-11 w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm leading-relaxed transition-colors ${cor}`}
            >
              {multipla && <b className="shrink-0">{a.letra}</b>}
              <span className="min-w-0">{a.texto}</span>
            </button>
          );
        })}
      </div>

      {aberta && (
        <div className="mt-4 border-t border-dashed border-line pt-3.5">
          <p className="mb-1.5 flex flex-wrap items-center gap-x-3 text-sm font-bold">
            <span className="text-green">Resposta: {multipla ? `letra ${certa}` : q.gabarito ? "Certo" : "Errado"}</span>
            {marcada && (
              <span className={`flex items-center gap-1 font-semibold ${marcada === certa ? "text-green" : "text-red"}`}>
                {marcada === certa ? <Check className="size-4" /> : <X className="size-4" />}
                {marcada === certa ? "você acertou" : `você marcou ${multipla ? marcada : marcada === "C" ? "Certo" : "Errado"}`}
              </span>
            )}
          </p>
          <ComentarioTexto texto={semGabarito(q.comentario)} />
          {explicadas.length > 0 && (
            <details className="mt-2">
              <summary className="flex min-h-9 cursor-pointer items-center text-xs font-semibold text-blue">Alternativa por alternativa</summary>
              <ComentarioTexto texto={explicadas.map((a) => `${a.letra}: ${(a as { explicacao: string }).explicacao}`).join("\n")} />
            </details>
          )}
        </div>
      )}
    </li>
  );
}
