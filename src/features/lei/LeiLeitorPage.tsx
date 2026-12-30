import "./lei.css";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Headphones, ListChecks, Maximize, Minimize, Minus, PenLine, Plus, RotateCcw } from "lucide-react";
import {
  guardarRevisao,
  revisaoDoBloco,
  salvarLeiLeitura,
  useLeiAudios,
  useLeiBlocos,
  useLeiGrifoMutations,
  useLeiGrifos,
  useLeiLeitura,
  useLeiLeituras,
  useLeiRevisoes,
  useLeiTexto,
  type BlocoLei,
  type LeituraSalva,
} from "@/api/leiSeca";
import { useBateriaDaLei } from "@/api/baterias";
import { useConcursoMaterias } from "@/api/materias";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { FullScreenSpinner } from "@/components/Spinner";
import { useGrifar } from "@/features/cadernos/useGrifar";
import { AreaCaneta, type Mapa } from "@/features/conteudos/AreaCaneta";
import { acertou, estaResolvida } from "@/features/conteudos/questaoModelo";
import type { LeiLeitura } from "@/types/db";
import { alternar, audioAgora, definirRoteiro, fecharAudio, lerSo, prepararAudio, tocarBloco, trechosOuvidos, useAudioLei } from "./audioLei";
import { BotaoEstrelas } from "./BotaoEstrelas";
import { comEstrelas, escolherEstrelas, filtroDaVoz, useEstrelas } from "./estrelas";
import { QuestoesDaEstrela, type AlvoQuestoes } from "./QuestoesDaEstrela";
import { RemissaoLei } from "./RemissaoLei";
import { filaDaRevisao, parouEm, terminou } from "./revisaoLei";
import { ALTURA_TOCADOR, TocadorLei } from "./TocadorLei";
import { caiNaMateria, chaveArtigo, htmlDoBloco, lidosDoBloco, palavrasDoArtigo, rotuloArtigo, rotulosDasIdeias, rotulosDosTrechos, siglaDaLei, trechoDaLei, type ArtigoLei, type Remissao } from "./textoLei";
import { useTelaCheia } from "./useTelaCheia";

/**
 * Leitor de um bloco de lei: ler, grifar e acompanhar. Cada artigo é dado como lido sozinho, pelo
 * tempo que ficou na tela (ou tocando no círculo), e a leitura reabre no trecho em que parou.
 * Com ?revisao=, o bloco seguinte vem da fila da revisão, e a leitura normal não é mexida.
 * O botão ★ deixa no texto e na voz só os artigos com tantas questões ou mais (ver estrelas.ts).
 */

const FONTE_MIN = 13;
const FONTE_MAX = 23;
const FONTE_PADRAO = 16;
const CHAVE_FONTE = "lei.fonte";
/** Ritmo máximo de quem está lendo de verdade: mais rápido que isso é só rolagem. */
const PALAVRAS_POR_SEGUNDO = 8;
/** Onde a marca do áudio está na tela: um trecho da lei ou uma caixa roxa. */
const naTela = (raiz: HTMLElement | null, b: number) => raiz?.querySelector<HTMLElement>(`[data-b="${b}"], [data-i="${b}"]`);
/**
 * Onde a caneta prende os riscos: o título, os trechos e as caixas de cada artigo. O nome sai do
 * artigo e do lugar dentro dele, para o risco não mudar de dono se entrar outro artigo antes.
 */
const mapaDaLei = (blocoId: string): Mapa => {
  const chave = (artigo: HTMLElement) => `l:${blocoId}:${artigo.dataset.a}`;
  return {
    cards: ".artigo[data-a]",
    chave,
    textos: (artigo) =>
      [...artigo.querySelectorAll<HTMLElement>("h2, [data-b], [data-i]")].map((el) => {
        const onde = el.dataset.b ?? el.dataset.i;
        return { el, chave: `${chave(artigo)}:${onde ? +(Number(onde) % 10_000).toFixed(2) : "titulo"}` };
      }),
  };
};
/** Artigo ouvido até aqui conta como lido. */
const PARTE_OUVIDA = 0.8;
/** Tempo máximo entre os dois toques que levam a voz a um trecho. */
const DOIS_TOQUES_MS = 450;
/** Sem tocar na tela por esse tempo, a leitura para de contar. */
const PARADO_MS = 120_000;

function lerFonte(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_FONTE));
    return v >= FONTE_MIN && v <= FONTE_MAX ? v : FONTE_PADRAO;
  } catch {
    return FONTE_PADRAO;
  }
}

function lerLocal(id: string): LeituraSalva | null {
  try {
    const l = JSON.parse(localStorage.getItem(`lei.leitura.${id}`) ?? "null") as LeituraSalva | null;
    return l && Array.isArray(l.lidos) ? l : null;
  } catch {
    return null;
  }
}

function gravarLocal(l: LeituraSalva) {
  try {
    localStorage.setItem(`lei.leitura.${l.bloco_id}`, JSON.stringify(l));
  } catch {
    /* sem localStorage */
  }
}

const hora = (l: { atualizado_em: string } | null | undefined) => (l ? Date.parse(l.atualizado_em) || 0 : 0);

// O texto entra uma vez só; grifos e ✓ mexem direto no DOM (ver ancoras.ts).
const Texto = memo(function Texto({
  html,
  fonte,
  raizRef,
}: {
  html: string;
  fonte: number;
  raizRef: RefObject<HTMLDivElement | null>;
}) {
  // o objeto precisa ser o mesmo: com um novo, o React remonta o HTML ao mudar a letra e apaga os grifos
  const conteudo = useMemo(() => ({ __html: html }), [html]);
  return <div ref={raizRef} className="lei" style={{ fontSize: fonte }} dangerouslySetInnerHTML={conteudo} />;
});

