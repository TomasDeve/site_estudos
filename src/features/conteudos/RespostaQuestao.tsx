import { useMemo, useState } from "react";
import { Check, Info, Scissors, X } from "lucide-react";
import type { TopicoQuestao } from "@/types/db";
import { alternativasRiscadas } from "./grifos";
import { acertou, alternativasDe, ehMultipla } from "./questaoModelo";

/**
 * Botões para responder uma questão ainda não resolvida. O fluxo é em dois
 * passos, como no QConcursos: primeiro o aluno **seleciona** uma alternativa
 * (podendo trocar à vontade) e só ao clicar em "Responder" a resposta é
 * registrada — evita responder sem querer com um clique acidental. Certo/Errado
 * mostra os dois botões clássicos; múltipla escolha mostra uma linha por
 * alternativa (A..E). `onResponder` recebe boolean (C/E) ou a letra (múltipla).
 * `onToggleRisco` risca/desrisca uma alternativa (só usado na múltipla escolha).
 */
export function BotoesResposta({
  questao: q,
  onResponder,
  onToggleRisco,
}: {
  questao: TopicoQuestao;
  onResponder: (valor: boolean | string) => void;
  onToggleRisco: (letra: string) => void;
}) {
  if (ehMultipla(q)) {
    return (
      <AlternativasResposta questao={q} onResponder={onResponder} onToggleRisco={onToggleRisco} />
    );
  }
  return <CertoErradoResposta onResponder={onResponder} />;
}

/** Botão de confirmação; só habilita depois que o aluno escolheu uma resposta. */
function BotaoResponder({ pronto, onClick }: { pronto: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!pronto}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gold text-sm font-semibold text-navy-950 shadow-[0_2px_12px_rgb(224_168_62/0.25)] transition-all hover:bg-gold-soft active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-navy-700 disabled:text-dim/60 disabled:shadow-none"
    >
      Responder
    </button>
  );
}

/**
 * Certo/Errado em dois passos: clicar em um dos botões apenas o seleciona
 * (destacado), e a resposta só conta ao confirmar em "Responder". Dá para
 * trocar a seleção antes de confirmar.
 */
function CertoErradoResposta({
  onResponder,
}: {
  onResponder: (valor: boolean | string) => void;
}) {
  const [selecionado, setSelecionado] = useState<boolean | null>(null);

  return (
    <div className="mt-3 space-y-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSelecionado(true)}
          aria-pressed={selecionado === true}
          className={`flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold text-green transition-all active:scale-[0.97] ${
            selecionado === true
              ? "border-green bg-green/25 ring-2 ring-green/40"
              : "border-green/30 bg-green/10 hover:bg-green/20"
          }`}
        >
          <Check className="size-4" /> Certo
        </button>
        <button
          type="button"
          onClick={() => setSelecionado(false)}
          aria-pressed={selecionado === false}
          className={`flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold text-red transition-all active:scale-[0.97] ${
            selecionado === false
              ? "border-red bg-red/25 ring-2 ring-red/40"
              : "border-red/30 bg-red/10 hover:bg-red/20"
          }`}
        >
          <X className="size-4" /> Errado
        </button>
      </div>
      <BotaoResponder
        pronto={selecionado !== null}
        onClick={() => selecionado !== null && onResponder(selecionado)}
      />
    </div>
  );
}

/**
 * Alternativas de múltipla escolha com "tesoura" ao lado, no estilo do
 * QConcursos: clicar na tesoura risca (elimina) a alternativa que o aluno já
 * descartou — um apoio para resolver por eliminação. Uma alternativa riscada
 * fica travada para marcação até ser restaurada. Responder é em dois passos:
 * clicar numa alternativa apenas a seleciona (dá para trocar) e só ao confirmar
 * em "Responder" a resposta é registrada. Os riscos ficam salvos no banco (via
 * `onToggleRisco`), então sobrevivem à resposta: as alternativas NÃO riscadas são
 * as que ficaram "em dúvida" e vão para o "Adicionar ao resumo".
 */
