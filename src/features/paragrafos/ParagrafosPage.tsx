import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, CalendarCheck, Check, Eye, EyeOff, PenLine, RotateCcw, Shuffle, Timer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { RedacaoParagrafo } from "@/types/db";
import {
  corrigirParagrafo,
  corrigirRedacao,
  useExcluirParagrafo,
  useGastoIAMes,
  useParagrafosRecentes,
  useSalvarParagrafo,
  type CorrecaoParagrafo,
  type CorrecaoRedacao,
} from "@/api/paragrafos";
import { useEscolherTemaSemana, useMarcarDiaSemana, useSemanasRedacao } from "@/api/redacaoSemanas";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  TEMAS,
  CARACTERES_POR_LINHA,
  TIPOS,
  PARTES_REDACAO,
  TIPOS_DE_PARAGRAFO,
  TODAS_AS_PARTES,
  aberturaDoParagrafo,
  embasamentoDoParagrafo,
  linhasNaFolha,
  metaDasPartes,
  modeloDoParagrafo,
  notaDaRedacao,
  notaDoConceito,
  notaFinal,
  pontosDoParagrafo,
  sortear,
  valorDoAspecto,
  type ParteRedacao,
  type Sorteio,
  type TemaParagrafo,
  type TipoParagrafo,
} from "./paragrafos";
import {
  Correcao,
  CorrecaoDaRedacao,
  GastoIA,
  LembreteProposta,
  Proposta,
  PropostaRecolhida,
  Secao,
  corDaNota,
  fmtTempo,
  fmtUSD,
} from "./partes";
import { lerRascunhoLocal, useRascunhoRedacao, type Salvamento } from "./rascunhoRedacao";
import { Repertorio } from "./repertorio";
import { FolhaRedacao } from "./FolhaRedacao";
import { NIVEIS, PARAGRAFOS_POR_MES, useNivelCorrecao, type NivelCorrecao } from "./modelos";
import { EstudoDoTema, PropostasDaSemana, TemaDaSemana } from "./semana";
import { semanaDe, type DiaPlano } from "./semanas";

/** Um parágrafo corrigido em tela (o que acabou de sair da IA ou um do histórico). */
interface Resultado {
  /** Linha do histórico (chega quando o salvamento termina; do histórico já vem pronta). */
  id?: string;
  /** Da redação inteira (tipo "redacao") vem CorrecaoRedacao; dos parágrafos, CorrecaoParagrafo. */
  correcao: CorrecaoParagrafo | CorrecaoRedacao;
  texto: string;
  nota: number;
  notaConteudo: number;
  linhas: number;
  segundos: number | null;
}

type Etapa =
  | { tipo: "inicio" }
  | { tipo: "estudo"; temaId: string; ancora?: string }
  | { tipo: "escrevendo"; sorteio: Sorteio }
  | { tipo: "corrigido"; sorteio: Sorteio; resultado: Resultado; doHistorico: boolean };

// Rascunho do parágrafo em andamento: recarregar a aba não perde o que foi escrito.
const RASCUNHO = "paragrafos:rascunho";
interface Rascunho {
  tipo: TipoParagrafo;
  temaId: string;
  aspecto: number | null;
  texto: string;
  inicio: number;
  /** Abriu o "Ver resposta" (o repertório) antes de mandar corrigir. */
  consultou?: boolean;
  /** Redação completa: os parágrafos marcados. */
  partes?: ParteRedacao[];
}

function lerRascunho(): Rascunho | null {
  try {
    const r = JSON.parse(localStorage.getItem(RASCUNHO) ?? "null") as Rascunho | null;
    return r && TEMAS.some((t) => t.id === r.temaId) ? r : null;
  } catch {
    return null;
  }
}
function gravarRascunho(r: Rascunho | null) {
  try {
    if (r) localStorage.setItem(RASCUNHO, JSON.stringify(r));
    else localStorage.removeItem(RASCUNHO);
  } catch {
    /* sem armazenamento: só não guarda o rascunho */
  }
}

function sorteioDoRascunho(r: Rascunho): Sorteio {
  return { tipo: r.tipo, tema: TEMAS.find((t) => t.id === r.temaId)!, aspecto: r.aspecto, partes: r.partes };
}

/**
 * Treino de parágrafos de redação (aba própria, como Impressão e Resumo): escolhe o
 * tipo, sorteia um tema no estilo Cebraspe, escreve UM parágrafo, a IA corrige e dá a
 * nota, e logo abaixo aparece o repertório coringa daquele parágrafo.
 */