export function LeiLeitorPage() {
  const { blocoId, concursoId } = useParams();
  const { data: blocos, isLoading: l1 } = useLeiBlocos();
  const { data: texto, isLoading: l2 } = useLeiTexto(blocoId);
  const bloco = blocos?.find((b) => b.id === blocoId);
  const { data: audios } = useLeiAudios();
  const navegar = useNavigate();
  const lista = `/concurso/${concursoId}/lei-seca`;
  const noAudio = useAudioLei((e) => e.blocoId);
  const rotaRef = useRef(blocoId);
  rotaRef.current = blocoId;

  // revisão: "todas" ou a matéria escolhida na lista
  const [params, setParams] = useSearchParams();
  const revisao = params.get("revisao");
  const busca = revisao ? `?revisao=${revisao}` : "";
  const qc = useQueryClient();
  const { data: vinculos, isLoading: l3 } = useConcursoMaterias();
  const { data: leituras, isLoading: l4 } = useLeiLeituras(!!revisao);
  const { isLoading: l5 } = useLeiRevisoes(!!revisao);
  const naRevisao = useMemo(() => {
    const minhas = new Set((vinculos ?? []).filter((v) => v.concurso_id === concursoId).map((v) => v.materia_id));
    return (blocos ?? []).filter((b) => minhas.has(b.materia_id) && (revisao === "todas" || caiNaMateria(b, revisao)));
  }, [blocos, vinculos, concursoId, revisao]);
  // só os artigos mais cobrados: na leitura, o nível é o da lei; na revisão, um só para a fila toda
  const escolha = useEstrelas();
  const nivelDe = useCallback((b: { lei: string }) => (revisao ? escolha.revisao : (escolha.leis[b.lei] ?? 0)), [revisao, escolha]);
  const pedido = params.get("art");
  const pedidoFora = !!bloco && !!pedido && !comEstrelas(bloco.indice, nivelDe(bloco)).some((a) => chaveArtigo(a) === pedido);
  // o artigo que ele procurou aparece mesmo sem as estrelas
  const estrelas = bloco && !pedidoFora ? nivelDe(bloco) : 0;
  const escolher = useCallback(
    (n: number) => {
      if (!bloco) return;
      escolherEstrelas(revisao ? "revisao" : { lei: bloco.lei }, n);
      if (pedido)
        setParams(
          (p) => {
            p.delete("art");
            return p;
          },
          { replace: true }
        );
    },
    [bloco, revisao, pedido, setParams]
  );
  useEffect(() => {
    lerSo(filtroDaVoz(blocos ?? [], (b) => (b.id === blocoId ? estrelas : nivelDe(b))));
  }, [blocos, blocoId, estrelas, nivelDe]);
  useEffect(() => () => lerSo(null), []);

  /** O que vem depois deste bloco na fila. Lê o progresso na hora: a voz pode estar com a tela apagada. */
  const depoisDe = useCallback(
    (id: string) =>
      filaDaRevisao(naRevisao, leituras, qc.getQueryData(["lei_revisoes"]), escolha.revisao).find((x) => x.bloco.id !== id),
    [naRevisao, leituras, qc, escolha.revisao]
  );
  /** Os blocos da matéria que têm o que ler: os que ficaram sem nenhum artigo são pulados. */
  const daMateria = useCallback(
    (id: string | undefined) => {
      const b = blocos?.find((x) => x.id === id);
      return (blocos ?? []).filter((x) => x.materia_id === b?.materia_id && (x.id === id || comEstrelas(x.indice, nivelDe(x)).length > 0));
    },
    [blocos, nivelDe]
  );
  // já contou como revisado ao chegar ao fim: o botão do fim da página não conta de novo
  const contouRef = useRef<string | null>(null);
  const contar = useCallback(
    (id: string) => {
      if (contouRef.current === id) return;
      contouRef.current = id;
      guardarRevisao(qc, terminou(revisaoDoBloco(id), id, new Date().toISOString()));
    },
    [qc]
  );
  const anotar = useCallback(
    (id: string, posicao: number) => {
      contouRef.current = null;
      guardarRevisao(qc, parouEm(revisaoDoBloco(id), id, posicao, new Date().toISOString()));
    },
    [qc]
  );

  // o áudio emenda no bloco seguinte (o da matéria ou o da fila da revisão), e a página vai junto
  useEffect(() => {
    definirRoteiro({
      acabou: revisao ? contar : undefined,
      proximo: (id) => {
        if (revisao) {
          const x = depoisDe(id);
          return x && audios?.has(x.bloco.id) ? { id: x.bloco.id, trecho: x.revisao?.posicao ?? undefined } : null;
        }
        const seus = daMateria(id);
        const prox = seus[seus.findIndex((x) => x.id === id) + 1];
        return prox && audios?.has(prox.id) ? { id: prox.id } : null;
      },
    });
  }, [audios, revisao, contar, depoisDe, daMateria]);
  useEffect(() => {
    if (noAudio && noAudio !== rotaRef.current) navegar(`${lista}/${noAudio}${busca}`, { replace: true });
  }, [noAudio, navegar, lista, busca]);
  // abriu outro bloco por conta própria, ou saiu da leitura: o áudio para
  useEffect(() => {
    if (audioAgora().blocoId && audioAgora().blocoId !== blocoId) fecharAudio();
  }, [blocoId]);
  useEffect(() => fecharAudio, []);

  if (l1 || l2 || (revisao && (l3 || l4 || l5))) return <FullScreenSpinner />;
  if (!bloco || !texto) {
    return <EmptyState icon="⚖️" title="Texto não encontrado" message="Volte para a Lei seca e escolha outro bloco." />;
  }
  const seus = daMateria(bloco.id);
  const aqui = seus.findIndex((b) => b.id === bloco.id);
  return (
    <Leitor
      key={`${bloco.id}${busca}*${estrelas}`}
      bloco={bloco}
      anterior={revisao ? undefined : seus[aqui - 1]}
      proximo={revisao ? depoisDe(bloco.id)?.bloco : seus[aqui + 1]}
      estrelas={estrelas}
      aoEscolherEstrelas={escolher}
      artigos={texto.artigos}
      remissoes={texto.remissoes}
      questoes={texto.questoes}
      lista={lista}
      temAudio={!!audios?.has(bloco.id)}
      revendo={revisao ? { busca, anotar, contar } : null}
    />
  );
}