function AlternativasResposta({
  questao: q,
  onResponder,
  onToggleRisco,
}: {
  questao: TopicoQuestao;
  onResponder: (valor: boolean | string) => void;
  onToggleRisco: (letra: string) => void;
}) {
  const riscadas = useMemo(() => new Set(alternativasRiscadas(q.grifos)), [q.grifos]);
  const [selecionada, setSelecionada] = useState<string | null>(null);

  const alternarRisco = (letra: string) => {
    onToggleRisco(letra);
    // Riscar a alternativa que estava selecionada limpa a seleção.
    setSelecionada((prev) => (prev === letra ? null : prev));
  };

  return (
    <div className="mt-3 space-y-2">
      {alternativasDe(q).map((a) => {
        const riscada = riscadas.has(a.letra);
        const marcada = selecionada === a.letra;
        return (
          <div key={a.letra} className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => alternarRisco(a.letra)}
              aria-pressed={riscada}
              title={riscada ? "Restaurar alternativa" : "Riscar (eliminar) alternativa"}
              className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors ${
                riscada
                  ? "text-red hover:text-red/80"
                  : "text-dim/45 hover:bg-navy-700/50 hover:text-gold"
              }`}
            >
              <Scissors className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelecionada(a.letra)}
              disabled={riscada}
              aria-disabled={riscada}
              aria-pressed={marcada}
              className={`flex flex-1 items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all ${
                riscada
                  ? "cursor-default border-line/30 bg-transparent"
                  : marcada
                    ? "cursor-pointer border-gold bg-gold/15 ring-1 ring-gold/40"
                    : "cursor-pointer border-line/60 bg-navy-900/40 hover:border-gold/50 hover:bg-navy-700/50 active:scale-[0.99]"
              }`}
            >
              <span
                className={`mt-px flex size-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                  riscada
                    ? "border-line/40 text-dim/50"
                    : marcada
                      ? "border-gold bg-gold/20 text-gold"
                      : "border-line/70 text-dim"
                }`}
              >
                {a.letra}
              </span>
              <span
                data-caneta={`alt-${a.letra}`}
                className={`text-sm leading-relaxed ${
                  riscada
                    ? "text-dim/50 line-through decoration-red/60 decoration-2"
                    : "text-txt"
                }`}
              >
                {a.texto}
              </span>
            </button>
          </div>
        );
      })}
      <BotaoResponder
        pronto={selecionada !== null}
        onClick={() => selecionada !== null && onResponder(selecionada)}
      />
    </div>
  );
}

/**
 * Faixa de resultado após responder. Em C/E mostra a resposta dada vs. o
 * gabarito; em múltipla escolha lista as alternativas destacando a correta
 * (verde) e, se o aluno errou, a que ele marcou (vermelho).
 */
export function ResultadoResposta({ questao: q }: { questao: TopicoQuestao }) {
  const certo = acertou(q);
  // As alternativas que o aluno riscou ficam à mostra (line-through) mesmo depois
  // de responder — assim ele vê o que eliminou (as demais ficaram "em dúvida").
  const riscadas = ehMultipla(q) ? new Set(alternativasRiscadas(q.grifos)) : null;
  // Alternativas com a explicação aberta (o ícone ⓘ à direita abre e fecha).
  const [abertas, setAbertas] = useState<Set<string>>(() => new Set());
  const alternarExplicacao = (letra: string) =>
    setAbertas((prev) => {
      const nova = new Set(prev);
      if (nova.has(letra)) nova.delete(letra);
      else nova.add(letra);
      return nova;
    });
  return (
    <>
      <div
        className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg px-2.5 py-2 text-xs font-semibold ${
          certo ? "bg-green/10 text-green" : "bg-red/10 text-red"
        }`}
      >
        {certo ? <Check className="size-4" /> : <X className="size-4" />}
        {certo ? "Você acertou" : "Você errou"}
        {!ehMultipla(q) && (
          <span className="font-normal text-dim">
            Sua resposta: {q.resposta ? "Certo" : "Errado"} · Gabarito:{" "}
            <strong className="text-txt">{q.gabarito ? "CERTO" : "ERRADO"}</strong>
          </span>
        )}
      </div>

      {ehMultipla(q) && (
        <ul className="space-y-1.5">
          {alternativasDe(q).map((a) => {
            const correta = a.letra === q.gabarito_letra;
            const marcadaErrada = a.letra === q.resposta_letra && !correta;
            const riscada = riscadas?.has(a.letra) ?? false;
            const aberta = abertas.has(a.letra);
            return (
              <li
                key={a.letra}
                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm ${
                  correta
                    ? "border-green/40 bg-green/10 text-green"
                    : marcadaErrada
                      ? "border-red/40 bg-red/10 text-red"
                      : "border-line/40 text-dim"
                }`}
              >
                <span
                  className={`mt-px flex size-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                    correta ? "border-green/50" : marcadaErrada ? "border-red/50" : "border-line/60"
                  }`}
                >
                  {a.letra}
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    data-caneta={`alt-${a.letra}`}
                    className={`leading-relaxed ${
                      riscada ? "line-through decoration-red/60 decoration-2 opacity-60" : ""
                    }`}
                  >
                    {a.texto}
                  </span>
                  {aberta && a.explicacao && (
                    <ExplicacaoAlternativa correta={correta} texto={a.explicacao} />
                  )}
                </div>
                {(correta || marcadaErrada || a.explicacao) && (
                  <span className="flex shrink-0 items-center gap-1">
                    {correta && <Check className="size-4" />}
                    {marcadaErrada && <X className="size-4" />}
                    {a.explicacao && (
                      <button
                        type="button"
                        onClick={() => alternarExplicacao(a.letra)}
                        aria-expanded={aberta}
                        aria-label={`${aberta ? "Esconder" : "Ver"} por que a ${a.letra} está ${correta ? "certa" : "errada"}`}
                        title={correta ? "Por que está certa" : "Por que está errada"}
                        className={`-my-1 -mr-1.5 flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors ${
                          aberta
                            ? "bg-navy-700/80 text-gold"
                            : "text-current opacity-70 hover:bg-navy-700/60 hover:opacity-100"
                        }`}
                      >
                        <Info className="size-4" />
                      </button>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Caixinha com o motivo de a alternativa estar certa ou errada, logo abaixo do texto dela. */
function ExplicacaoAlternativa({ correta, texto }: { correta: boolean; texto: string }) {
  return (
    <div
      className={`mt-2 rounded-md border-l-2 bg-navy-950/60 px-2.5 py-1.5 ${
        correta ? "border-green/70" : "border-red/60"
      }`}
    >
      <span
        className={`mb-0.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
          correta ? "text-green" : "text-red"
        }`}
      >
        {correta ? <Check className="size-3" /> : <X className="size-3" />}
        {correta ? "Por que está certa" : "Por que está errada"}
      </span>
      <p className="text-[13px] leading-relaxed text-txt">{texto}</p>
    </div>
  );
}
