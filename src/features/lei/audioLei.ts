import { useSyncExternalStore } from "react";
import { buscarFaixa, enderecoDoAudio, type FaixaLei } from "@/api/leiSeca";

/**
 * Lei em áudio: um tocador só para o site todo, fora do React, para continuar tocando quando a página
 * passa de um bloco para o outro. O arquivo de cada bloco vem com as marcas (em que segundo começa
 * cada trecho), e é por elas que se pula, volta e repete.
 */

export const VELOCIDADES = [1, 1.25, 1.5, 1.75, 2, 0.85];
const CHAVE_VELOCIDADE = "lei.audio.velocidade";
const CHAVE_EMENDAR = "lei.audio.emendar";
/** Já passou disto do trecho: "voltar" recomeça o trecho; antes disso, vai para o anterior. */
const VOLTA_NO_MESMO = 1.5;

export interface EstadoAudio {
  /** bloco aberto no tocador; null = tocador fechado */
  blocoId: string | null;
  tocando: boolean;
  carregando: boolean;
  erro: boolean;
  /** posição nas marcas, e o data-b desse trecho */
  i: number;
  trecho: number | null;
  tempo: number;
  duracao: number;
  velocidade: number;
  /** do trecho tal ao trecho tal, sem parar */
  repetir: [number, number] | null;
  /** acabou o bloco: passa sozinho para o próximo (senão, para nele) */
  emendar: boolean;
}

function lerVelocidade(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_VELOCIDADE));
    return VELOCIDADES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

function lerEmendar(): boolean {
  try {
    return localStorage.getItem(CHAVE_EMENDAR) !== "nao";
  } catch {
    return true;
  }
}

const FECHADO = { blocoId: null, tocando: false, carregando: false, erro: false, i: 0, trecho: null, tempo: 0, duracao: 0, repetir: null };
let estado: EstadoAudio = { ...FECHADO, velocidade: 1, emendar: true };
let som: HTMLAudioElement | null = null;
let faixa: FaixaLei | null = null;
let renovou = false;
let volta = 0;
let proximoDe: (blocoId: string) => string | null = () => null;
/** Trechos ouvidos até o fim, por bloco: a página usa para dar o artigo como lido. */
const ouvidos = new Map<string, Set<number>>();
const faixas = new Map<string, Promise<FaixaLei | null>>();
const ouvintes = new Set<() => void>();

function mudar(m: Partial<EstadoAudio>) {
  estado = { ...estado, ...m };
  ouvintes.forEach((f) => f());
}
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};
export function useAudioLei<T>(escolher: (e: EstadoAudio) => T): T {
  return useSyncExternalStore(assinar, () => escolher(estado));
}
export const audioAgora = () => estado;

/** Último trecho que começa em b ou antes dele. */
export function posicaoDoTrecho(marcas: [number, number][], b: number): number {
  let k = 0;
  while (k + 1 < marcas.length && marcas[k + 1][0] <= b) k++;
  return k;
}
/** Trecho que está tocando no segundo t. */
export function posicaoNoTempo(marcas: [number, number][], t: number): number {
  let k = 0;
  while (k + 1 < marcas.length && marcas[k + 1][1] <= t + 0.03) k++;
  return k;
}

function ouviu(de: number, ate: number) {
  if (!faixa) return;
  const s = ouvidos.get(faixa.blocoId) ?? new Set<number>();
  for (let k = de; k < ate; k++) s.add(faixa.marcas[k][0]);
  ouvidos.set(faixa.blocoId, s);
}
export const trechosOuvidos = (blocoId: string) => ouvidos.get(blocoId) ?? new Set<number>();

const fimDoTrecho = (k: number) => faixa?.marcas[k + 1]?.[1] ?? faixa?.duracao ?? 0;

function acompanhar() {
  if (!som || !faixa || som.seeking) return;
  const t = som.currentTime;
  const rep = estado.repetir;
  if (rep) {
    const falta = fimDoTrecho(rep[1]) - t;
    if (falta <= 0.02) return recomecar();
    // o aviso de tempo do navegador vem de 4 em 4 por segundo: o fim do trecho precisa de hora certa
    clearTimeout(volta);
    if (falta < 0.6 && !som.paused) volta = window.setTimeout(acompanhar, (falta * 1000) / estado.velocidade);
  }
  const k = posicaoNoTempo(faixa.marcas, t);
  if (k > estado.i) ouviu(estado.i, k);
  mudar({ tempo: t, i: k, trecho: faixa.marcas[k][0] });
}

