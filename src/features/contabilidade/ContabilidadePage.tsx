// /contabilidade: laboratório de lançamentos do Mercadinho da Fátima. Você lança
// (fato pronto, livre ou no desafio) e vê o efeito no patrimônio, no diário, nos
// razonetes, no balancete (2/4/6/8 colunas), no balanço e na DRE. Fica tudo no
// navegador (localStorage): é um caderno de rascunho, não precisa de banco.
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Calculator, CalendarPlus, Eraser, Sparkles, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/Button";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { MenuMais } from "@/components/MenuMais";
import { exemploBalancete } from "./fatos";
import { Lancar, type NovoLancamento } from "./Lancar";
import { classificar, efeitos, encerramento, explicarClasse, rotuloClasse, type Lancamento } from "./motor";
import { BalanceteView, BalancoView, Diario, DreView, EfeitoLancamento, Mapa, Razonetes } from "./Visoes";

const CHAVE = "contabilidade.lab.v1";

interface Estado {
  lancs: Lancamento[];
  mes: number;
  /** Lançamento cujo efeito está na tela (índice); -1 = o último. */
  sel: number;
}

function ler(): Estado {
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE) ?? "");
    if (Array.isArray(j?.lancs) && typeof j?.mes === "number") return { lancs: j.lancs, mes: j.mes, sel: -1 };
  } catch {
    /* começa vazio */
  }
  return { lancs: [], mes: 1, sel: -1 };
}

const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));

type Aba = "diario" | "razonetes" | "balancete" | "balanco" | "dre";
const ABAS: [Aba, string][] = [
  ["diario", "Diário"],
  ["razonetes", "Razonetes"],
  ["balancete", "Balancete"],
  ["balanco", "Balanço"],
  ["dre", "DRE"],
];