export function ParagrafosPage() {
  const navigate = useNavigate();
  const { data: historico, isLoading } = useParagrafosRecentes();
  const salvar = useSalvarParagrafo();
  const excluir = useExcluirParagrafo();
  const semanas = useSemanasRedacao();
  const escolherTema = useEscolherTemaSemana();
  const marcarDia = useMarcarDiaSemana();
  const semanaAtual = semanas.data?.find((s) => s.semana === semanaDe());
  // "Trocar tema": abre a lista das 15 propostas mesmo com o tema da semana já escolhido.
  const [listaAberta, setListaAberta] = useState(false);

  const rascunhoInicial = useMemo(lerRascunho, []);
  const [etapa, setEtapa] = useState<Etapa>(() =>
    rascunhoInicial ? { tipo: "escrevendo", sorteio: sorteioDoRascunho(rascunhoInicial) } : { tipo: "inicio" }
  );
  const [texto, setTexto] = useState(rascunhoInicial?.texto ?? "");
  // Na redação digitada o cronômetro conta só o tempo escrevendo (continua de onde parou).
  const [inicio, setInicio] = useState(() => {
    const local = rascunhoInicial?.tipo === "redacao" ? lerRascunhoLocal(rascunhoInicial.temaId) : null;
    return local?.texto ? Date.now() - local.segundos * 1000 : (rascunhoInicial?.inicio ?? Date.now());
  });
  // Redação digitada: o rascunho de cada tema fica salvo no aparelho e no banco.
  const rascunho = useRascunhoRedacao();
  // Ele mexeu no texto (ou nas partes) desde que abriu: só então salva, para não passar um
  // rascunho velho deste aparelho por cima do que ele escreveu no outro.
  const mexeu = useRef(false);
  const digitar = useCallback((t: string) => {
    mexeu.current = true;
    setTexto(t);
  }, []);
  const [agora, setAgora] = useState(Date.now());
  const [corrigindo, setCorrigindo] = useState(false);
  // "Ver resposta": o repertório aberto durante a escrita. `consultou` fica marcado no
  // histórico, para separar o parágrafo feito de cabeça do feito com a resposta à vista.
  const [respostaAberta, setRespostaAberta] = useState(false);
  // A proposta rolou para fora da tela: o tema e os aspectos ficam presos no cabeçalho.
  const [propostaFora, setPropostaFora] = useState(false);
  const [consultou, setConsultou] = useState(rascunhoInicial?.consultou ?? false);
  // O que apagar: uma linha do histórico, ou a correção aberta na tela (aí volta ao início).
  const [apagar, setApagar] = useState<{ id: string; daTela?: boolean } | null>(null);
  const [nivel, setNivel] = useNivelCorrecao();
  const abortRef = useRef<AbortController | null>(null);
  // Linhas que o parágrafo ocupa na caixa (cada linha da tela = uma linha da folha).
  const linhasRef = useRef(0);
  const guardarLinhas = useCallback((n: number) => {
    linhasRef.current = n;
  }, []);

  useEffect(() => {
    const anterior = document.title;
    document.title = "Redação";
    return () => {
      document.title = anterior;
      abortRef.current?.abort();
    };
  }, []);

  // Cronômetro (só enquanto escreve).
  useEffect(() => {
    if (etapa.tipo !== "escrevendo" || corrigindo) return;
    const id = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [etapa.tipo, corrigindo]);

  useEffect(() => {
    if (etapa.tipo !== "escrevendo") return;
    const s = etapa.sorteio;
    gravarRascunho({ tipo: s.tipo, temaId: s.tema.id, aspecto: s.aspecto, texto, inicio, consultou, partes: s.partes });
  }, [etapa, texto, inicio, consultou]);

  const { guardar: guardarRedacao, doTema: rascunhoDoTema } = rascunho;
  useEffect(() => {
    if (etapa.tipo !== "escrevendo" || etapa.sorteio.tipo !== "redacao" || !mexeu.current) return;
    guardarRedacao({
      temaId: etapa.sorteio.tema.id,
      texto,
      partes: etapa.sorteio.partes ?? null,
      segundos: Math.max(0, Math.round((Date.now() - inicio) / 1000)),
      atualizadoEm: Date.now(),
    });
  }, [etapa, texto, inicio, guardarRedacao]);

  // Recarregou no meio da redação digitada: se o banco tem uma versão mais nova (escrita no
  // outro aparelho), ela entra no lugar — só se ele ainda não digitou nada aqui.
  const conferiuBanco = useRef(rascunhoInicial?.tipo !== "redacao");
  useEffect(() => {
    if (conferiuBanco.current || !rascunho.pronto) return;
    conferiuBanco.current = true;
    if (etapa.tipo !== "escrevendo" || etapa.sorteio.tipo !== "redacao" || mexeu.current) return;
    const r = rascunhoDoTema(etapa.sorteio.tema.id);
    if (!r?.texto || r.texto === texto) return;
    setTexto(r.texto);
    setInicio(Date.now() - r.segundos * 1000);
    setEtapa((atual) =>
      atual.tipo === "escrevendo" ? { ...atual, sorteio: { ...atual.sorteio, partes: r.partes ?? undefined } } : atual
    );
  }, [rascunho.pronto, rascunhoDoTema, etapa, texto]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [etapa.tipo]);

  /** Abre a redação digitada do tema, já com o rascunho dele se houver. */
  function redigir(tema: TemaParagrafo) {
    const r = rascunhoDoTema(tema.id);
    const salvo = r?.texto.trim() ? r : null;
    mexeu.current = false;
    setTexto(salvo?.texto ?? "");
    setInicio(Date.now() - (salvo?.segundos ?? 0) * 1000);
    setAgora(Date.now());
    setRespostaAberta(false);
    setConsultou(false);
    rascunho.setSalvamento(null);
    setEtapa({ tipo: "escrevendo", sorteio: { tema, tipo: "redacao", aspecto: null, partes: salvo?.partes ?? undefined } });
  }

  function comecar(tipo: TipoParagrafo) {
    if (tipo === "redacao") return redigir(sortear(tipo, historico ?? []).tema);
    setTexto("");
    setInicio(Date.now());
    setAgora(Date.now());
    setRespostaAberta(false);
    setConsultou(false);
    setEtapa({ tipo: "escrevendo", sorteio: sortear(tipo, historico ?? []) });
  }

  function recomecar(sorteio: Sorteio) {
    if (sorteio.tipo === "redacao") return redigir(sorteio.tema);
    setTexto("");
    setInicio(Date.now());
    setAgora(Date.now());
    setRespostaAberta(false);
    setConsultou(false);
    setEtapa({ tipo: "escrevendo", sorteio });
  }

  function irParaInicio() {
    abortRef.current?.abort();
    rascunho.enviar(); // a redação digitada segue salva no tema; só fecha a tela
    gravarRascunho(null);
    setEtapa({ tipo: "inicio" });
  }

  function estudar(tema: TemaParagrafo, ancora?: string) {
    setEtapa({ tipo: "estudo", temaId: tema.id, ancora });
  }

  function escolher(temaId: string) {
    escolherTema.mutate(
      { semana: semanaDe(), temaId },
      {
        onSuccess: () => {
          setListaAberta(false);
          toast.success("Tema da semana escolhido");
        },
        onError: (e) => toast.error(`Não deu para escolher o tema: ${e.message}`),
      }
    );
  }

  function marcar(dia: DiaPlano, feito: boolean) {
    if (!semanaAtual) return;
    const feitos = feito ? [...new Set([...semanaAtual.feitos, dia])] : semanaAtual.feitos.filter((d) => d !== dia);
    marcarDia.mutate({ id: semanaAtual.id, feitos }, { onError: (e) => toast.error(e.message) });
  }

  function trocarTema() {
    setListaAberta(true);
    window.setTimeout(() => document.getElementById("propostas-da-semana")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function voltar() {
    if (etapa.tipo === "inicio") {
      window.close();
      window.setTimeout(() => navigate("/"), 150);
    } else irParaInicio();
  }

  async function corrigir() {
    if (etapa.tipo !== "escrevendo") return;
    const { sorteio } = etapa;
    const { tema, tipo, aspecto } = sorteio;
    const limpo = texto.trim();
    if (!limpo) return;
    const linhas = linhasRef.current || linhasNaFolha(limpo);
    const segundos = Math.round((Date.now() - inicio) / 1000);
    const meta = TIPOS[tipo].meta;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setCorrigindo(true);
    try {
      if (tipo === "redacao") {
        await corrigirRedacaoInteira(sorteio, limpo, linhas, segundos, ctrl.signal);
        return;
      }
      const correcao = await corrigirParagrafo(
        {
          tipo,
          tema: tema.tema,
          textos: tema.textos,
          aspectos: tema.aspectos.map((a) => a.texto),
          aspecto,
          texto: limpo,
          linhas,
          meta,
          caracteresPorLinha: CARACTERES_POR_LINHA,
          paragrafoModelo: modeloDoParagrafo(tema, tipo, aspecto),
          modelo: NIVEIS[nivel].modelo,
          esforco: NIVEIS[nivel].esforco,
          repertorio: [
            ...pontosDoParagrafo(tema, tipo, aspecto),
            ...embasamentoDoParagrafo(tema, tipo, aspecto),
            ...tema.decorar.map((d) => `${d.titulo} ${d.texto}`.trim()),
          ],
        },
        ctrl.signal
      );
      const nc = notaDoConceito(correcao.conceito);
      const nota = notaFinal(nc, correcao.erros.length, linhas);
      gravarRascunho(null);
      setEtapa({
        tipo: "corrigido",
        sorteio,
        resultado: { correcao, texto: limpo, nota, notaConteudo: nc, linhas, segundos },
        doHistorico: false,
      });
      salvar.mutate(
        {
          tipo,
          tema_id: tema.id,
          aspecto,
          texto: limpo,
          linhas,
          segundos,
          conceito: correcao.conceito,
          nota_conteudo: nc,
          erros: correcao.erros.length,
          nota,
          correcao: { ...correcao, consultou_repertorio: consultou },
        },
        {
          onSuccess: (linha) =>
            setEtapa((atual) =>
              atual.tipo === "corrigido" && !atual.resultado.id && atual.resultado.texto === limpo
                ? { ...atual, resultado: { ...atual.resultado, id: linha.id } }
                : atual
            ),
          onError: (e) => toast.error(`A correção não foi salva no histórico: ${e.message}`),
        }
      );
    } catch (e) {
      if (!ctrl.signal.aborted) toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setCorrigindo(false);
    }
  }

  /** A redação inteira: nota de 0 a 30 pela conta da Cebraspe, salva no mesmo histórico. */
  async function corrigirRedacaoInteira(
    sorteio: Sorteio,
    limpo: string,
    linhas: number,
    segundos: number,
    signal: AbortSignal
  ) {
    const { tema } = sorteio;
    const partes = sorteio.partes ?? TODAS_AS_PARTES;
    const correcao = await corrigirRedacao(
      {
        tipo: "redacao",
        tema: tema.tema,
        textos: tema.textos,
        aspectos: tema.aspectos.map((a) => a.texto),
        valores: tema.aspectos.map((a) => a.valor),
        partes,
        aspecto: null,
        texto: limpo,
        linhas,
        meta: metaDasPartes(partes),
        caracteresPorLinha: CARACTERES_POR_LINHA,
        paragrafoModelo: modeloDoParagrafo(tema, "redacao", null),
        modelo: NIVEIS[nivel].modelo,
        esforco: NIVEIS[nivel].esforco,
        repertorio: [
          ...pontosDoParagrafo(tema, "redacao", null),
          ...embasamentoDoParagrafo(tema, "redacao", null),
          ...tema.decorar.map((d) => `${d.titulo} ${d.texto}`.trim()),
        ],
      },
      signal
    );
    const r = notaDaRedacao(
      [correcao.aspecto1.conceito, correcao.aspecto2.conceito, correcao.aspecto3.conceito],
      tema.aspectos.map((a) => valorDoAspecto(a.valor)),
      correcao.estrutura.situacao,
      correcao.erros.length,
      linhas,
      partes
    );
    // no histórico e no card da semana, tudo na escala 30 (a parcial é proporcional)
    const nota = r.nota30;
    const notaConteudo = r.maximo > 0 ? Math.round(((r.notaConteudo * 30) / r.maximo) * 100) / 100 : 0;
    gravarRascunho(null);
    setEtapa({
      tipo: "corrigido",
      sorteio,
      resultado: { correcao: { ...correcao, partes }, texto: limpo, nota, notaConteudo, linhas, segundos },
      doHistorico: false,
    });
    salvar.mutate(
      {
        tipo: "redacao",
        tema_id: tema.id,
        aspecto: null,
        texto: limpo,
        linhas,
        segundos,
        conceito: null,
        nota_conteudo: notaConteudo,
        erros: correcao.erros.length,
        nota,
        correcao: { ...correcao, partes, consultou_repertorio: consultou } as unknown as CorrecaoParagrafo,
      },
      {
        onSuccess: (linha) => {
          // o texto agora está no histórico com a correção: o rascunho do tema sai
          rascunho.descartar(tema.id);
          setEtapa((atual) =>
            atual.tipo === "corrigido" && !atual.resultado.id && atual.resultado.texto === limpo
              ? { ...atual, resultado: { ...atual.resultado, id: linha.id } }
              : atual
          );
        },
        onError: (e) => toast.error(`A correção não foi salva no histórico (o rascunho continua guardado): ${e.message}`),
      }
    );
  }

  function abrirDoHistorico(p: RedacaoParagrafo) {
    const tema = TEMAS.find((t) => t.id === p.tema_id);
    if (!tema || !p.correcao) return;
    const correcao = p.correcao as unknown as CorrecaoParagrafo;
    setEtapa({
      tipo: "corrigido",
      sorteio: { tema, tipo: p.tipo as TipoParagrafo, aspecto: p.aspecto },
      resultado: {
        id: p.id,
        correcao,
        texto: p.texto,
        nota: Number(p.nota ?? 0),
        notaConteudo: Number(p.nota_conteudo ?? 0),
        linhas: p.linhas,
        segundos: p.segundos,
      },
      doHistorico: true,
    });
  }

  const titulo =
    etapa.tipo === "inicio"
      ? "Redação"
      : etapa.tipo === "estudo"
        ? semanaAtual?.tema_id === etapa.temaId
          ? "Tema da semana"
          : "Estudar o tema"
        : `${TIPOS[etapa.sorteio.tipo].nome}${
          etapa.sorteio.tipo === "desenvolvimento" ? ` · aspecto ${(etapa.sorteio.aspecto ?? 0) + 1}` : ""
        }`;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b border-line/50 bg-navy-900/90 px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur-sm sm:gap-3 sm:px-4 sm:py-3">
        <button
          onClick={voltar}
          className="shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-txt sm:p-1.5"
          title="Voltar"
          aria-label="Voltar"
        >
          <ArrowLeft className="size-4" />
        </button>
        <PenLine className="size-4 shrink-0 text-gold" />
        <h1 className="min-w-0 truncate text-base font-semibold text-txt">{titulo}</h1>
        {etapa.tipo === "escrevendo" && (
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm tabular-nums text-dim" title="Tempo escrevendo">
            <Timer className="size-4" />
            {fmtTempo(Math.max(0, Math.round((agora - inicio) / 1000)))}
          </span>
        )}
        {/* na redação digitada o tema fica recolhido na própria tela: não aparece sozinho no topo */}
        {etapa.tipo === "escrevendo" && propostaFora && etapa.sorteio.tipo !== "redacao" && (
          <LembreteProposta tema={etapa.sorteio.tema} tipo={etapa.sorteio.tipo} aspecto={etapa.sorteio.aspecto} />
        )}
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pb-24 pt-4 sm:px-6 sm:py-6">
        {etapa.tipo === "inicio" && (
          <Inicio
            historico={historico ?? []}
            carregando={isLoading}
            onComecar={comecar}
            nivel={nivel}
            onNivel={setNivel}
            onAbrir={abrirDoHistorico}
            onApagar={setApagar}
            semanaDaVez={
              <>
                {semanas.error ? (
                  <Secao titulo="Tema da semana">
                    <p className="text-sm text-red">Não consegui carregar o tema da semana: {semanas.error.message}</p>
                  </Secao>
                ) : semanas.isLoading ? (
                  <div className="flex justify-center py-4">
                    <Spinner className="size-5" />
                  </div>
                ) : semanaAtual ? (
                  <TemaDaSemana
                    semana={semanaAtual}
                    historico={historico ?? []}
                    onEstudar={estudar}
                    onEscrever={recomecar}
                    onMarcar={marcar}
                    onTrocar={trocarTema}
                    temRascunho={!!rascunhoDoTema(semanaAtual.tema_id)?.texto.trim()}
                  />
                ) : (
                  <section className="rounded-card border border-gold/45 bg-gold/5 px-4 py-4 sm:px-5">
                    <h2 className="text-lg font-bold text-txt">Escolha o tema desta semana</h2>
                    <p className="mt-1 text-sm leading-relaxed text-dim">
                      30 min por dia: na segunda você estuda o tema e passa o "Para decorar" para o Anki; de terça a sexta
                      escreve um parágrafo por dia aqui; no domingo, a redação inteira na folha.
                    </p>
                  </section>
                )}
                {!semanas.error && !semanas.isLoading && (
                  <PropostasDaSemana
                    semanas={semanas.data ?? []}
                    atual={semanaAtual}
                    abertaDeInicio={!semanaAtual || listaAberta}
                    onEstudar={estudar}
                    onEscolher={escolher}
                    escolhendo={escolherTema.isPending}
                    onRedigir={redigir}
                    comRascunho={(temaId) => !!rascunhoDoTema(temaId)?.texto.trim()}
                  />
                )}
              </>
            }
          />
        )}

        {etapa.tipo === "estudo" &&
          (() => {
            const tema = TEMAS.find((t) => t.id === etapa.temaId);
            if (!tema) return null;
            return (
              <EstudoDoTema
                tema={tema}
                ancora={etapa.ancora}
                ehDaSemana={semanaAtual?.tema_id === tema.id}
                onEscrever={recomecar}
                onEscolher={() => escolher(tema.id)}
                escolhendo={escolherTema.isPending}
              />
            );
          })()}

        {etapa.tipo === "escrevendo" && (
          <Escrevendo
            sorteio={etapa.sorteio}
            texto={texto}
            setTexto={digitar}
            salvamento={rascunho.salvamento}
            corrigindo={corrigindo}
            onLinhas={guardarLinhas}
            nivel={nivel}
            onNivel={setNivel}
            respostaAberta={respostaAberta}
            onVerResposta={() => {
              setRespostaAberta((v) => !v);
              setConsultou(true);
            }}
            onCorrigir={corrigir}
            onPartes={(partes) => {
              mexeu.current = true;
              setEtapa((atual) => (atual.tipo === "escrevendo" ? { ...atual, sorteio: { ...atual.sorteio, partes } } : atual));
            }}
            onTrocar={() => comecar(etapa.sorteio.tipo)}
            propostaFora={propostaFora}
            onPropostaFora={setPropostaFora}
            onCancelar={() => {
              abortRef.current?.abort();
              setCorrigindo(false);
            }}
          />
        )}

        {etapa.tipo === "corrigido" && (
          <div className="space-y-4">
            <Proposta
              tema={etapa.sorteio.tema}
              tipo={etapa.sorteio.tipo === "redacao" ? "introducao" : etapa.sorteio.tipo}
              aspecto={etapa.sorteio.aspecto}
              recolherTextos
            />
            {etapa.sorteio.tipo === "redacao" ? (
              <>
                <CorrecaoDaRedacao
                  {...etapa.resultado}
                  correcao={etapa.resultado.correcao as CorrecaoRedacao}
                  aspectos={etapa.sorteio.tema.aspectos.map((a) => ({ texto: a.texto, valor: valorDoAspecto(a.valor) }))}
                  partes={(etapa.resultado.correcao as CorrecaoRedacao).partes ?? TODAS_AS_PARTES}
                />
                <EstudoDoTema tema={etapa.sorteio.tema} ehDaSemana compacto />
              </>
            ) : (
              <>
                <Correcao
                  {...etapa.resultado}
                  correcao={etapa.resultado.correcao as CorrecaoParagrafo}
                  meta={TIPOS[etapa.sorteio.tipo].meta}
                />
                <Repertorio tema={etapa.sorteio.tema} tipo={etapa.sorteio.tipo} aspecto={etapa.sorteio.aspecto} />
              </>
            )}
            <div className="sticky bottom-3 z-10 flex flex-wrap justify-center gap-2 rounded-2xl border border-line/50 bg-navy-900/90 p-2 shadow-card backdrop-blur-sm">
              {semanaAtual?.tema_id === etapa.sorteio.tema.id ? (
                <Button onClick={irParaInicio}>
                  <CalendarCheck className="size-4" />
                  Voltar à semana
                </Button>
              ) : (
                <Button onClick={() => comecar(etapa.sorteio.tipo)}>
                  <Shuffle className="size-4" />
                  Novo tema ({TIPOS[etapa.sorteio.tipo].nome.toLowerCase()})
                </Button>
              )}
              <Button variant="secondary" onClick={() => recomecar(etapa.sorteio)}>
                <RotateCcw className="size-4" />
                Refazer este
              </Button>
              <Button variant="ghost" onClick={irParaInicio}>
                Outro tipo
              </Button>
              <Button
                variant="danger"
                onClick={() => etapa.resultado.id && setApagar({ id: etapa.resultado.id, daTela: true })}
                disabled={!etapa.resultado.id}
                title={etapa.resultado.id ? "Apagar esta correção do histórico" : "Salvando no histórico…"}
              >
                <Trash2 className="size-4" />
                Apagar
              </Button>
            </div>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={apagar !== null}
        title="Apagar esta correção?"
        message="O parágrafo e a correção saem do histórico (e da média), e o tema volta a poder ser sorteado."
        confirmLabel="Apagar"
        danger
        onConfirm={() => {
          if (apagar) {
            excluir.mutate(apagar.id, {
              onSuccess: () => toast.success("Correção apagada"),
              onError: (e) => toast.error(e.message),
            });
            if (apagar.daTela) irParaInicio();
          }
          setApagar(null);
        }}
        onClose={() => setApagar(null)}
      />
    </div>
  );
}

function Inicio({
  historico,
  carregando,
  onComecar,
  nivel,
  onNivel,
  onAbrir,
  onApagar,
  semanaDaVez,
}: {
  historico: RedacaoParagrafo[];
  carregando: boolean;
  onComecar: (t: TipoParagrafo) => void;
  nivel: NivelCorrecao;
  onNivel: (n: NivelCorrecao) => void;
  onAbrir: (p: RedacaoParagrafo) => void;
  onApagar: (p: RedacaoParagrafo) => void;
  /** O tema da semana e a lista das 15 propostas (vêm prontos da página). */
  semanaDaVez: ReactNode;
}) {
  const tipos = TIPOS_DE_PARAGRAFO;
  const { data: gasto } = useGastoIAMes();
  return (
    <div className="space-y-5">
      {semanaDaVez}

      <div className="pt-2">
        <h2 className="text-xl font-bold tracking-tight text-txt">Treino livre</h2>
        <p className="mt-1 text-sm leading-relaxed text-dim">
          Fora do tema da semana: escolha o tipo, sorteie um tema no estilo Cebraspe e escreva só aquele parágrafo. A IA
          corrige e dá a nota, e depois aparece o repertório para você ver como poderia ter feito.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {tipos.map((t) => {
          const feitos = historico.filter((h) => h.tipo === t);
          const ultimos = feitos.slice(0, 10).filter((h) => h.nota != null);
          const media = ultimos.length ? ultimos.reduce((s, h) => s + Number(h.nota), 0) / ultimos.length : null;
          return (
            <button
              key={t}
              onClick={() => onComecar(t)}
              className="group cursor-pointer rounded-card border border-line/50 bg-navy-800/80 px-4 py-4 text-left shadow-card transition-all hover:border-gold/50 hover:bg-navy-700/80"
            >
              <span className="flex items-center justify-between">
                <span className="text-base font-bold text-txt">{TIPOS[t].nome}</span>
                <Shuffle className="size-4 text-mut transition-colors group-hover:text-gold" />
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-gold">
                {TIPOS[t].meta[0]} a {TIPOS[t].meta[1]} linhas
              </span>
              <span className="mt-2 block text-sm leading-snug text-dim">{TIPOS[t].descricao}</span>
              <span className="mt-3 block text-xs text-mut">
                {feitos.length === 0 ? (
                  "Nenhum feito ainda"
                ) : (
                  <>
                    {feitos.length} {feitos.length === 1 ? "feito" : "feitos"}
                    {media != null && (
                      <>
                        {" · média "}
                        <span className={`font-bold ${corDaNota(media)}`}>
                          {media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
                        </span>
                      </>
                    )}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-mut">
        {TEMAS.length} temas do seu PDF de Atualidades. O sorteio evita repetir o que você já fez.
      </p>

      <ComoCebraspeCorrige />

      <Secao titulo="Correção da IA">
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Nível de correção">
          {(Object.keys(NIVEIS) as NivelCorrecao[]).map((n) => (
            <CartaoNivel key={n} nivel={n} ativo={n === nivel} onEscolher={() => onNivel(n)} />
          ))}
        </div>
        <p className="mt-2 text-[11px] text-mut">
          Estimativas dos testes com o mesmo parágrafo (12 erros de português). Custo do mês para 10 parágrafos por dia.
        </p>
        {gasto && gasto.correcoes > 0 && (
          <div className="mt-4 border-t border-line/40 pt-3">
            <p className="text-sm text-txt">
              Neste mês: {gasto.correcoes} {gasto.correcoes === 1 ? "correção" : "correções"} ·{" "}
              <GastoIA uso={{ entrada: gasto.entrada, saida: gasto.saida, custo_usd: gasto.custo }} />
            </p>
            <p className="mt-1 text-xs text-mut">Média de {fmtUSD(gasto.custo / gasto.correcoes)} por correção.</p>
          </div>
        )}
      </Secao>

      <Secao titulo="Histórico">
        {carregando ? (
          <div className="flex justify-center py-4">
            <Spinner className="size-5" />
          </div>
        ) : historico.length === 0 ? (
          <p className="text-sm text-mut">Os parágrafos corrigidos aparecem aqui.</p>
        ) : (
          <ul className="divide-y divide-line/40">
            {historico.slice(0, 30).map((p) => {
              const tema = TEMAS.find((t) => t.id === p.tema_id);
              return (
                <li key={p.id} className="flex items-center gap-2">
                  <button
                    onClick={() => onAbrir(p)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 text-left"
                  >
                    <span
                      className={`w-10 shrink-0 text-right text-base font-extrabold tabular-nums ${corDaNota(
                        Number(p.nota ?? 0) / (p.tipo === "redacao" ? 3 : 1)
                      )}`}
                      title={p.tipo === "redacao" ? "Nota de 0 a 30" : "Nota de 0 a 10"}
                    >
                      {Number(p.nota ?? 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-txt">{tema?.tema ?? p.tema_id}</span>
                      <span className="block text-[11px] text-mut">
                        {TIPOS[p.tipo as TipoParagrafo]?.nome ?? p.tipo}
                        {p.tipo === "redacao" && " · nota de 0 a 30"}
                        {p.tipo === "desenvolvimento" && ` · aspecto ${(p.aspecto ?? 0) + 1}`} ·{" "}
                        {new Date(p.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                        {(p.correcao as { consultou_repertorio?: boolean } | null)?.consultou_repertorio && (
                          <span className="text-amber"> · viu a resposta</span>
                        )}
                      </span>
                    </span>
                  </button>
                  <button
                    onClick={() => onApagar(p)}
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-mut transition-colors hover:bg-navy-700 hover:text-red"
                    title="Apagar"
                    aria-label="Apagar"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Secao>
    </div>
  );
}

/** Resumo da pesquisa em tools/cebraspe-redacao-criterios.md (fontes oficiais). */
function ComoCebraspeCorrige() {
  const fontes = [
    ["Edital PC PE 2026, item 9", "https://cdn.cebraspe.org.br/concursos/PC_PE_26/arquivos/D70610824B6BDD9266B820E9F9E5A3527D9125712B300C4F3A4A49DB948553E2.html"],
    ["Padrão de resposta 2024 (Agente)", "https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRAO_PRELIMINAR_DE_RESPOSTAS_CARGO_1.PDF"],
    ["Padrão de resposta 2024 (Escrivão)", "https://cdn.cebraspe.org.br/concursos/PC_PE_23/arquivos/PC_PE_23_PADRAO_PRELIMINAR_DE_RESPOSTAS_CARGO_3.PDF"],
    ["Critérios de redação da Cebraspe", "https://cdn.cebraspe.org.br/arquivos/PAS/Guia/Prova_de_Redacao_do_PAS_V11.pdf"],
  ];
  const itens: [string, string][] = [
    [
      "A nota",
      "Até 30 linhas, 30 pontos; aprova com 15. Nota = conteúdo − 6 × erros ÷ linhas escritas. Fuga ao tema dá zero, e o que passa da linha 30 é ignorado.",
    ],
    [
      "Cada aspecto",
      "0 = não abordou · 1 = só mencionou · 2 = desenvolveu de forma insuficiente ou desarticulada · 3 = desenvolveu articulado ao tema. Os 3 aspectos valem cerca de 28,5 pontos; os outros 1,5 são de apresentação: letra legível, margens e recuo de parágrafo.",
    ],
    [
      "Aspecto de exemplo",
      "Vale o exemplo eficaz e já implementado, com nome e lugar. O que \"ainda vai ser implementado\" perde ponto.",
    ],
    [
      "Desenvolver",
      "Afirme, explique com informação concreta (lei pelo nome e ano, dado com fonte, exemplo com resultado) e feche ligando ao tema. Só citar ou listar vale 1 de 3.",
    ],
    [
      "Erros que descontam",
      "Grafia e acentuação; morfossintaxe (vírgula, concordância, regência — cada ocorrência conta); propriedade vocabular (estrangeirismo ou gíria sem aspas, \"onde\" fora de lugar, palavra repetida no parágrafo, falar com o leitor). Com 30 linhas, cada erro tira 0,2 ponto.",
    ],
  ];
  return (
    <details className="group rounded-card border border-line/50 bg-navy-800/80 shadow-card">
      <summary className="cursor-pointer list-none px-4 py-3.5 sm:px-5">
        <span className="text-[13px] font-bold uppercase tracking-wide text-dim">Como a Cebraspe corrige</span>
        <span className="ml-2 text-xs text-mut group-open:hidden">· abrir</span>
      </summary>
      <div className="border-t border-line/40 px-4 pb-4 pt-3 sm:px-5">
        <dl className="space-y-2.5">
          {itens.map(([t, d]) => (
            <div key={t}>
              <dt className="text-sm font-semibold text-txt">{t}</dt>
              <dd className="text-sm leading-relaxed text-dim">{d}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11px] text-mut">
          Fontes oficiais:{" "}
          {fontes.map(([nome, url], i) => (
            <span key={url}>
              {i > 0 && " · "}
              <a href={url} target="_blank" rel="noreferrer" className="text-gold hover:underline">
                {nome}
              </a>
            </span>
          ))}
          . A IA corrige com esses mesmos critérios.
        </p>
      </div>
    </details>
  );
}

function CartaoNivel({ nivel, ativo, onEscolher }: { nivel: NivelCorrecao; ativo: boolean; onEscolher: () => void }) {
  const info = NIVEIS[nivel];
  return (
    <button
      role="radio"
      aria-checked={ativo}
      onClick={onEscolher}
      className={`flex h-full cursor-pointer flex-col rounded-xl border px-3 py-2.5 text-left transition-colors ${
        ativo ? "border-gold/60 bg-gold/10" : "border-line/50 bg-navy-900/60 hover:border-line"
      }`}
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className={`text-sm font-bold ${ativo ? "text-gold" : "text-txt"}`}>{info.nome}</span>
        <span className="text-[11px] text-mut">{info.rotulo}</span>
      </span>
      <span className="mt-2 block text-[10px] font-semibold uppercase tracking-wide text-mut">Custo estimado</span>
      <span className="block text-sm font-semibold tabular-nums text-txt">~{fmtUSD(info.custo)} por parágrafo</span>
      <span className="block text-xs tabular-nums text-dim">~{fmtUSD(info.custo * PARAGRAFOS_POR_MES)} por mês</span>
      <span className="mt-2 block text-[10px] font-semibold uppercase tracking-wide text-mut">Precisão estimada</span>
      <span className="block text-sm tracking-[0.2em] text-gold" aria-label={`${info.precisao} de 5`}>
        {"●".repeat(info.precisao)}
        <span className="text-line">{"●".repeat(5 - info.precisao)}</span>
      </span>
      <span className="block text-xs text-dim">achou {info.errosNoTeste} de 12 erros no teste</span>
      <span className="mt-2 block text-xs leading-snug text-mut">{info.descricao}</span>
    </button>
  );
}

/** Escolha rápida do modelo, logo abaixo do "Corrigir com IA" (o mesmo nível da tela inicial). */
function SeletorNivel({
  nivel,
  onNivel,
  disabled,
}: {
  nivel: NivelCorrecao;
  onNivel: (n: NivelCorrecao) => void;
  disabled: boolean;
}) {
  return (
    <div className="mt-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-mut">Quem corrige</p>
      <div role="radiogroup" aria-label="Modelo da correção" className="mt-1.5 grid grid-cols-3 gap-1.5 sm:max-w-xl">
        {(Object.keys(NIVEIS) as NivelCorrecao[]).map((n) => {
          const info = NIVEIS[n];
          const ativo = n === nivel;
          return (
            <button
              key={n}
              role="radio"
              aria-checked={ativo}
              disabled={disabled}
              onClick={() => onNivel(n)}
              title={info.descricao}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                ativo ? "border-gold/60 bg-gold/10" : "border-line/50 bg-navy-900/60 hover:border-line"
              }`}
            >
              <span className={`block text-xs font-bold ${ativo ? "text-gold" : "text-txt"}`}>{info.nome}</span>
              <span className="block text-[11px] text-mut">{info.rotulo}</span>
              <span className="mt-0.5 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-1">
                <span className="whitespace-nowrap text-[11px] tabular-nums text-dim">~{fmtUSD(info.custo)}</span>
                <span className="text-[9px] tracking-[0.15em] text-gold" aria-label={`precisão ${info.precisao} de 5`}>
                  {"●".repeat(info.precisao)}
                  <span className="text-line">{"●".repeat(5 - info.precisao)}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Escrevendo({
  sorteio,
  texto,
  setTexto,
  salvamento,
  corrigindo,
  onLinhas,
  nivel,
  onNivel,
  respostaAberta,
  onVerResposta,
  onCorrigir,
  onPartes,
  onTrocar,
  propostaFora,
  onPropostaFora,
  onCancelar,
}: {
  sorteio: Sorteio;
  texto: string;
  setTexto: (t: string) => void;
  /** Redação digitada: se o rascunho já está salvo. */
  salvamento: Salvamento;
  corrigindo: boolean;
  onLinhas: (n: number) => void;
  nivel: NivelCorrecao;
  onNivel: (n: NivelCorrecao) => void;
  respostaAberta: boolean;
  onVerResposta: () => void;
  onCorrigir: () => void;
  onPartes: (partes: ParteRedacao[]) => void;
  onTrocar: () => void;
  propostaFora: boolean;
  onPropostaFora: (fora: boolean) => void;
  onCancelar: () => void;
}) {
  const { tema, tipo, aspecto } = sorteio;
  const info = TIPOS[tipo];
  const partes = sorteio.partes ?? TODAS_AS_PARTES;
  const meta = tipo === "redacao" ? metaDasPartes(partes) : info.meta;
  // pelo menos um parágrafo que responda a um aspecto (só a introdução não tem o que pontuar)
  const temAspecto = PARTES_REDACAO.some((p) => p.aspecto != null && partes.includes(p.id));
  const alternarParte = (id: ParteRedacao) => {
    const novas = partes.includes(id) ? partes.filter((p) => p !== id) : [...partes, id];
    onPartes(TODAS_AS_PARTES.filter((p) => novas.includes(p)));
  };
  const [linhas, setLinhas] = useState(0);
  const contarLinhas = useCallback(
    (n: number) => {
      setLinhas(n);
      onLinhas(n);
    },
    [onLinhas]
  );
  const dentro = linhas >= meta[0] && linhas <= meta[1];
  const abertura = aberturaDoParagrafo(tipo, aspecto);
  const respostaRef = useRef<HTMLDivElement>(null);
  const propostaRef = useRef<HTMLDivElement>(null);

  // A proposta passou por baixo do cabeçalho (rolou para cima): avisa a página para prender
  // o tema e os aspectos no alto. Ao sair da tela de escrever, solta.
  useEffect(() => {
    const el = propostaRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => onPropostaFora(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)),
      { rootMargin: "-64px 0px 0px 0px" }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      onPropostaFora(false);
    };
  }, [onPropostaFora]);

  // Abriu a resposta: rola até ela (o campo de escrita continua logo acima). A resposta fica
  // abaixo da proposta, então o tema vai para o alto já antes de rolar: assim a rolagem para
  // logo abaixo da faixa (scroll-padding), e não com o começo da resposta escondido por ela.
  const [rolarAteResposta, setRolarAteResposta] = useState(false);
  useEffect(() => {
    if (!respostaAberta) return;
    onPropostaFora(true);
    setRolarAteResposta(true);
  }, [respostaAberta, onPropostaFora]);
  useEffect(() => {
    // com a faixa já na tela (o scroll-padding dela já vale), rola
    if (!rolarAteResposta || !propostaFora) return;
    setRolarAteResposta(false);
    respostaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [rolarAteResposta, propostaFora]);
  const pedido =
    tipo === "introducao"
      ? "Escreva só a introdução: apresente o tema e anuncie os 3 aspectos."
      : tipo === "conclusao"
        ? "Escreva só a conclusão, respondendo ao aspecto 3."
        : tipo === "redacao"
          ? partes.length === TODAS_AS_PARTES.length
            ? "Escreva a redação inteira: introdução, os 2 desenvolvimentos e a conclusão, um parágrafo por aspecto. Pule uma linha entre os parágrafos."
            : `Escreva só: ${PARTES_REDACAO.filter((p) => partes.includes(p.id))
                .map((p) => p.nome.toLowerCase())
                .join(", ")
                .replace(/, ([^,]*)$/, " e $1")}. Pule uma linha entre os parágrafos.`
          : `Escreva só o parágrafo do aspecto ${(aspecto ?? 0) + 1}.`;

  return (
    <div className="space-y-4">
      <div ref={propostaRef}>
        {tipo === "redacao" ? (
          <PropostaRecolhida tema={tema} />
        ) : (
          <Proposta tema={tema} tipo={tipo} aspecto={aspecto} />
        )}
      </div>

      <section className="rounded-card border border-gold/40 bg-navy-800/80 px-4 py-4 shadow-card sm:px-5">
        <p className="text-sm font-semibold text-txt">{pedido}</p>
        <p className="mt-0.5 text-xs text-dim">
          {meta[0]} a {meta[1]} linhas · abertura do seu esqueleto: {abertura}
        </p>
        {tipo === "redacao" && (
          <fieldset className="mt-3">
            <legend className="text-[11px] font-semibold uppercase tracking-wide text-mut">
              Quais parágrafos você vai escrever?
            </legend>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PARTES_REDACAO.map((p) => {
                const marcada = partes.includes(p.id);
                return (
                  <button
                    key={p.id}
                    role="checkbox"
                    aria-checked={marcada}
                    disabled={corrigindo}
                    onClick={() => alternarParte(p.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                      marcada ? "border-gold/60 bg-gold/10 text-txt" : "border-line/50 text-mut hover:border-line"
                    }`}
                  >
                    <span
                      className={`flex size-4 items-center justify-center rounded border ${
                        marcada ? "border-gold bg-gold text-navy-950" : "border-line"
                      }`}
                    >
                      {marcada && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    {p.nome}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] text-mut">
              A IA corrige só os marcados e não tira ponto pelo resto; a nota vem proporcional (escala de 30).
            </p>
          </fieldset>
        )}
        <FolhaRedacao
          value={texto}
          onChange={setTexto}
          disabled={corrigindo}
          meta={meta}
          onLinhas={contarLinhas}
          placeholder={tipo === "redacao" ? "Escreva a redação aqui. Pule uma linha entre os parágrafos…" : undefined}
          autoFocus={tipo === "redacao"}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className={`text-xs font-semibold tabular-nums ${linhas === 0 ? "text-mut" : dentro ? "text-green" : "text-amber"}`}>
            {linhas} {linhas === 1 ? "linha" : "linhas"} · meta {meta[0]}–{meta[1]}
            {tipo === "redacao" && salvamento && (
              <span className={`ml-1.5 font-normal ${salvamento === "so-aparelho" ? "text-amber" : "text-mut"}`}>
                ·{" "}
                {salvamento === "salvando"
                  ? "salvando…"
                  : salvamento === "salvo"
                    ? "salvo"
                    : "sem internet: salvo só neste aparelho"}
              </span>
            )}
          </span>
          <span className="text-[11px] text-mut">
            Cada linha cabe o que cabe numa linha da folha (cerca de {CARACTERES_POR_LINHA} caracteres). Corretor
            ortográfico desligado, como na prova.
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {corrigindo ? (
            <>
              <Button disabled loading>
                Corrigindo… (leva uns 20 a 30 s)
              </Button>
              <Button variant="ghost" onClick={onCancelar}>
                Cancelar
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={onCorrigir}
                disabled={!texto.trim() || (tipo === "redacao" && !temAspecto)}
                title={tipo === "redacao" && !temAspecto ? "Marque pelo menos um desenvolvimento ou a conclusão" : undefined}
              >
                Corrigir com IA
              </Button>
              <Button variant="secondary" onClick={onVerResposta} title="Mostra o repertório deste parágrafo">
                {respostaAberta ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {respostaAberta ? "Esconder resposta" : "Ver resposta"}
              </Button>
              {tipo !== "redacao" && (
                <Button variant="ghost" onClick={onTrocar}>
                  <Shuffle className="size-4" />
                  Sortear outro tema
                </Button>
              )}
            </>
          )}
        </div>
        <SeletorNivel nivel={nivel} onNivel={onNivel} disabled={corrigindo} />
      </section>

      {respostaAberta && (
        <div ref={respostaRef} className="scroll-mt-2">
          {tipo === "redacao" ? (
            <EstudoDoTema tema={tema} ehDaSemana compacto />
          ) : (
            <Repertorio tema={tema} tipo={tipo} aspecto={aspecto} />
          )}
        </div>
      )}
    </div>
  );
}
