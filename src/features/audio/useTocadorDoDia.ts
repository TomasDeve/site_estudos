import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { enderecoDoAudioDoDia, salvarAudioDoDia, type AudioDoDia } from "@/api/audioDoDia";
import { parteNoTempo, retomarEm } from "./partes";

export const VELOCIDADES = [1, 1.1, 1.25, 1.5, 0.9];
const CHAVE_VELOCIDADE = "audio.dia.velocidade";
const PULO = 15;
/** De quanto em quanto tempo a posição vai para a conta enquanto toca (segundos). */
const SALVAR_A_CADA = 20;

function lerVelocidade(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_VELOCIDADE));
    return VELOCIDADES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

function barraDaTelaBloqueada(a: HTMLAudioElement) {
  if (!("mediaSession" in navigator) || !Number.isFinite(a.duration)) return;
  try {
    navigator.mediaSession.setPositionState({ duration: a.duration, playbackRate: a.playbackRate, position: Math.min(a.currentTime, a.duration) });
  } catch {
    /* navegador sem suporte */
  }
}

/** Toca um áudio do dia: guarda onde parou e responde aos botões da tela bloqueada e do fone. */
export function useTocadorDoDia(audio: AudioDoDia, nome: string) {
  const qc = useQueryClient();
  const som = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const [tempo, setTempo] = useState(() => retomarEm(audio.posicao, audio.duracao));
  const [velocidade, setVelocidade] = useState(lerVelocidade);

  const { id, arquivo, duracao, partes } = audio;
  const parte = parteNoTempo(partes, tempo);

  // o som vive enquanto este áudio está aberto na tela
  const agora = useRef({ quer: false, buscando: false, renovou: false, salvo: tempo, posicao: tempo, velocidade });
  const guardar = useCallback(
    (posicao: number, ouvido_em?: string) => {
      agora.current.salvo = posicao;
      const m = { posicao: Math.round(posicao * 10) / 10, ...(ouvido_em && { ouvido_em }) };
      qc.setQueryData<AudioDoDia[]>(["audios_do_dia"], (l) => l?.map((a) => (a.id === id ? { ...a, ...m } : a)));
      salvarAudioDoDia(id, m).catch(() => {});
    },
    [id, qc]
  );

  /** Pede o endereço do som e deixa no ponto; se ele já queria ouvir, toca. */
  const carregar = useCallback(async () => {
    const a = som.current;
    if (!a) return;
    agora.current.buscando = true;
    setErro(false);
    setCarregando(true);
    try {
      const url = await enderecoDoAudioDoDia(arquivo);
      if (som.current !== a) return;
      agora.current.buscando = false;
      a.src = url;
      a.defaultPlaybackRate = a.playbackRate = agora.current.velocidade;
      a.currentTime = agora.current.posicao;
      if (agora.current.quer) await a.play();
    } catch (e) {
      if (som.current !== a || (e as DOMException).name === "AbortError") return;
      agora.current.buscando = false;
      setCarregando(false);
      setTocando(false);
      if ((e as DOMException).name !== "NotAllowedError") setErro(true);
    }
  }, [arquivo]);

  const irPara = useCallback(
    (t: number) => {
      const a = som.current;
      const alvo = Math.min(Math.max(0, t), duracao - 0.2);
      agora.current.posicao = alvo;
      setTempo(alvo);
      if (a?.getAttribute("src")) a.currentTime = alvo;
    },
    [duracao]
  );

  const tocar = useCallback(() => {
    const a = som.current;
    if (!a) return;
    agora.current.quer = true;
    setTocando(true);
    if (agora.current.buscando) return; // toca assim que o endereço chegar
    if (!a.getAttribute("src") || a.error) return void carregar();
    a.play().catch((e: DOMException) => {
      if (e.name === "NotAllowedError") setTocando(false);
    });
  }, [carregar]);

  const pausar = useCallback(() => {
    agora.current.quer = false;
    setTocando(false);
    som.current?.pause();
  }, []);

  useEffect(() => {
    const a = new Audio();
    const g = agora.current;
    a.preload = "auto";
    som.current = a;
    const ouvintes: [keyof HTMLMediaElementEventMap, () => void][] = [
      ["play", () => setTocando(true)],
      ["playing", () => { g.renovou = false; setCarregando(false); setErro(false); barraDaTelaBloqueada(a); }],
      ["seeked", () => barraDaTelaBloqueada(a)],
      ["ratechange", () => barraDaTelaBloqueada(a)],
      ["waiting", () => setCarregando(true)],
      ["canplay", () => setCarregando(false)],
      ["pause", () => { setTocando(false); if (!a.ended) guardar(g.posicao); }],
      ["timeupdate", () => {
        if (a.seeking || !a.currentTime) return;
        g.posicao = a.currentTime;
        setTempo(a.currentTime);
        if (Math.abs(a.currentTime - g.salvo) >= SALVAR_A_CADA) guardar(a.currentTime);
      }],
      ["ended", () => {
        g.quer = false;
        g.posicao = 0;
        setTocando(false);
        setTempo(0);
        a.currentTime = 0;
        guardar(0, new Date().toISOString());
      }],
      // o endereço vence em um dia: na primeira falha pede outro e continua de onde estava
      ["error", () => {
        if (!a.getAttribute("src")) return;
        if (!g.renovou) { g.renovou = true; return void carregar(); }
        g.renovou = false;
        setCarregando(false);
        setTocando(false);
        setErro(true);
      }],
    ];
    for (const [n, f] of ouvintes) a.addEventListener(n, f);
    void carregar();
    return () => {
      for (const [n, f] of ouvintes) a.removeEventListener(n, f);
      if (Math.abs(g.posicao - g.salvo) > 1) guardar(g.posicao);
      som.current = null;
      a.pause();
      a.removeAttribute("src");
      a.load();
    };
  }, [carregar, guardar]);

  // tela bloqueada e fone: mostra o assunto, e os botões pulam 15 segundos ou o assunto inteiro
  const titulo = partes[parte]?.titulo ?? nome;
  useEffect(() => {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window) || !tocando) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: titulo, artist: "Áudio do dia", album: nome });
  }, [titulo, nome, tocando]);
  useEffect(() => {
    if (!("mediaSession" in navigator) || !tocando) return;
    const m = navigator.mediaSession;
    const pos = () => agora.current.posicao;
    const mudarParte = (d: number) => {
      const k = parteNoTempo(partes, pos());
      // voltar: recomeça o assunto; se acabou de começar, vai para o anterior
      const alvo = d < 0 && pos() - partes[k].ini > 3 ? k : Math.min(partes.length - 1, Math.max(0, k + d));
      irPara(partes[alvo].ini);
    };
    const botoes: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", tocar],
      ["pause", pausar],
      ["seekbackward", () => irPara(pos() - PULO)],
      ["seekforward", () => irPara(pos() + PULO)],
      ["previoustrack", () => mudarParte(-1)],
      ["nexttrack", () => mudarParte(1)],
      ["seekto", (d) => irPara(d.seekTime ?? pos())],
    ];
    for (const [n, f] of botoes) m.setActionHandler(n, f);
  }, [tocando, partes, irPara, tocar, pausar]);
  useEffect(
    () => () => {
      if (!("mediaSession" in navigator)) return;
      const m = navigator.mediaSession;
      m.metadata = null;
      for (const n of ["play", "pause", "seekbackward", "seekforward", "previoustrack", "nexttrack", "seekto"] as const) m.setActionHandler(n, null);
    },
    []
  );

  const mudarVelocidade = () => {
    const v = VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length];
    agora.current.velocidade = v;
    setVelocidade(v);
    if (som.current) som.current.defaultPlaybackRate = som.current.playbackRate = v;
    try {
      localStorage.setItem(CHAVE_VELOCIDADE, String(v));
    } catch {
      /* sem localStorage */
    }
  };

  return {
    tocando, carregando, erro, tempo, parte, velocidade,
    alternar: () => (tocando ? pausar() : tocar()),
    pular: (d: 1 | -1) => irPara(agora.current.posicao + d * PULO),
    irPara, tocar, mudarVelocidade,
  };
}