export function ContabilidadePage() {
  const navigate = useNavigate();
  const [estado, setEstado] = useState<Estado>(ler);
  const [aba, setAba] = useState<Aba>("diario");
  const [zerando, setZerando] = useState(false);
  const { lancs, mes } = estado;
  const sel = estado.sel < 0 || estado.sel >= lancs.length ? lancs.length - 1 : estado.sel;

  useEffect(() => {
    const anterior = document.title;
    document.title = "Contabilidade na prática";
    return () => {
      document.title = anterior;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ lancs, mes }));
    } catch {
      /* sem armazenamento: vale só enquanto a aba estiver aberta */
    }
  }, [lancs, mes]);

  const ate = useMemo(() => lancs.slice(0, sel + 1), [lancs, sel]);
  const destaque = useMemo(() => {
    const l = lancs[sel];
    return new Map(l ? efeitos(l).contas.map((e) => [e.conta.id, e.delta] as const) : []);
  }, [lancs, sel]);

  function lancar(n: NovoLancamento) {
    const l: Lancamento = { ...n, id: novoId(), mes };
    setEstado((s) => ({ ...s, lancs: [...s.lancs, l], sel: -1 }));
    const c = classificar(l);
    toast.success(`Lançamento nº ${lancs.length + 1}: ${rotuloClasse(c)}`, { description: explicarClasse(c) });
  }

  function remover(id: string) {
    setEstado((s) => {
      const i = s.lancs.findIndex((l) => l.id === id);
      if (i < 0) return s;
      // o encerramento sai inteiro (receitas, despesas e a transferência ao PL)
      let ini = i;
      let fim = i;
      if (s.lancs[i].especial === "encerramento") {
        while (s.lancs[ini - 1]?.especial === "encerramento") ini--;
        while (s.lancs[fim + 1]?.especial === "encerramento") fim++;
      }
      return { ...s, lancs: s.lancs.filter((_, j) => j < ini || j > fim), sel: -1 };
    });
  }

  function encerrar() {
    const novos = encerramento(lancs, mes, novoId);
    if (!novos.length) return;
    setEstado((s) => ({ ...s, lancs: [...s.lancs, ...novos], sel: -1 }));
    toast.success("Resultado apurado", { description: "Receitas e despesas zeradas na ARE; o resultado foi para Lucros acumulados." });
  }

  function exemplo() {
    setEstado({ lancs: exemploBalancete(novoId), mes: 2, sel: -1 });
    setAba("balancete");
    toast.success("Mês do desenho carregado", { description: "Mês 1 = saldos de abertura; mês 2 = os 4 fatos. Veja o balancete." });
  }

  function voltar() {
    if (window.history.length > 1) navigate(-1);
    else window.close();
  }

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
        <Calculator className="size-4 shrink-0 text-gold max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold leading-snug text-txt sm:text-base">Contabilidade na prática</h1>
          <p className="truncate text-[11px] text-mut">
            Mercadinho da Fátima · mês {mes} · {lancs.length} {lancs.length === 1 ? "lançamento" : "lançamentos"}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setEstado((s) => ({ ...s, mes: s.mes + 1 }));
            toast(`Agora é o mês ${mes + 1}`, { description: "O saldo final do mês passado vira o saldo inicial no balancete." });
          }}
          title="Os próximos lançamentos caem no mês seguinte"
        >
          <CalendarPlus className="size-4" />
          <span className="max-sm:hidden">Virar o mês</span>
        </Button>
        <MenuMais
          itens={[
            { icone: <Sparkles className="size-4" />, label: "Carregar o mês do desenho", onClick: exemplo },
            ...(lancs.length
              ? [{ icone: <Undo2 className="size-4" />, label: "Desfazer o último lançamento", onClick: () => remover(lancs[lancs.length - 1].id) }]
              : []),
            { icone: <Eraser className="size-4" />, label: "Zerar tudo", onClick: () => setZerando(true), danger: true },
          ]}
        />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-3 pb-24 pt-4 sm:px-6 sm:py-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Card className="self-start">
            <CardHeader title="Lançar" subtitle="Débito = para onde vai · Crédito = de onde vem" />
            <CardBody>
              <Lancar onLancar={lancar} />
            </CardBody>
          </Card>
          <div className="min-w-0 space-y-4">
            <Card>
              <CardHeader title="O que o lançamento fez" subtitle="Clique num lançamento do Diário para rever o efeito dele" />
              <CardBody>
                <EfeitoLancamento lancs={lancs} idx={sel} onExemplo={exemplo} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader
                title="Patrimônio"
                subtitle={
                  sel >= 0 && sel < lancs.length - 1
                    ? `Como estava depois do lançamento nº ${sel + 1}`
                    : "Ativo = Passivo + PL · em amarelo, o que o lançamento mexeu"
                }
              />
              <CardBody>
                <Mapa lancs={ate} destaque={destaque} />
              </CardBody>
            </Card>
          </div>
        </div>

        <Card>
          <div className="grid grid-cols-[1fr_1.3fr_1.25fr_1.1fr_0.75fr] gap-1 border-b border-line/40 px-2 py-2 sm:flex sm:px-3">
            {ABAS.map(([a, rot]) => (
              <button
                key={a}
                onClick={() => setAba(a)}
                className={`cursor-pointer rounded-lg px-0.5 py-1.5 text-[11px] font-bold tracking-tight transition-colors sm:px-3 sm:text-[13px] sm:tracking-normal ${
                  aba === a ? "bg-navy-600 text-txt" : "text-dim hover:text-txt"
                }`}
              >
                {rot}
              </button>
            ))}
          </div>
          <CardBody>
            {aba === "diario" && <Diario lancs={lancs} sel={sel} onSel={(i) => setEstado((s) => ({ ...s, sel: i }))} onRemover={remover} />}
            {aba === "razonetes" && <Razonetes lancs={lancs} />}
            {aba === "balancete" && <BalanceteView key={mes} lancs={lancs} mesAtual={mes} />}
            {aba === "balanco" && <BalancoView lancs={lancs} />}
            {aba === "dre" && <DreView lancs={lancs} onEncerrar={encerrar} />}
          </CardBody>
        </Card>
      </main>

      <ConfirmDialog
        open={zerando}
        onClose={() => setZerando(false)}
        onConfirm={() => {
          setEstado({ lancs: [], mes: 1, sel: -1 });
          setZerando(false);
        }}
        title="Zerar tudo?"
        message="Apaga todos os lançamentos deste laboratório e volta ao mês 1. O placar do desafio continua."
        confirmLabel="Zerar"
        danger
      />
    </div>
  );
}