/** O bloco aberto pela revisão, e não pela leitura normal. */
interface Revendo {
  /** o que vai no endereço para continuar na revisão */
  busca: string;
  anotar: (blocoId: string, posicao: number) => void;
  contar: (blocoId: string) => void;
}

/** Atalho para as questões que se fazem depois de ler este bloco (só aparece quando há). */
function QuestoesDaLei({ blocoId }: { blocoId: string }) {
  const { concursoId } = useParams();
  const { data: b } = useBateriaDaLei(blocoId);
  if (!b?.questoes.length) return null;
  const total = b.questoes.length;
  const feitas = b.questoes.filter((q) => estaResolvida(q));
  const certas = feitas.filter((q) => acertou(q)).length;
  return (
    <Link
      to={`/concurso/${concursoId}/baterias/${b.id}`}
      state={{ daLei: true }}
      className="mt-3 flex items-center gap-3 rounded-xl border border-gold/50 bg-gold/10 px-3.5 py-3 transition-colors hover:bg-gold/15"
    >
      <ListChecks className="size-5 shrink-0 text-gold" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold leading-snug text-txt">Questões: {b.nome.replace(/^[^·]*·\s*/, "")}</span>
        <span className="mt-0.5 block text-xs text-dim">
          {feitas.length ? `${feitas.length} de ${total} feitas · ${certas} ${certas === 1 ? "certa" : "certas"}` : `${total} questões`}
        </span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-gold" aria-hidden />
    </Link>
  );
}