function recomecar() {
  const rep = estado.repetir;
  if (!rep || !som) return;
  ouviu(rep[0], rep[1] + 1);
  irPara(rep[0]);
}

function posicaoNaTelaBloqueada() {
  if (!som || !faixa || !("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.setPositionState({
      duration: faixa.duracao,
      playbackRate: som.playbackRate,
      position: Math.min(som.currentTime, faixa.duracao),
    });
  } catch {
    /* navegador sem suporte */
  }
}

function criarSom(): HTMLAudioElement {
  const a = new Audio();
  a.preload = "auto";
  a.addEventListener("play", () => mudar({ tocando: true, erro: false }));
  a.addEventListener("pause", () => {
    if (!a.ended) mudar({ tocando: false });
  });
  a.addEventListener("waiting", () => mudar({ carregando: true }));
  a.addEventListener("playing", () => {
    renovou = false;
    mudar({ carregando: false });
    posicaoNaTelaBloqueada();
  });
  a.addEventListener("canplay", () => mudar({ carregando: false }));
  a.addEventListener("seeked", () => {
    acompanhar();
    posicaoNaTelaBloqueada();
  });
  a.addEventListener("timeupdate", acompanhar);
  a.addEventListener("ended", acabou);
  a.addEventListener("error", () => void falhou());
  if ("mediaSession" in navigator) {
    const m = navigator.mediaSession;
    m.setActionHandler("play", () => alternar());
    m.setActionHandler("pause", () => alternar());
    m.setActionHandler("previoustrack", voltar);
    m.setActionHandler("nexttrack", avancar);
  }
  return a;
}

/** Fim do arquivo: repete, emenda no bloco seguinte da matéria ou para, conforme a opção dele. */
function acabou() {
  if (!faixa) return;
  if (estado.repetir) return recomecar();
  ouviu(estado.i, faixa.marcas.length);
  const prox = estado.emendar ? proximoDe(faixa.blocoId) : null;
  if (prox) void tocarBloco(prox);
  else mudar({ tocando: false, tempo: faixa.duracao });
}

/** O endereço do arquivo vence em um dia: na primeira falha pede outro e continua de onde estava. */
async function falhou() {
  if (!som || !faixa || !som.getAttribute("src")) return;
  const f = faixa;
  if (renovou) return mudar({ erro: true, tocando: false, carregando: false });
  renovou = true;
  mudar({ carregando: true });
  try {
    f.url = await enderecoDoAudio(f.arquivo);
    if (faixa !== f) return;
    carregarNoSom(f, estado.tempo);
    await tocar();
  } catch {
    faixas.delete(f.blocoId);
    if (faixa === f) mudar({ erro: true, tocando: false, carregando: false });
  }
}

function carregarNoSom(f: FaixaLei, t: number) {
  som ??= criarSom();
  som.src = f.url;
  som.defaultPlaybackRate = estado.velocidade;
  som.playbackRate = estado.velocidade;
  som.currentTime = t;
}

async function tocar() {
  try {
    await som?.play();
  } catch (e) {
    // trocar de arquivo no meio aborta o play anterior: não é erro
    if ((e as DOMException).name === "NotAllowedError") mudar({ tocando: false, carregando: false });
  }
}

/** Busca a faixa antes da hora, para o toque em "ouvir" sair na mesma hora. */
export function prepararAudio(blocoId: string): Promise<FaixaLei | null> {
  let p = faixas.get(blocoId);
  if (!p) {
    p = buscarFaixa(blocoId);
    faixas.set(blocoId, p);
    p.catch(() => faixas.delete(blocoId));
  }
  return p;
}

