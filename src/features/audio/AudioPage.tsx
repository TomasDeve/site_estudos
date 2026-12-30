import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { useAudiosDoDia, type AudioDoDia } from "@/api/audioDoDia";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { FullScreenSpinner } from "@/components/Spinner";
import { useConcursoAtual } from "@/layouts/ConcursoLayout";
import { fmtDataLonga, hojeISO } from "@/lib/dates";
import { relogio } from "./partes";
import { useTocadorDoDia } from "./useTocadorDoDia";

/**
 * Áudio: a revisão falada do dia (uns 15 minutos), com o que ele errou nas questões e no Anki, para
 * ouvir na academia. O áudio é gravado por tools/audio-do-dia/gravar.mjs; aqui só toca.
 */

const nomeDoDia = (data: string) => (data === hojeISO() ? "Hoje, " : "") + fmtDataLonga(data).replace(/ de \d{4}$/, "");
const minutos = (s: number) => `${Math.round(s / 60)} min`;

export function AudioPage() {
  const { data: audios, isLoading } = useAudiosDoDia();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  // tocou em um dos anteriores: já abre tocando
  const [direto, setDireto] = useState(false);

  if (isLoading) return <FullScreenSpinner />;
  if (!audios?.length) {
    return <EmptyState icon="🎧" title="Nenhum áudio ainda" message="A revisão falada do dia, com o que você errou, aparece aqui." />;
  }
  const aberto = audios.find((a) => a.id === escolhido) ?? audios[0];
  const outros = audios.filter((a) => a.id !== aberto.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Tocador key={aberto.id} audio={aberto} direto={direto} />
      {outros.length > 0 && (
        <Card>
          <CardHeader title="Outros dias" />
          <ul className="p-2">
            {outros.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    setEscolhido(a.id);
                    setDireto(true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-navy-700/50"
                >
                  <Play className="size-4 shrink-0 fill-current text-gold" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-txt">{nomeDoDia(a.data)}</span>
                  {a.ouvido_em && <Check className="size-4 shrink-0 text-green" aria-label="Ouvido" />}
                  <span className="shrink-0 text-xs tabular-nums text-mut">{minutos(a.duracao)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Tocador({ audio, direto }: { audio: AudioDoDia; direto: boolean }) {
  const { cor } = useConcursoAtual();
  const nome = nomeDoDia(audio.data);
  const t = useTocadorDoDia(audio, nome);

  const comecou = useRef(false);
  useEffect(() => {
    if (!direto || comecou.current) return;
    comecou.current = true;
    t.tocar();
  }, [direto, t]);

  const botao =
    "relative flex size-12 cursor-pointer items-center justify-center rounded-full text-dim transition-colors hover:bg-navy-700/60 hover:text-txt";
  return (
    <Card className="overflow-hidden" style={{ backgroundImage: `radial-gradient(70% 60% at 100% 0%, ${cor}1f, transparent 60%)` }}>
      <CardBody>
        <p className="flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wider text-mut">
          Áudio do dia
          {audio.ouvido_em && (
            <span className="flex items-center gap-1 normal-case tracking-normal text-green">
              <Check className="size-3.5" /> Ouvido
            </span>
          )}
        </p>
        <h1 className="mt-1 text-xl font-extrabold tracking-tight text-txt">{nome}</h1>
        <p className={`mt-1 min-h-5 text-sm ${t.erro ? "font-semibold text-red" : "text-dim"}`} aria-live="polite">
          {t.erro ? "O áudio não carregou. Toque em ▶ para tentar de novo." : audio.partes[t.parte]?.titulo}
        </p>

        <input
          type="range"
          min={0}
          max={audio.duracao}
          step={1}
          value={t.tempo}
          onChange={(e) => t.irPara(Number(e.target.value))}
          className="mt-3 h-6 w-full cursor-pointer accent-gold"
          aria-label="Posição no áudio"
          aria-valuetext={`${relogio(t.tempo)} de ${relogio(audio.duracao)}`}
        />
        <div className="flex justify-between text-xs tabular-nums text-mut">
          <span>{relogio(t.tempo)}</span>
          <span>{relogio(audio.duracao)}</span>
        </div>

        <div className="mt-2 grid grid-cols-5 items-center justify-items-center">
          <button
            type="button"
            onClick={t.mudarVelocidade}
            className={`${botao} justify-self-start text-sm font-bold tabular-nums`}
            aria-label={`Velocidade ${String(t.velocidade).replace(".", ",")}`}
          >
            {String(t.velocidade).replace(".", ",")}×
          </button>
          <button type="button" onClick={() => t.pular(-1)} className={botao} aria-label="Voltar 15 segundos">
            <RotateCcw className="size-9" strokeWidth={1.5} />
            <span className="absolute text-[10px] font-bold">15</span>
          </button>
          <button
            type="button"
            onClick={t.alternar}
            className="flex size-16 cursor-pointer items-center justify-center rounded-full bg-gold text-navy-950 transition-transform active:scale-95"
            aria-label={t.tocando ? "Pausar" : "Ouvir"}
          >
            {t.carregando && t.tocando ? (
              <Loader2 className="size-7 animate-spin" />
            ) : t.tocando ? (
              <Pause className="size-7 fill-current" />
            ) : (
              <Play className="size-7 translate-x-0.5 fill-current" />
            )}
          </button>
          <button type="button" onClick={() => t.pular(1)} className={botao} aria-label="Avançar 15 segundos">
            <RotateCw className="size-9" strokeWidth={1.5} />
            <span className="absolute text-[10px] font-bold">15</span>
          </button>
        </div>
      </CardBody>

      <ol className="border-t border-line/40 p-2">
        {audio.partes.map((p, k) => {
          const ativa = k === t.parte;
          return (
            <li key={p.ini}>
              <button
                type="button"
                onClick={() => {
                  t.irPara(p.ini);
                  t.tocar();
                }}
                aria-current={ativa || undefined}
                className={`flex w-full cursor-pointer items-baseline gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  ativa ? "bg-gold/10 font-bold text-txt" : "text-dim hover:bg-navy-700/50 hover:text-txt"
                }`}
              >
                <span className={`w-10 shrink-0 text-xs tabular-nums ${ativa ? "text-gold" : "text-mut"}`}>{relogio(p.ini)}</span>
                <span className="min-w-0 flex-1">{p.titulo}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