function Leitor({
  bloco,
  anterior,
  proximo,
  estrelas,
  aoEscolherEstrelas,
  artigos,
  remissoes,
  questoes,
  lista,
  temAudio,
  revendo,
}: {
  bloco: BlocoLei;
  anterior: BlocoLei | undefined;
  proximo: BlocoLei | undefined;
  /** só os artigos com tantas questões ou mais; 0 = todos */
  estrelas: number;
  aoEscolherEstrelas: (n: number) => void;
  artigos: ArtigoLei[];
  remissoes: Remissao[];
  /** as questões de cada ★ (ver lei_blocos.questoes) */
  questoes: Record<string, string[]> | undefined;
  lista: string;
  temAudio: boolean;
  revendo: Revendo | null;
}) {
  const naRevisao = !!revendo;
  const anotarRevisao = revendo?.anotar;
  // quantas vezes já tinha revisado quando abriu
  const [vezes] = useState(() => (naRevisao ? (revisaoDoBloco(bloco.id)?.vezes ?? 0) : 0));
  const qc = useQueryClient();
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const { data: leitura, isFetched: leituraPronta } = useLeiLeitura(bloco.id);
  const { data: grifos } = useLeiGrifos(bloco.id);
  const gravar = useLeiGrifoMutations(bloco.id);

  const html = useMemo(() => htmlDoBloco(artigos, remissoes, estrelas), [artigos, remissoes, estrelas]);
  /** Os artigos que estão na tela. */
  const aMostra = useMemo(() => comEstrelas(bloco.indice, estrelas), [bloco.indice, estrelas]);
  const raizRef = useRef<HTMLDivElement | null>(null);
  const barraRef = useRef<HTMLDivElement | null>(null);
  const [topo, setTopo] = useState({ cab: 0, barra: 56 });
  const topoRef = useRef(topo);
  topoRef.current = topo;
  const linha = useCallback(() => topoRef.current.cab + topoRef.current.barra, []);
  const [pronto, setPronto] = useState(false);
  const [fonte, setFonte] = useState(lerFonte);
  const [cheia, alternarCheia] = useTelaCheia(raizRef, linha);
  const ouvindo = useAudioLei((e) => e.blocoId === bloco.id);
  const trecho = useAudioLei((e) => (e.blocoId === bloco.id ? e.trecho : null));
  const tocando = useAudioLei((e) => e.blocoId === bloco.id && e.tocando);
  const [seguindo, setSeguindo] = useState(true);
  const [caneta, setCaneta] = useState(false);
  const canetaRef = useRef(caneta);
  canetaRef.current = caneta;
  const mapaCaneta = useMemo(() => mapaDaLei(bloco.id), [bloco.id]);
  // o (!) ou as questões da ★; se a voz estava lendo, ela espera e continua quando fechar
  const [remissao, setRemissao] = useState<Remissao | null>(null);
  const [alvoQuestoes, setAlvoQuestoes] = useState<AlvoQuestoes | null>(null);
  const calouRef = useRef(false);
  const fecharJanela = useCallback(() => {
    setRemissao(null);
    setAlvoQuestoes(null);
    if (calouRef.current && audioAgora().blocoId === bloco.id && !audioAgora().tocando) alternar();
    calouRef.current = false;
  }, [bloco.id]);
  const { barra, fecharGrifo, abrirGrifo } = useGrifar({
    raizRef,
    pronto,
    grifos,
    gravar,
    cheia,
    ouvir: temAudio
      ? (ini, fim, repetir) => {
          setSeguindo(true);
          void tocarBloco(bloco.id, ini, repetir ? fim : undefined);
        }
      : undefined,
    acima: ouvindo ? ALTURA_TOCADOR : 0,
  });

  useLayoutEffect(() => setPronto(true), []);

  // a barra do leitor gruda logo abaixo do cabeçalho do site (que só existe no celular)
  useLayoutEffect(() => {
    const cab = document.querySelector<HTMLElement>("header.sticky");
    const el = barraRef.current;
    const medir = () =>
      setTopo({
        cab: cab && cab.offsetParent !== null ? cab.getBoundingClientRect().height : 0,
        barra: el?.getBoundingClientRect().height ?? 56,
      });
    medir();
    const ro = new ResizeObserver(medir);
    if (cab) ro.observe(cab);
    if (el) ro.observe(el);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  // ---- progresso: neste aparelho na hora; no banco logo depois, para valer nos outros
  const [estado, setEstado] = useState<LeituraSalva>(() => ({
    bloco_id: bloco.id,
    lidos: [],
    voltas: 0,
    posicao: 0,
    concluido_em: null,
    atualizado_em: new Date(0).toISOString(),
  }));
  const estadoRef = useRef(estado);
  const envioRef = useRef<{ timer: number; enviar: () => void } | null>(null);
  const abriuRef = useRef(false);

  const adotar = useCallback((l: LeituraSalva) => {
    estadoRef.current = l;
    setEstado(l);
    gravarLocal(l); // também o que veio de outro aparelho: abre no lugar certo mesmo sem internet
  }, []);

  const enviarDepois = useCallback((l: LeituraSalva) => {
    if (envioRef.current) clearTimeout(envioRef.current.timer);
    const enviar = () => {
      envioRef.current = null;
      void salvarLeiLeitura(l);
    };
    envioRef.current = { timer: window.setTimeout(enviar, 700), enviar };
  }, []);

  const guardar = useCallback(
    (mud: Partial<Pick<LeituraSalva, "lidos" | "voltas" | "posicao" | "concluido_em">>) => {
      const l = { ...estadoRef.current, ...mud, atualizado_em: new Date().toISOString() };
      adotar(l);
      // a lista mostra o progresso novo sem buscar de novo
      qc.setQueryData<LeiLeitura[]>(["lei_leituras"], (x) =>
        x ? [...x.filter((y) => y.bloco_id !== bloco.id), { ...l, user_id: "" }] : x
      );
      enviarDepois(l);
    },
    [adotar, bloco.id, enviarDepois, qc]
  );

  // saiu do texto, trocou de aplicativo ou apagou a tela antes de enviar: envia já
  useEffect(() => {
    const enviarJa = () => {
      if (!envioRef.current) return;
      clearTimeout(envioRef.current.timer);
      envioRef.current.enviar();
    };
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") enviarJa();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    return () => {
      document.removeEventListener("visibilitychange", aoEsconder);
      enviarJa();
    };
  }, []);

  const total = aMostra.length;
  const lidos = lidosDoBloco(aMostra, estado.lidos);
  const completo = lidos >= total;

  /** Troca os artigos lidos; fechar o bloco conta uma volta, reabrir desconta. */
  const mudarLidos = useCallback(
    (novos: string[]) => {
      const antes = lidosDoBloco(bloco.indice, estadoRef.current.lidos) >= bloco.indice.length;
      const agora = lidosDoBloco(bloco.indice, novos) >= bloco.indice.length;
      const { voltas, concluido_em } = estadoRef.current;
      if (agora && !antes) guardar({ lidos: novos, voltas: voltas + 1, concluido_em: new Date().toISOString() });
      else if (!agora && antes) guardar({ lidos: novos, voltas: Math.max(0, voltas - 1), concluido_em: null });
      else guardar({ lidos: novos, concluido_em });
    },
    [bloco.indice, guardar]
  );

  const irAoArtigo = useCallback(
    (chave: string, comportamento: ScrollBehavior = "smooth") => {
      const el = raizRef.current?.querySelector<HTMLElement>(`.artigo[data-a="${CSS.escape(chave)}"]`);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - linha() - 4, behavior: comportamento });
    },
    [linha]
  );

  const irAoTrecho = useCallback(
    (b: number) => {
      if (!b) return window.scrollTo({ top: 0, behavior: "instant" });
      const todos = [...(raizRef.current?.querySelectorAll<HTMLElement>("[data-b]") ?? [])];
      // parou num artigo que as estrelas tiraram da tela: vai para o seguinte
      const el = naTela(raizRef.current, b) ?? todos.find((x) => Number(x.dataset.b) >= b) ?? todos.at(-1);
      if (!el) return;
      // no primeiro trecho do artigo, mostra também o título dele
      const alvo = el.closest(".artigo")?.querySelector("[data-b]") === el ? (el.closest(".artigo") as HTMLElement) : el;
      window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - linha() - 8, behavior: "instant" });
    },
    [linha]
  );

  // o navegador não restaura a rolagem antiga por cima do trecho salvo
  useEffect(() => {
    const antes = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = antes;
    };
  }, []);

  // ao abrir: o artigo pedido na busca (?art=), senão o trecho em que parou (o mais recente entre este
  // aparelho e o banco). Internet ruim não segura a leitura: abre com o que está aqui.
  const [cansou, setCansou] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setCansou(true), 1200);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!pronto || abriuRef.current || !(leituraPronta || cansou)) return;
    abriuRef.current = true;
    const aqui = lerLocal(bloco.id);
    const vale = aqui && hora(aqui) > hora(leitura) ? aqui : leitura;
    if (vale) {
      const { bloco_id, lidos: li, voltas, posicao, concluido_em, atualizado_em } = vale;
      adotar({ bloco_id, lidos: li, voltas, posicao, concluido_em, atualizado_em });
      if (vale === aqui && leituraPronta) enviarDepois(aqui); // o banco ficou para trás deste aparelho
    }
    const pedido = params.get("art");
    requestAnimationFrame(() => {
      const voz = audioAgora();
      if (voz.blocoId === bloco.id) irAoTrecho(voz.trecho ?? 0); // chegou aqui pelo áudio
      else if (pedido) irAoArtigo(pedido, "instant");
      else if (naRevisao) irAoTrecho(revisaoDoBloco(bloco.id)?.posicao ?? 0);
      else if (vale && vale.posicao > 0 && lidosDoBloco(aMostra, vale.lidos) < aMostra.length) irAoTrecho(vale.posicao);
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
  }, [pronto, leituraPronta, cansou, leitura, bloco, aMostra, params, adotar, enviarDepois, irAoArtigo, irAoTrecho, naRevisao]);

  // leu mais em outro aparelho (ou o banco demorou a responder): continua de lá
  useEffect(() => {
    if (!abriuRef.current || !leitura || hora(leitura) <= hora(estadoRef.current)) return;
    const { bloco_id, lidos: li, voltas, posicao, concluido_em, atualizado_em } = leitura;
    const mudou = posicao !== estadoRef.current.posicao;
    adotar({ bloco_id, lidos: li, voltas, posicao, concluido_em, atualizado_em });
    if (mudou && posicao > 0 && !params.get("art") && !naRevisao) irAoTrecho(posicao);
  }, [leitura, adotar, irAoTrecho, params, naRevisao]);

  // o ✓ de cada artigo acompanha o progresso
  useEffect(() => {
    const s = new Set(estado.lidos);
    raizRef.current?.querySelectorAll<HTMLElement>(".artigo[data-a]").forEach((el) => {
      const lido = s.has(el.dataset.a!);
      el.classList.toggle("lido", lido);
      el.querySelector(".tique")?.setAttribute("aria-pressed", String(lido));
    });
  }, [estado.lidos, pronto]);

  // trecho no alto da tela, guardado quando a rolagem descansa (na revisão, só a voz guarda o lugar)
  useEffect(() => {
    if (naRevisao) return;
    let t = 0;
    const anotar = () => {
      if (!abriuRef.current || !raizRef.current?.isConnected) return;
      if (audioAgora().blocoId === bloco.id && audioAgora().tocando) return; // vale o trecho da voz
      const y = linha() + 6;
      for (const el of raizRef.current.querySelectorAll<HTMLElement>("[data-b]")) {
        if (el.getBoundingClientRect().bottom <= y) continue;
        const b = Number(el.dataset.b);
        if (b !== estadoRef.current.posicao && (window.scrollY > 40 || estadoRef.current.posicao > 0)) guardar({ posicao: b });
        return;
      }
    };
    const rolou = () => {
      clearTimeout(t);
      t = window.setTimeout(anotar, 350);
    };
    window.addEventListener("scroll", rolou, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", rolou);
    };
  }, [bloco.id, guardar, linha, naRevisao]);

  // ---- áudio: o trecho que está sendo lido fica marcado, e a tela vai com ele
  useEffect(() => {
    if (temAudio) prepararAudio(bloco.id).catch(() => {});
  }, [temAudio, bloco.id]);

  const rotulos = useMemo(() => rotulosDosTrechos(artigos), [artigos]);
  const donos = useMemo(() => rotulosDasIdeias(remissoes), [remissoes]);
  const nomes = useMemo(() => new Map([...rotulos, ...donos]), [rotulos, donos]);

  const levarAoTrecho = useCallback(
    (b: number, sempre: boolean) => {
      const el = naTela(raizRef.current, b);
      if (!el) return;
      const secao = el.closest<HTMLElement>(".artigo");
      const alto = (secao?.querySelector("[data-b]") === el ? secao : el).getBoundingClientRect().top;
      const rodape = document.querySelector(".tocador-lei > div")?.getBoundingClientRect().top ?? window.innerHeight;
      const cabe = alto >= linha() && el.getBoundingClientRect().bottom <= rodape - 24;
      if (cabe && !sempre) return;
      window.scrollTo({ top: alto + window.scrollY - linha() - (rodape - linha()) * 0.18, behavior: document.hidden ? "instant" : "smooth" });
    },
    [linha]
  );
  const seguindoRef = useRef(seguindo);
  seguindoRef.current = seguindo;

  useEffect(() => {
    const el = trecho === null ? null : naTela(raizRef.current, trecho);
    if (!el) return;
    el.classList.add("falando");
    // rolou para outro lugar, mas a voz já chegou no que está na tela: volta a acompanhar
    const r = el.getBoundingClientRect();
    const aVista = r.top >= linha() && r.bottom <= window.innerHeight - ALTURA_TOCADOR;
    // com a caneta na mão a página fica parada: rolar no meio de um risco estraga o desenho
    if (seguindoRef.current) {
      if (!canetaRef.current) levarAoTrecho(trecho!, false);
    } else if (aVista) setSeguindo(true);
    return () => el.classList.remove("falando");
  }, [trecho, levarAoTrecho, linha]);

  // rolar com o dedo (ou roda, teclado, barra de rolagem) solta a tela da voz
  useEffect(() => {
    if (!ouvindo) return;
    const soltar = (e: Event) => {
      if ((e.target as HTMLElement).closest?.(".tocador-lei")) return;
      // um dedo com a caneta ligada é risco; dois dedos rolam
      if (e.type === "touchmove" && canetaRef.current && (e as TouchEvent).touches.length < 2) return;
      if (e.type === "keydown" && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes((e as KeyboardEvent).key)) return;
      if (e.type === "mousedown" && (e as MouseEvent).clientX < document.documentElement.clientWidth) return;
      setSeguindo(false);
    };
    const eventos = ["wheel", "touchmove", "keydown", "mousedown"] as const;
    eventos.forEach((e) => window.addEventListener(e, soltar, { passive: true }));
    return () => eventos.forEach((e) => window.removeEventListener(e, soltar));
  }, [ouvindo]);

  // voltou para a tela depois de ouvir com ela apagada: mostra onde a voz está
  useEffect(() => {
    if (!ouvindo) return;
    const aoVoltar = () => {
      const b = audioAgora().trecho;
      if (document.visibilityState === "visible" && b !== null && seguindoRef.current && !canetaRef.current) levarAoTrecho(b, false);
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, [ouvindo, levarAoTrecho]);

  // ouvir também é ler: guarda onde está e dá como lido o artigo ouvido
  useEffect(() => {
    if (trecho === null) return;
    const daLei = trechoDaLei(trecho);
    if (anotarRevisao) {
      if (tocando) anotarRevisao(bloco.id, daLei);
      return;
    }
    if (!abriuRef.current) return;
    if (tocando && daLei !== estadoRef.current.posicao) guardar({ posicao: daLei });
    const ouvidos = trechosOuvidos(bloco.id);
    const novos: string[] = [];
    artigos.forEach((a, i) => {
      const seus = [...rotulos.keys()].filter((b) => Math.floor(b / 10_000) === i + 1);
      if (seus.filter((b) => ouvidos.has(b)).length < seus.length * PARTE_OUVIDA) return;
      seus.forEach((b) => ouvidos.delete(b)); // para contar de novo, precisa ouvir de novo
      if (!estadoRef.current.lidos.includes(chaveArtigo(a))) novos.push(chaveArtigo(a));
    });
    if (novos.length) mudarLidos([...estadoRef.current.lidos, ...novos]);
  }, [trecho, tocando, artigos, rotulos, bloco.id, guardar, mudarLidos, anotarRevisao]);

  /** Começa do trecho que está no alto da tela. */
  function ouvir() {
    if (ouvindo) return fecharAudio();
    const y = linha() + 6;
    const el =
      window.scrollY > 40
        ? [...(raizRef.current?.querySelectorAll<HTMLElement>("[data-b]") ?? [])].find((x) => x.getBoundingClientRect().bottom > y)
        : undefined;
    setSeguindo(true);
    void tocarBloco(bloco.id, el ? Number(el.dataset.b) : undefined);
  }

  // dá o artigo como lido pelo tempo de tela: o tempo vai para o primeiro artigo não lido que está à
  // vista, e o fim dele precisa ter aparecido. Rolar depressa não marca nada.
  useEffect(() => {
    if (naRevisao) return;
    const precisa = new Map(artigos.map((a) => [chaveArtigo(a), palavrasDoArtigo(a) / PALAVRAS_POR_SEGUNDO]));
    const tempo = new Map<string, number>();
    const viuFim = new Set<string>();
    let mexeu = Date.now();
    const tocou = () => {
      mexeu = Date.now();
    };
    const iv = setInterval(() => {
      if (!abriuRef.current || document.visibilityState !== "visible" || Date.now() - mexeu > PARADO_MS) return;
      const s = new Set(estadoRef.current.lidos);
      const alto = linha();
      const baixo = window.innerHeight;
      let resta = 1;
      const prontos: string[] = [];
      for (const el of raizRef.current?.querySelectorAll<HTMLElement>(".artigo[data-a]") ?? []) {
        const r = el.getBoundingClientRect();
        if (r.bottom < alto) continue;
        if (r.top > baixo) break;
        const chave = el.dataset.a!;
        if (s.has(chave)) continue;
        if (r.bottom <= baixo + 8) viuFim.add(chave);
        const falta = (precisa.get(chave) ?? 0) - (tempo.get(chave) ?? 0);
        const usa = Math.min(resta, Math.max(0, falta));
        tempo.set(chave, (tempo.get(chave) ?? 0) + usa);
        resta -= usa;
        if (falta - usa <= 0 && viuFim.has(chave)) prontos.push(chave);
        if (resta <= 0) break;
      }
      if (prontos.length) mudarLidos([...estadoRef.current.lidos, ...prontos]);
    }, 1000);
    const eventos = ["scroll", "pointerdown", "keydown", "touchmove", "wheel"] as const;
    eventos.forEach((e) => window.addEventListener(e, tocou, { passive: true }));
    return () => {
      clearInterval(iv);
      eventos.forEach((e) => window.removeEventListener(e, tocou));
    };
  }, [artigos, linha, mudarLidos, naRevisao]);

  // toques no texto: ✓ do artigo, abrir um grifo e, com o áudio aberto, dois toques levam a voz ao trecho
  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return;
    let ultimo = { b: "", em: 0 };
    function aoClicar(e: MouseEvent) {
      const alvo = e.target as HTMLElement;
      const nota = alvo.closest<HTMLElement>(".nota, .juris, .cai");
      if (nota) {
        const ids = nota.dataset.q && questoes?.[nota.dataset.q];
        if (nota.dataset.q && !ids) return;
        fecharGrifo();
        calouRef.current = audioAgora().blocoId === bloco.id && audioAgora().tocando;
        if (calouRef.current) alternar();
        if (!ids) return setRemissao(remissoes[Number(nota.dataset.r)] ?? null);
        const trecho = nota.closest<HTMLElement>("[data-b]");
        const nome = trecho ? rotulos.get(Number(trecho.dataset.b)) : nota.closest(".artigo")?.querySelector("h2 b")?.textContent;
        return setAlvoQuestoes({ nome: nome ?? "", ids });
      }
      const tique = alvo.closest(".tique");
      if (tique) {
        const chave = tique.closest<HTMLElement>(".artigo")!.dataset.a!;
        const atuais = estadoRef.current.lidos;
        mudarLidos(atuais.includes(chave) ? atuais.filter((x) => x !== chave) : [...atuais, chave]);
        return;
      }
      const sel = window.getSelection();
      const trechoTocado = alvo.closest<HTMLElement>("[data-b]") ?? alvo.closest(".artigo")?.querySelector<HTMLElement>("[data-b]");
      if (trechoTocado && audioAgora().blocoId === bloco.id) {
        const b = trechoTocado.dataset.b!;
        const segundo = ultimo.b === b && e.timeStamp - ultimo.em <= DOIS_TOQUES_MS;
        ultimo = segundo ? { b: "", em: 0 } : { b, em: e.timeStamp };
        if (segundo) {
          sel?.removeAllRanges(); // no computador, dois cliques selecionam a palavra
          fecharGrifo();
          setSeguindo(true);
          return void tocarBloco(bloco.id, Number(b));
        }
      }
      if (sel && !sel.isCollapsed && raiz!.contains(sel.anchorNode)) return; // está selecionando para grifar
      const mark = alvo.closest<HTMLElement>("mark.gr[data-h]");
      if (mark) abrirGrifo(mark.dataset.h!);
      else fecharGrifo();
    }
    raiz.addEventListener("click", aoClicar);
    return () => raiz.removeEventListener("click", aoClicar);
  }, [bloco.id, remissoes, questoes, rotulos, mudarLidos, abrirGrifo, fecharGrifo]);

  function mudarCaneta(ligar: boolean) {
    if (ligar) {
      window.getSelection()?.removeAllRanges();
      fecharGrifo();
    }
    setCaneta(ligar);
  }

  function mudarFonte(d: number) {
    const n = Math.max(FONTE_MIN, Math.min(FONTE_MAX, fonte + d));
    setFonte(n);
    try {
      localStorage.setItem(CHAVE_FONTE, String(n));
    } catch {
      /* sem localStorage */
    }
  }

  const s = new Set(estado.lidos);
  const faltam = aMostra.filter((a) => !s.has(chaveArtigo(a)));
  const erroAoSalvar = gravar.criar.isError || gravar.editar.isError || gravar.apagar.isError;

  function concluir() {
    if (revendo) {
      const de = proximo && revisaoDoBloco(proximo.id)?.posicao;
      revendo.contar(bloco.id);
      if (proximo && ouvindo) return void tocarBloco(proximo.id, de ?? undefined); // a página vai com a voz
      return navegar(proximo ? `${lista}/${proximo.id}${revendo.busca}` : lista);
    }
    if (!completo) mudarLidos([...new Set([...estado.lidos, ...aMostra.map(chaveArtigo)])]);
    navegar(proximo ? `${lista}/${proximo.id}` : lista);
  }

  return (
    <div className="-mt-2 md:-mt-4">
      <div
        ref={barraRef}
        className="sticky z-30 -mx-4 mb-3 border-b border-line/40 bg-navy-950/90 px-4 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6"
        style={{ top: topo.cab, paddingTop: cheia ? "calc(0.5rem + env(safe-area-inset-top))" : undefined }}
      >
        <div className="flex items-center gap-2">
          <Link
            to={lista}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-dim transition-colors hover:bg-navy-700/50 hover:text-txt"
            aria-label="Voltar para a lista de leis"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-txt">{bloco.titulo}</p>
            <p className="truncate text-[11px] text-mut">
              {naRevisao ? (
                <span className="mr-1.5 font-bold text-gold">Revisão</span>
              ) : (
                <span
                  className={`mr-1.5 font-bold tabular-nums ${completo ? "text-green" : "text-dim"}`}
                  title={`${lidos} de ${total} artigos lidos`}
                >
                  {lidos}/{total}
                </span>
              )}
              {siglaDaLei(bloco.lei, bloco.lei_nome)} · {bloco.faixa}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <BotaoEstrelas indice={bloco.indice} nivel={estrelas} aoEscolher={aoEscolherEstrelas} />
            {temAudio && total > 0 && (
              <button
                type="button"
                onClick={ouvir}
                className={`flex size-9 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                  ouvindo ? "border-gold/60 bg-gold/15 text-gold" : "border-line/50 text-gold hover:bg-navy-700/50"
                }`}
                aria-label={ouvindo ? "Fechar o áudio" : "Ouvir a partir daqui"}
                title={ouvindo ? "Fechar o áudio" : "Ouvir a partir daqui"}
              >
                <Headphones className="size-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => mudarCaneta(!caneta)}
              className={`flex size-9 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                caneta ? "border-gold/60 bg-gold/15 text-gold" : "border-line/50 text-dim hover:text-txt"
              }`}
              aria-pressed={caneta}
              aria-label="Caneta"
              title={caneta ? "Guardar a caneta (os riscos ficam)" : "Caneta: riscar por cima do texto"}
            >
              <PenLine className="size-4" />
            </button>
            <div className="flex rounded-xl border border-line/50">
              <button
                type="button"
                onClick={() => mudarFonte(-1)}
                disabled={fonte <= FONTE_MIN}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-dim transition-colors hover:text-txt disabled:opacity-40"
                aria-label="Diminuir a letra"
              >
                <Minus className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => mudarFonte(1)}
                disabled={fonte >= FONTE_MAX}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-dim transition-colors hover:text-txt disabled:opacity-40"
                aria-label="Aumentar a letra"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={alternarCheia}
              className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-line/50 text-dim transition-colors hover:text-txt"
              aria-label={cheia ? "Sair da tela cheia" : "Tela cheia"}
              title={cheia ? "Sair da tela cheia" : "Tela cheia"}
            >
              {cheia ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </button>
          </div>
        </div>
        {erroAoSalvar && (
          <p className="mt-1.5 text-[11px] font-semibold text-red">
            O último grifo não foi salvo (sem internet?). Ele volta ao normal quando recarregar.
          </p>
        )}
        <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden" aria-hidden>
          <div
            className="h-full bg-green transition-[width] duration-500"
            style={{ width: `${total ? (lidos / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      <AreaCaneta
        mapa={mapaCaneta}
        controle={{
          ligada: caneta,
          mudar: mudarCaneta,
          lugar: `md:bottom-6 ${cheia ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-60"}`,
          acima: ouvindo ? ALTURA_TOCADOR : 0,
        }}
      >
        <div className="folha-lei">
          {estrelas > 0 && (
            <p className="flex flex-wrap items-center gap-x-3 px-4 pt-3 text-xs text-mut sm:px-10" data-nt>
              <span>
                {total === 0
                  ? `Nenhum artigo deste bloco tem ★ ${estrelas} ou mais.`
                  : `★ ${estrelas} ou mais: ${total} de ${bloco.indice.length} artigos`}
              </span>
              <button type="button" onClick={() => aoEscolherEstrelas(0)} className="h-9 cursor-pointer font-semibold text-blue">
                Mostrar todos
              </button>
            </p>
          )}
          <Texto html={html} fonte={fonte} raizRef={raizRef} />
        </div>
      </AreaCaneta>

      <div className="mx-auto mt-4 max-w-[50rem] rounded-xl border border-line/50 bg-navy-800/60 p-4">
        {naRevisao ? (
          <p className="text-sm text-dim">{vezes === 0 ? "Primeira revisão deste bloco." : `Já revisado ${vezes === 1 ? "1 vez" : `${vezes} vezes`}.`}</p>
        ) : total === 0 ? null : completo ? (
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-bold text-green">
              <Check className="size-4" />{" "}
              {estrelas ? `Artigos com ★ ${estrelas} ou mais lidos` : estado.voltas > 1 ? `Lido ${estado.voltas} vezes` : "Bloco lido"}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const sai = new Set(aMostra.map(chaveArtigo));
                guardar({ lidos: estado.lidos.filter((x) => !sai.has(x)), posicao: 0, concluido_em: null });
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              <RotateCcw className="size-3.5" /> Ler de novo
            </Button>
          </div>
        ) : (
          <p className="text-sm text-dim">
            {faltam.length === total ? "Nenhum artigo lido ainda." : faltam.length === 1 ? "Falta 1 artigo:" : `Faltam ${faltam.length} artigos:`}{" "}
            {faltam.length < total &&
              faltam.slice(0, 12).map((a) => (
                <button
                  key={chaveArtigo(a)}
                  type="button"
                  onClick={() => irAoArtigo(chaveArtigo(a))}
                  className="mr-2 cursor-pointer font-semibold text-blue underline decoration-dotted underline-offset-2"
                >
                  {rotuloArtigo(a.n)}
                </button>
              ))}
          </p>
        )}
        <QuestoesDaLei blocoId={bloco.id} />
        <Button className="mt-3 w-full !h-auto min-h-11 py-2" onClick={concluir}>
          <span className="min-w-0 text-balance">
            {completo && !naRevisao ? "" : proximo ? "Concluir e ir para: " : "Concluir"}
            {proximo ? proximo.titulo : completo && !naRevisao ? "Voltar para a lista" : ""}
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </Button>
        {anterior && (
          <Link
            to={`${lista}/${anterior.id}`}
            className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-mut transition-colors hover:text-txt"
          >
            <ArrowLeft className="size-3.5 shrink-0" /> <span className="truncate">{anterior.titulo}</span>
          </Link>
        )}
      </div>

      {ouvindo && <div style={{ height: ALTURA_TOCADOR }} aria-hidden />}
      {ouvindo && (
        <TocadorLei
          titulo={bloco.titulo}
          lei={`${siglaDaLei(bloco.lei, bloco.lei_nome)} · ${bloco.faixa}`}
          rotulos={nomes}
          temIdeias={donos.size > 0}
          seguindo={seguindo}
          aoLocalizar={() => {
            setSeguindo(true);
            if (trecho !== null) levarAoTrecho(trecho, true);
          }}
          cheia={cheia}
        />
      )}
      {barra}
      <RemissaoLei remissao={remissao} aoFechar={fecharJanela} lista={lista} />
      {alvoQuestoes && <QuestoesDaEstrela alvo={alvoQuestoes} aoFechar={fecharJanela} />}
    </div>
  );
}