/** Toca um bloco a partir do trecho b (ou do começo); com `ate`, repete de b até ele. */
export async function tocarBloco(blocoId: string, b?: number, ate?: number) {
  if (faixa?.blocoId !== blocoId || estado.blocoId !== blocoId) {
    som?.pause();
    faixa = null;
    mudar({ ...FECHADO, blocoId, carregando: true, trecho: null });
    let f: FaixaLei | null = null;
    try {
      f = await prepararAudio(blocoId);
    } catch {
      /* sem internet */
    }
    if (estado.blocoId !== blocoId) return; // fechou ou trocou enquanto buscava
    if (!f || !f.marcas.length) return mudar({ erro: true, carregando: false });
    faixa = f;
    renovou = false;
    const k = b === undefined ? 0 : posicaoDoTrecho(f.marcas, b);
    mudar({ duracao: f.duracao, i: k, trecho: f.marcas[k][0], tempo: f.marcas[k][1] });
    carregarNoSom(f, k === 0 ? 0 : f.marcas[k][1]);
    const prox = estado.emendar ? proximoDe(blocoId) : null;
    if (prox) prepararAudio(prox).catch(() => {});
  }
  if (!faixa) return;
  const ini = b === undefined ? 0 : posicaoDoTrecho(faixa.marcas, b);
  const fim = ate === undefined ? ini : Math.max(ini, posicaoDoTrecho(faixa.marcas, ate));
  mudar({ repetir: ate === undefined ? null : [ini, fim] });
  irPara(ini);
}

function irPara(k: number) {
  if (!som || !faixa) return;
  clearTimeout(volta);
  mudar({ i: k, trecho: faixa.marcas[k][0], tempo: faixa.marcas[k][1] });
  som.currentTime = k === 0 ? 0 : faixa.marcas[k][1];
  if (som.paused) void tocar();
}

/** Vai para outro trecho. Repetindo um só, a repetição vai junto; fora do pedaço marcado, acaba. */
function mover(k: number) {
  const rep = estado.repetir;
  if (rep && rep[0] === rep[1]) mudar({ repetir: [k, k] });
  else if (rep && (k < rep[0] || k > rep[1])) mudar({ repetir: null });
  irPara(k);
}

export function alternar() {
  if (estado.erro && estado.blocoId) {
    const { blocoId, trecho } = estado;
    faixas.delete(blocoId);
    faixa = null;
    return void tocarBloco(blocoId, trecho ?? undefined);
  }
  if (!som || !faixa) return;
  if (som.paused) {
    if (som.ended) irPara(0);
    else void tocar();
  } else som.pause();
}

/** Volta ao começo do trecho; se acabou de começar, ao trecho anterior. */
export function voltar() {
  if (!som || !faixa) return;
  const passou = som.currentTime - faixa.marcas[estado.i][1];
  mover(passou > VOLTA_NO_MESMO * estado.velocidade ? estado.i : Math.max(0, estado.i - 1));
}

export function avancar() {
  if (faixa) mover(Math.min(faixa.marcas.length - 1, estado.i + 1));
}

export function mudarVelocidade() {
  const v = VELOCIDADES[(VELOCIDADES.indexOf(estado.velocidade) + 1) % VELOCIDADES.length];
  if (som) som.defaultPlaybackRate = som.playbackRate = v;
  mudar({ velocidade: v });
  posicaoNaTelaBloqueada();
  try {
    localStorage.setItem(CHAVE_VELOCIDADE, String(v));
  } catch {
    /* sem localStorage */
  }
}

/** Repetir o trecho que está tocando, ou parar de repetir. */
export function alternarRepeticao() {
  clearTimeout(volta);
  mudar({ repetir: estado.repetir ? null : [estado.i, estado.i] });
}

/** Liga ou desliga o passar sozinho para o próximo bloco. */
export function alternarEmendar() {
  const emendar = !estado.emendar;
  mudar({ emendar });
  try {
    localStorage.setItem(CHAVE_EMENDAR, emendar ? "sim" : "nao");
  } catch {
    /* sem localStorage */
  }
}

export function fecharAudio() {
  clearTimeout(volta);
  faixa = null;
  if (som) {
    som.pause();
    som.removeAttribute("src");
    som.load();
  }
  if (estado.blocoId) mudar({ ...FECHADO });
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
}

/** Quem sabe a ordem dos blocos é a página. */
export function definirProximo(f: (blocoId: string) => string | null) {
  proximoDe = f;
}

estado.velocidade = lerVelocidade();
estado.emendar = lerEmendar();
