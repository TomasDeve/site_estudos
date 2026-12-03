// Como lançar: fatos prontos, lançamento livre (partidas dobradas na mão) e o
// desafio (o site dá o fato; você escolhe débito, crédito e a classificação).
import { useState } from "react";
import { Check, Pencil, Plus, Shuffle, X } from "lucide-react";
import { Button } from "@/components/Button";
import { CONTA, CONTAS, NOME_GRUPO, type Grupo } from "./contas";
import { FATO, FATOS, TEMAS, type Fato } from "./fatos";
import { classificar, fmt, rotuloClasse, soma, validar, type Lancamento, type Partida, type Tipo } from "./motor";
import { PartidasLista, SeloClasse } from "./Visoes";

export type NovoLancamento = Omit<Lancamento, "id" | "mes">;

const GRUPOS_ESCOLHA: Grupo[] = ["AC", "ANC", "PC", "PNC", "PL", "REC", "DESP"];

function ContaSelect({ value, onChange, placeholder = "Escolha a conta", excluir = [] }: {
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  excluir?: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full min-w-0 rounded-lg border border-line/70 bg-navy-900/70 px-2 text-[13px] text-txt"
    >
      <option value="">{placeholder}</option>
      {GRUPOS_ESCOLHA.map((g) => (
        <optgroup key={g} label={NOME_GRUPO[g]}>
          {CONTAS.filter((c) => c.grupo === g && !c.interna && !excluir.includes(c.id)).map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

// ---------- fatos prontos ----------

function FatosProntos({ onLancar, onEditar }: { onLancar: (n: NovoLancamento) => void; onEditar: (f: Fato) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="max-h-[34rem] space-y-3 overflow-y-auto pr-1">
      {TEMAS.map((tema) => (
        <div key={tema}>
          <p className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-mut">{tema}</p>
          <div className="space-y-1">
            {FATOS.filter((f) => f.tema === tema).map((f) => {
              const aberto = sel === f.id;
              return (
                <div key={f.id} className={`rounded-xl border transition-colors ${aberto ? "border-gold/50 bg-gold/5" : "border-line/40 bg-navy-900/35"}`}>
                  <button className="w-full cursor-pointer px-3 py-2 text-left" onClick={() => setSel(aberto ? null : f.id)}>
                    <p className="text-[13px] font-semibold text-txt">{f.titulo}</p>
                    <p className="text-[12px] leading-snug text-dim">{f.enunciado}</p>
                  </button>
                  {aberto && (
                    <div className="space-y-2 border-t border-line/40 px-3 pb-3 pt-2">
                      <PartidasLista partidas={f.partidas} />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            onLancar({ historico: f.enunciado, partidas: f.partidas, fato: f.id });
                            setSel(null);
                          }}
                        >
                          <Check className="size-4" /> Lançar
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => onEditar(f)}>
                          <Pencil className="size-3.5" /> Mudar valores
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- lançamento livre ----------

export interface LinhaForm {
  tipo: Tipo;
  conta: string;
  valor: string;
}
export interface Form {
  historico: string;
  linhas: LinhaForm[];
  fato?: string;
}

export const FORM_VAZIO: Form = {
  historico: "",
  linhas: [
    { tipo: "D", conta: "", valor: "" },
    { tipo: "C", conta: "", valor: "" },
  ],
};

/** "1.000,50" → 1000.5 (vírgula é a casa decimal). */
function lerValor(s: string) {
  const t = s.trim().replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  return t ? Number(t) : NaN;
}

export function formDoFato(f: Fato): Form {
  return {
    historico: f.enunciado,
    fato: f.id,
    linhas: f.partidas.map((p) => ({ tipo: p.tipo, conta: p.conta, valor: fmt(p.valor) })),
  };
}

function LancamentoLivre({ form, setForm, onLancar }: { form: Form; setForm: (f: Form) => void; onLancar: (n: NovoLancamento) => void }) {
  const partidas: Partida[] = form.linhas.map((l) => ({ tipo: l.tipo, conta: l.conta, valor: lerValor(l.valor) }));
  const erro = validar(partidas);
  const totD = soma(partidas.filter((p) => p.tipo === "D" && Number.isFinite(p.valor)).map((p) => p.valor));
  const totC = soma(partidas.filter((p) => p.tipo === "C" && Number.isFinite(p.valor)).map((p) => p.valor));
  const muda = (i: number, x: Partial<LinhaForm>) =>
    setForm({ ...form, linhas: form.linhas.map((l, j) => (j === i ? { ...l, ...x } : l)) });
  const tocouAlgo = form.linhas.some((l) => l.conta || l.valor);

  function lancar() {
    if (erro) return;
    const historico =
      form.historico.trim() ||
      partidas.map((p) => `${p.tipo} ${CONTA[p.conta].nome}`).join(" / ");
    // fato pronto com valor mudado deixa de ser o fato (a dica dele pode não valer mais)
    const chave = (ps: Partida[]) => ps.map((p) => `${p.tipo}|${p.conta}|${p.valor}`).join(";");
    const fato = form.fato && FATO[form.fato] && chave(partidas) === chave(FATO[form.fato].partidas) ? form.fato : undefined;
    onLancar({ historico, partidas, fato });
    setForm(FORM_VAZIO);
  }

  return (
    <div className="space-y-3">
      <input
        value={form.historico}
        onChange={(e) => setForm({ ...form, historico: e.target.value })}
        placeholder="Histórico (ex.: Compra de mercadorias a prazo)"
        className="h-9 w-full rounded-lg border border-line/70 bg-navy-900/70 px-3 text-[13px] text-txt placeholder:text-mut"
      />
      <div className="space-y-1.5">
        {form.linhas.map((l, i) => (
          <div key={i} className="grid grid-cols-[auto_minmax(0,1fr)_5.5rem_auto] items-center gap-1.5">
            <button
              onClick={() => muda(i, { tipo: l.tipo === "D" ? "C" : "D" })}
              className={`h-9 w-9 cursor-pointer rounded-lg text-sm font-extrabold ${
                l.tipo === "D" ? "bg-blue/15 text-blue ring-1 ring-blue/40" : "bg-gold/15 text-gold ring-1 ring-gold/40"
              }`}
              title="Trocar débito ↔ crédito"
            >
              {l.tipo}
            </button>
            <ContaSelect value={l.conta} onChange={(conta) => muda(i, { conta })} />
            <input
              value={l.valor}
              onChange={(e) => muda(i, { valor: e.target.value })}
              inputMode="decimal"
              placeholder="valor"
              className="h-9 w-full rounded-lg border border-line/70 bg-navy-900/70 px-2 text-right text-[13px] tabular-nums text-txt placeholder:text-mut"
            />
            <button
              onClick={() => setForm({ ...form, linhas: form.linhas.filter((_, j) => j !== i) })}
              disabled={form.linhas.length <= 2}
              className="cursor-pointer rounded-md p-1 text-mut hover:text-red disabled:cursor-default disabled:opacity-30"
              aria-label="Tirar a linha"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setForm({ ...form, linhas: [...form.linhas, { tipo: "D", conta: "", valor: "" }] })}>
          <Plus className="size-3.5" /> Débito
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setForm({ ...form, linhas: [...form.linhas, { tipo: "C", conta: "", valor: "" }] })}>
          <Plus className="size-3.5" /> Crédito
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy-900/50 px-3 py-2 text-[13px]">
        <span className="tabular-nums">
          <b className="text-blue">D {fmt(totD)}</b> <span className="text-mut">×</span> <b className="text-gold">C {fmt(totC)}</b>
        </span>
        {!erro && <SeloClasse classe={classificar({ partidas })} />}
      </div>
      {erro && tocouAlgo && <p className="text-[13px] text-amber">{erro}</p>}
      <Button className="w-full" onClick={lancar} disabled={!!erro}>
        <Check className="size-4" /> Lançar
      </Button>
    </div>
  );
}

// ---------- desafio ----------

const CLASSES = ["Permutativo", "Modificativo aumentativo", "Modificativo diminutivo", "Misto aumentativo", "Misto diminutivo"];
const CHAVE_PLACAR = "contabilidade.desafio";

function lerPlacar(): { acertos: number; total: number } {
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE_PLACAR) ?? "");
    if (typeof j?.acertos === "number" && typeof j?.total === "number") return j;
  } catch {
    /* sem placar salvo */
  }
  return { acertos: 0, total: 0 };
}

function sortear(atual?: string) {
  const opcoes = FATOS.filter((f) => f.id !== atual);
  return opcoes[Math.floor(Math.random() * opcoes.length)].id;
}

const mesmoConjunto = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

function EscolhaContas({ rotulo, cor, lista, setLista, travado, certas }: {
  rotulo: string;
  cor: string;
  lista: string[];
  setLista: (l: string[]) => void;
  travado: boolean;
  certas: string[];
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-[12px] font-bold" style={{ color: cor }}>
        {rotulo}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {lista.map((id) => {
          const ok = certas.includes(id);
          return (
            <span
              key={id}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold ${
                !travado ? "bg-navy-700 text-txt" : ok ? "bg-green/15 text-green" : "bg-red/15 text-red line-through"
              }`}
            >
              {CONTA[id].nome}
              {!travado && (
                <button className="cursor-pointer text-mut hover:text-red" onClick={() => setLista(lista.filter((x) => x !== id))} aria-label="Tirar">
                  <X className="size-3.5" />
                </button>
              )}
            </span>
          );
        })}
        {travado &&
          certas
            .filter((id) => !lista.includes(id))
            .map((id) => (
              <span key={id} className="rounded-md bg-gold/15 px-2 py-1 text-[12px] font-semibold text-gold">
                faltou: {CONTA[id].nome}
              </span>
            ))}
      </div>
      {!travado && (
        <ContaSelect
          value=""
          placeholder={lista.length ? "+ outra conta" : "+ escolher a conta"}
          excluir={lista}
          onChange={(id) => id && setLista([...lista, id])}
        />
      )}
    </div>
  );
}

function Desafio({ onLancar }: { onLancar: (n: NovoLancamento) => void }) {
  const [fatoId, setFatoId] = useState(() => sortear());
  const [deb, setDeb] = useState<string[]>([]);
  const [cre, setCre] = useState<string[]>([]);
  const [classe, setClasse] = useState("");
  const [conferido, setConferido] = useState(false);
  const [lancado, setLancado] = useState(false);
  const [placar, setPlacar] = useState(lerPlacar);
  const fato = FATO[fatoId];
  const certoD = [...new Set(fato.partidas.filter((p) => p.tipo === "D").map((p) => p.conta))];
  const certoC = [...new Set(fato.partidas.filter((p) => p.tipo === "C").map((p) => p.conta))];
  const classeCerta = classificar({ partidas: fato.partidas });
  const okD = mesmoConjunto(deb, certoD);
  const okC = mesmoConjunto(cre, certoC);
  const okClasse = classe === rotuloClasse(classeCerta);
  const acertou = okD && okC && okClasse;

  function conferir() {
    setConferido(true);
    const novo = { acertos: placar.acertos + (acertou ? 1 : 0), total: placar.total + 1 };
    setPlacar(novo);
    try {
      localStorage.setItem(CHAVE_PLACAR, JSON.stringify(novo));
    } catch {
      /* sem armazenamento: o placar só não fica salvo */
    }
  }

  function proximo() {
    setFatoId(sortear(fatoId));
    setDeb([]);
    setCre([]);
    setClasse("");
    setConferido(false);
    setLancado(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[12px] text-mut">
        <span>
          Placar: <b className="text-txt">{placar.acertos}</b> de {placar.total}
        </span>
        <button className="inline-flex cursor-pointer items-center gap-1 hover:text-txt" onClick={proximo}>
          <Shuffle className="size-3.5" /> outro fato
        </button>
      </div>
      <div className="rounded-xl border border-gold/30 bg-gold/5 px-3 py-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-gold">{fato.tema}</p>
        <p className="text-sm font-semibold text-txt">{fato.enunciado}</p>
      </div>
      <EscolhaContas rotulo="Debitar (D)" cor="#4f9dde" lista={deb} setLista={setDeb} travado={conferido} certas={certoD} />
      <EscolhaContas rotulo="Creditar (C)" cor="#e0a83e" lista={cre} setLista={setCre} travado={conferido} certas={certoC} />
      <div className="space-y-1.5">
        <p className="text-[12px] font-bold text-dim">Classificação do fato</p>
        <div className="flex flex-wrap gap-1.5">
          {CLASSES.map((c) => {
            const marcado = classe === c;
            const certo = conferido && c === rotuloClasse(classeCerta);
            return (
              <button
                key={c}
                disabled={conferido}
                onClick={() => setClasse(c)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-semibold ring-1 transition-colors disabled:cursor-default ${
                  certo
                    ? "bg-green/15 text-green ring-green/50"
                    : conferido && marcado
                      ? "bg-red/15 text-red ring-red/50"
                      : marcado
                        ? "bg-gold/15 text-gold ring-gold/60"
                        : "bg-navy-900/50 text-dim ring-line/60 hover:text-txt"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
      {!conferido ? (
        <Button className="w-full" onClick={conferir} disabled={!deb.length || !cre.length || !classe}>
          Conferir
        </Button>
      ) : (
        <div className="space-y-2">
          <p className={`text-sm font-bold ${acertou ? "text-green" : "text-red"}`}>
            {acertou ? "✓ Acertou tudo!" : `✗ ${[!okD && "débito", !okC && "crédito", !okClasse && "classificação"].filter(Boolean).join(", ")} errado`}
          </p>
          <div className="rounded-xl bg-navy-900/50 px-3 py-2">
            <PartidasLista partidas={fato.partidas} />
          </div>
          {fato.dica && <p className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-[13px] text-gold-soft">{fato.dica}</p>}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={lancado}
              onClick={() => {
                onLancar({ historico: fato.enunciado, partidas: fato.partidas, fato: fato.id });
                setLancado(true);
              }}
            >
              {lancado ? "Lançado" : "Lançar no razão"}
            </Button>
            <Button size="sm" onClick={proximo}>
              Próximo fato
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- o cartão com as 3 formas ----------

type Modo = "fatos" | "livre" | "desafio";

export function Lancar({ onLancar }: { onLancar: (n: NovoLancamento) => void }) {
  const [modo, setModo] = useState<Modo>("fatos");
  const [form, setForm] = useState<Form>(FORM_VAZIO);
  const abas: [Modo, string][] = [
    ["fatos", "Fatos prontos"],
    ["livre", "Livre"],
    ["desafio", "Desafio"],
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-navy-900/60 p-1">
        {abas.map(([m, rot]) => (
          <button
            key={m}
            onClick={() => setModo(m)}
            className={`cursor-pointer rounded-lg px-2 py-1.5 text-[12px] font-bold transition-colors sm:text-[13px] ${
              modo === m ? "bg-gold text-navy-950" : "text-dim hover:text-txt"
            }`}
          >
            {rot}
          </button>
        ))}
      </div>
      {modo === "fatos" && (
        <FatosProntos
          onLancar={onLancar}
          onEditar={(f) => {
            setForm(formDoFato(f));
            setModo("livre");
          }}
        />
      )}
      {modo === "livre" && <LancamentoLivre form={form} setForm={setForm} onLancar={onLancar} />}
      {modo === "desafio" && <Desafio onLancar={onLancar} />}
    </div>
  );
}
