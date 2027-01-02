import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, LocateFixed, Pause, Play, Repeat, SkipBack, SkipForward, X } from "lucide-react";
import { alternar, alternarEmendar, alternarRepeticao, avancar, fecharAudio, mudarVelocidade, relogioDoAudio, useAudioLei, voltar } from "./audioLei";

/** Espaço que o tocador ocupa no rodapé (a barra de grifar sobe isto quando os dois aparecem). */
export const ALTURA_TOCADOR = 92;

const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Chave de ligar e desligar com o nome embaixo. */
function Chave({ nome, ligada, oque, title, aoTocar }: { nome: string; ligada: boolean; oque: string; title: string; aoTocar: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligada}
      onClick={aoTocar}
      className="flex h-10 w-[52px] min-w-[44px] cursor-pointer flex-col items-center justify-center gap-[3px] rounded-xl transition-colors hover:bg-navy-700/60"
      aria-label={oque}
      title={title}
    >
      <span className={`relative h-4 w-7 rounded-full transition-colors ${ligada ? "bg-gold" : "bg-navy-600"}`} aria-hidden>
        <span className={`absolute left-0.5 top-0.5 size-3 rounded-full transition-transform ${ligada ? "translate-x-3 bg-navy-950" : "bg-dim"}`} />
      </span>
      <span className={`text-[10px] font-semibold leading-none ${ligada ? "text-txt" : "text-mut"}`}>{nome}</span>
    </button>
  );
}

/** Tocador da lei em áudio (e do caderno falado), preso no rodapé do leitor. Tocar no nome do trecho leva a tela até ele. */
export function TocadorLei({
  titulo,
  lei,
  rotulos,
  seguindo,
  aoLocalizar,
  cheia,
  unidade = "bloco",
}: {
  titulo: string;
  lei: string;
  rotulos: Map<number, string>;
  /** a tela está acompanhando a voz */
  seguindo: boolean;
  aoLocalizar: () => void;
  cheia: boolean;
  /** o que um arquivo cobre: um bloco da lei ou uma página do caderno */
  unidade?: "bloco" | "página";
}) {
  const { tocando, carregando, erro, trecho, velocidade, repetir, emendar } = useAudioLei((e) => e);
  const { tempo, duracao } = relogioDoAudio();
  const rotulo = (trecho !== null && rotulos.get(trecho)) || titulo;

  // ao mexer na chave, diz por um instante o que vai acontecer
  const [aviso, setAviso] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(false), 2600);
    return () => window.clearTimeout(t);
  }, [aviso, emendar]);
  const oProximo = emendar
    ? `No fim, passa para ${unidade === "bloco" ? "o próximo bloco" : "a próxima página"}`
    : `No fim, para ${unidade === "bloco" ? "neste bloco" : "nesta página"}`;

  // tela bloqueada e fone: mostra o trecho que está sendo lido
  useEffect(() => {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: rotulo, artist: titulo, album: lei });
  }, [rotulo, titulo, lei]);

  // na tela estreita os botões encolhem um pouco para tudo caber
  const botao = "flex h-10 w-10 min-w-8 cursor-pointer items-center justify-center rounded-xl text-dim transition-colors hover:bg-navy-700/60 hover:text-txt";
  return createPortal(
    <div
      className={`tocador-lei fixed inset-x-0 z-40 flex justify-center px-3 md:bottom-6 ${
        cheia ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-60"
      }`}
    >
      <div className="h-[84px] w-full max-w-md rounded-2xl border border-line/60 bg-navy-800/95 px-2.5 pt-1.5 shadow-pop backdrop-blur-xl">
        <div className="flex h-5 items-center gap-2 px-1">
          {erro ? (
            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-red">O áudio não carregou. Toque em ▶ para tentar de novo.</p>
          ) : aviso ? (
            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-gold" role="status">
              {oProximo}
            </p>
          ) : (
            <button
              type="button"
              onClick={aoLocalizar}
              className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-xs font-semibold ${seguindo ? "text-txt" : "text-gold"}`}
              title="Ir para o trecho que está tocando"
            >
              {!seguindo && <LocateFixed className="size-3.5 shrink-0" />}
              <span className="truncate">
                {repetir ? "Repetindo: " : !seguindo ? "Voltar para " : ""}
                {rotulo}
              </span>
            </button>
          )}
          <span className="shrink-0 text-[11px] tabular-nums text-mut">
            {relogio(tempo)} / {relogio(duracao)}
          </span>
        </div>
        <div className="mx-1 mb-1 mt-1 h-[3px] overflow-hidden rounded-full bg-navy-700" aria-hidden>
          <div className="h-full bg-gold" style={{ width: `${duracao ? Math.min(100, (tempo / duracao) * 100) : 0}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={mudarVelocidade}
            className="h-10 w-12 min-w-10 cursor-pointer rounded-xl text-sm font-bold tabular-nums text-dim transition-colors hover:bg-navy-700/60 hover:text-txt"
            aria-label={`Velocidade ${String(velocidade).replace(".", ",")}`}
          >
            {String(velocidade).replace(".", ",")}×
          </button>
          <button type="button" onClick={voltar} className={botao} aria-label="Voltar um trecho">
            <SkipBack className="size-5" />
          </button>
          <button
            type="button"
            onClick={alternar}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gold text-navy-950 transition-transform active:scale-95"
            aria-label={tocando ? "Pausar" : "Ouvir"}
          >
            {carregando && !erro ? (
              <Loader2 className="size-5 animate-spin" />
            ) : tocando ? (
              <Pause className="size-5 fill-current" />
            ) : (
              <Play className="size-5 translate-x-px fill-current" />
            )}
          </button>
          <button type="button" onClick={avancar} className={botao} aria-label="Avançar um trecho">
            <SkipForward className="size-5" />
          </button>
          <button
            type="button"
            onClick={alternarRepeticao}
            className={`${botao} ${repetir ? "bg-gold/15 !text-gold" : ""}`}
            aria-label={repetir ? "Parar de repetir" : "Repetir este trecho"}
            aria-pressed={!!repetir}
            title={repetir ? "Parar de repetir" : "Repetir este trecho"}
          >
            <Repeat className="size-5" />
          </button>
          <Chave
            nome="Próximo"
            ligada={emendar}
            oque={`Passar sozinho para ${unidade === "bloco" ? "o próximo bloco" : "a próxima página"}`}
            title={oProximo}
            aoTocar={() => {
              alternarEmendar();
              setAviso(true);
            }}
          />
          <button type="button" onClick={fecharAudio} className={botao} aria-label="Fechar o áudio">
            <X className="size-5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
