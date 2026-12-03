// Telas de leitura do laboratório: efeito do lançamento, mapa do patrimônio,
// diário, razonetes, balancete (2/4/6/8 colunas), balanço e DRE.
import { useState, type ReactNode } from "react";
import { AlertTriangle, Check, Sparkles, X } from "lucide-react";
import { Button } from "@/components/Button";
import { CONTA, CONTAS, NOME_GRUPO, ladoDe, type Conta, type Grupo } from "./contas";
import { FATO } from "./fatos";
import {
  balanco,
  balancete,
  classificar,
  dre,
  efeitos,
  explicarClasse,
  fmt,
  fmtSaldo,
  igual,
  movimentos,
  noLado,
  razonetes,
  rotuloClasse,
  saldosInvertidos,
  totais,
  type Classe,
  type Lancamento,
  type LinhaBalancete,
  type Partida,
} from "./motor";

// ---------- peças pequenas ----------

export function corClasse(c: Pick<Classe, "tipo" | "sentido">) {
  if (c.tipo === "permutativo") return "#4f9dde";
  if (c.tipo === "modificativo") return c.sentido === "aumentativo" ? "#3fbf7f" : "#e5564b";
  if (c.tipo === "misto") return c.sentido === "aumentativo" ? "#3fc8d6" : "#e8b93e";
  return "#6f849e";
}

export function SeloClasse({ classe }: { classe: Pick<Classe, "tipo" | "sentido"> }) {
  const cor = corClasse(classe);
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-bold leading-4"
      style={{ color: cor, background: `${cor}1f`, boxShadow: `inset 0 0 0 1px ${cor}55` }}
    >
      {rotuloClasse(classe)}
    </span>
  );
}

const comSinal = (v: number) => (igual(v, 0) ? "0" : v > 0 ? `+${fmt(v)}` : `−${fmt(-v)}`);
/** Valor que subtrai (redutora, despesa) aparece entre parênteses. */
const valorConta = (v: number) => (v < 0 ? `(${fmt(-v)})` : fmt(v));

export function PartidasLista({ partidas }: { partidas: Partida[] }) {
  const ordenadas = [...partidas.filter((p) => p.tipo === "D"), ...partidas.filter((p) => p.tipo === "C")];
  return (
    <div className="space-y-0.5 text-[13px]">
      {ordenadas.map((p, i) => (
        <div key={i} className={`flex items-baseline gap-2 ${p.tipo === "C" ? "pl-5" : ""}`}>
          <span className={`w-3 shrink-0 font-bold ${p.tipo === "D" ? "text-blue" : "text-gold"}`}>{p.tipo}</span>
          <span className="min-w-0 flex-1 truncate text-txt">{CONTA[p.conta]?.nome ?? p.conta}</span>
          <span className="shrink-0 font-semibold tabular-nums text-txt">{fmt(p.valor)}</span>
        </div>
      ))}
    </div>
  );
}

function Vazio({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-mut">{children}</p>;
}

// ---------- efeito do lançamento ----------

export function EfeitoLancamento({
  lancs,
  idx,
  onExemplo,
}: {
  lancs: Lancamento[];
  idx: number;
  onExemplo: () => void;
}) {
  const l = lancs[idx];
  if (!l)
    return (
      <div className="space-y-3 py-2 text-sm text-dim">
        <p>
          Lance um fato (pronto ou livre) e veja aqui o que ele faz: quais contas sobem ou descem, se o fato é permutativo,
          modificativo ou misto, e a equação <b className="text-txt">Ativo = Passivo + PL</b> se mantendo.
        </p>
        <p className="text-mut">Para começar do zero, a primeira coisa é a subscrição e a integralização do capital.</p>
        <Button variant="secondary" size="sm" onClick={onExemplo}>
          <Sparkles className="size-4" /> Carregar o mês do desenho do balancete
        </Button>
      </div>
    );
  const ate = lancs.slice(0, idx + 1);
  const e = efeitos(l);
  const classe = classificar(l);
  const t = totais(ate);
  const invertidos = saldosInvertidos(ate);
  const dica = l.fato ? FATO[l.fato]?.dica : undefined;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-mut">
            Lançamento nº {idx + 1} · mês {l.mes}
          </p>
          <p className="text-sm font-semibold text-txt">{l.historico}</p>
        </div>
        <SeloClasse classe={classe} />
      </div>
      <div className="rounded-xl bg-navy-900/50 px-3 py-2">
        <PartidasLista partidas={l.partidas} />
      </div>
      <p className="text-[13px] text-dim">{explicarClasse(classe)}</p>
      {dica && <p className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-[13px] text-gold-soft">{dica}</p>}
      <div className="flex flex-wrap gap-1.5">
        {e.contas.map((x) => (
          <span
            key={x.conta.id}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-semibold ${
              x.delta > 0 ? "bg-green/12 text-green" : x.delta < 0 ? "bg-red/12 text-red" : "bg-navy-700 text-dim"
            }`}
          >
            {x.delta > 0 ? "▲" : x.delta < 0 ? "▼" : "="} {x.conta.nome.replace(/^\(−\) /, "")} {fmt(Math.abs(x.delta))}
            {x.conta.redutora && <span className="font-normal opacity-80">(redutora)</span>}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-center">
        {[
          ["Ativo", e.ativo],
          ["Passivo", e.passivo],
          ["PL", e.pl],
        ].map(([nome, v]) => (
          <div key={nome as string} className="rounded-lg bg-navy-900/50 px-2 py-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wide text-mut">{nome}</p>
            <p className={`text-sm font-bold tabular-nums ${(v as number) > 0 ? "text-green" : (v as number) < 0 ? "text-red" : "text-dim"}`}>
              {comSinal(v as number)}
            </p>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-dim">
        <Check className="size-4 text-green" />
        Ativo <b className="tabular-nums text-txt">{fmt(t.ativo)}</b> = Passivo <b className="tabular-nums text-txt">{fmt(t.passivo)}</b> + PL{" "}
        <b className="tabular-nums text-txt">{fmt(t.pl)}</b>
      </p>
      {invertidos.length > 0 && (
        <p className="flex gap-2 rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-[13px] text-amber">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            Saldo do lado errado: {invertidos.map((c) => c.nome).join(", ")}. Na vida real isso acusa erro (ex.: pagar sem ter o
            dinheiro deixa o Caixa credor).
          </span>
        </p>
      )}
    </div>
  );
}

// ---------- mapa do patrimônio (o mesmo das caixinhas do Anki) ----------

function LinhaMapa({ conta, valor, delta }: { conta: Conta; valor: number; delta?: number }) {
  const mexeu = delta !== undefined;
  return (
    <div
      className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] ${
        mexeu ? "bg-gold/10 ring-1 ring-gold/60" : "bg-navy-900/45"
      }`}
    >
      <span className={`min-w-0 flex-1 break-words leading-tight ${mexeu ? "text-txt" : "text-dim"}`}>{conta.nome}</span>
      {mexeu && !igual(delta, 0) && (
        <span className={`shrink-0 text-[10px] font-bold ${delta > 0 ? "text-green" : "text-red"}`}>
          {delta > 0 ? "▲" : "▼"}
          {fmt(Math.abs(delta))}
        </span>
      )}
      <span className="shrink-0 font-semibold tabular-nums text-txt">{valorConta(valor)}</span>
    </div>
  );
}

function Caixa({ titulo, cor, rodape, children }: { titulo: string; cor: string; rodape?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col rounded-xl border p-2" style={{ borderColor: `${cor}55`, background: `${cor}0d` }}>
      <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider" style={{ color: cor }}>
        {titulo}
      </p>
      <div className="flex-1 space-y-1">{children}</div>
      {rodape && <div className="mt-2 border-t pt-1.5 text-[12px]" style={{ borderColor: `${cor}40` }}>{rodape}</div>}
    </div>
  );
}

export function Mapa({ lancs, destaque }: { lancs: Lancamento[]; destaque: Map<string, number> }) {
  const m = movimentos(lancs);
  const t = totais(lancs);
  const linhas = (filtro: (c: Conta) => boolean) =>
    CONTAS.filter(filtro)
      .map((c) => {
        const x = m.get(c.id);
        return { conta: c, valor: x ? noLado(c, x.d, x.c) : 0 };
      })
      .filter((x) => !igual(x.valor, 0) || destaque.has(x.conta.id))
      .map((x) => <LinhaMapa key={x.conta.id} conta={x.conta} valor={x.valor} delta={destaque.get(x.conta.id)} />);
  const nada = <p className="px-1 text-[11px] text-mut">—</p>;
  const ativo = linhas((c) => ladoDe(c.grupo) === "ativo");
  const passivo = linhas((c) => ladoDe(c.grupo) === "passivo");
  const pl = linhas((c) => c.grupo === "PL");
  const rec = linhas((c) => c.grupo === "REC" || c.grupo === "ARE");
  const desp = linhas((c) => c.grupo === "DESP");
  const total = (rot: string, v: number) => (
    <div className="flex justify-between font-bold text-txt">
      <span>{rot}</span>
      <span className="tabular-nums">{fmt(v)}</span>
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
      <Caixa titulo="Ativo" cor="#4f9dde" rodape={total("Total", t.ativo)}>
        {ativo.length ? ativo : nada}
      </Caixa>
      <div className="flex min-w-0 flex-col gap-2">
        <Caixa titulo="Passivo" cor="#e5564b" rodape={total("Total", t.passivo)}>
          {passivo.length ? passivo : nada}
        </Caixa>
        <Caixa
          titulo="Patrimônio líquido"
          cor="#3fbf7f"
          rodape={
            <>
              {!igual(t.resultado, 0) && (
                <div className="flex justify-between text-dim">
                  <span>+ resultado ainda na DRE</span>
                  <span className="tabular-nums">{valorConta(t.resultado)}</span>
                </div>
              )}
              {total("Total", t.pl)}
            </>
          }
        >
          {pl.length ? pl : nada}
        </Caixa>
      </div>
      <div className="col-span-2 lg:col-span-1">
        <Caixa
          titulo="DRE (resultado)"
          cor="#e0a83e"
          rodape={
            <>
              {total(t.resultado < 0 ? "Prejuízo" : "Lucro", t.resultado)}
              <p className="mt-1 text-[11px] text-mut">Ao apurar o resultado, ele vai para o PL (lucros acumulados).</p>
            </>
          }
        >
          {rec.length || desp.length ? (
            <>
              {rec}
              {desp}
            </>
          ) : (
            nada
          )}
        </Caixa>
      </div>
    </div>
  );
}

// ---------- diário ----------

export function Diario({
  lancs,
  sel,
  onSel,
  onRemover,
}: {
  lancs: Lancamento[];
  sel: number;
  onSel: (i: number) => void;
  onRemover: (id: string) => void;
}) {
  if (!lancs.length) return <Vazio>Nenhum lançamento ainda.</Vazio>;
  return (
    <div className="space-y-1.5">
      {lancs.map((l, i) => {
        const classe = classificar(l);
        const ativo = i === sel;
        return (
          <div
            key={l.id}
            className={`flex gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
              ativo ? "border-gold/60 bg-gold/5" : "border-line/40 bg-navy-900/35 hover:border-line"
            }`}
          >
            <button className="min-w-0 flex-1 cursor-pointer text-left" onClick={() => onSel(i)} title="Ver o efeito deste lançamento">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-mut">
                  nº {i + 1} · mês {l.mes}
                </span>
                <SeloClasse classe={classe} />
              </div>
              <p className="mt-0.5 text-[13px] font-semibold leading-snug text-txt">{l.historico}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-dim">
                {l.partidas
                  .slice()
                  .sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === "D" ? -1 : 1))
                  .map((p) => `${p.tipo} ${CONTA[p.conta]?.nome ?? p.conta} ${fmt(p.valor)}`)
                  .join(" · ")}
              </p>
            </button>
            <button
              className="shrink-0 cursor-pointer self-start rounded-md p-1 text-mut hover:bg-red/15 hover:text-red"
              onClick={() => onRemover(l.id)}
              title={l.especial === "encerramento" ? "Desfazer o encerramento" : "Apagar este lançamento"}
              aria-label="Apagar lançamento"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ---------- razonetes ----------

export function Razonetes({ lancs }: { lancs: Lancamento[] }) {
  const lista = razonetes(lancs);
  if (!lista.length) return <Vazio>Os razonetes aparecem quando houver lançamentos.</Vazio>;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {lista.map((r) => (
        <div key={r.conta.id} className="min-w-0 rounded-xl bg-navy-900/45 p-2">
          <p className="truncate border-b-2 border-dim/60 pb-1 text-center text-[12px] font-bold text-txt" title={r.conta.nome}>
            {r.conta.nome}
          </p>
          <div className="grid grid-cols-2 text-[12px] tabular-nums">
            <div className="space-y-0.5 border-r-2 border-dim/60 py-1 pr-1.5 text-right">
              {r.d.map((x, i) => (
                <p key={i} className="text-txt">
                  <span className="text-[10px] text-mut">({x.n})</span> {fmt(x.valor)}
                </p>
              ))}
            </div>
            <div className="space-y-0.5 py-1 pl-1.5">
              {r.c.map((x, i) => (
                <p key={i} className="text-txt">
                  {fmt(x.valor)} <span className="text-[10px] text-mut">({x.n})</span>
                </p>
              ))}
            </div>
          </div>
          <p className="border-t border-line/50 pt-1 text-center text-[12px] font-bold">
            <span className="text-mut">Saldo </span>
            <span className={r.saldo >= 0 ? "text-blue" : "text-gold"}>{fmtSaldo(r.saldo)}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

// ---------- balancete ----------

const COR_BAL = { ini: "#4f9dde", mov: "#e8b93e", ef: "#a78bfa", fim: "#3fbf7f" };
type Col = { rot: string; val: (l: LinhaBalancete) => number | string; tot: number | string };
type GrupoCol = { rot: string; cor: string; cols: Col[] };

const dev = (v: number) => (v > 0 ? v : 0);
const cre = (v: number) => (v < 0 ? -v : 0);

const EXPLICA_COLUNAS: Record<number, string> = {
  2: "Só o saldo final de cada conta, em devedor × credor. O mais simples.",
  4: "Saldo inicial → débito e crédito do mês → saldo final. Cada saldo fica numa coluna só, com a letra D ou C.",
  6: "O mesmo do de 4, mas cada saldo ganha 2 colunas (devedor e credor) no lugar da letra.",
  8: "O de 6 + 2 colunas com o efeito líquido do mês (D − C de cada conta). O mais completo e o único com o efeito líquido.",
};

export function BalanceteView({ lancs, mesAtual }: { lancs: Lancamento[]; mesAtual: number }) {
  const [colunas, setColunas] = useState<2 | 4 | 6 | 8>(() => {
    try {
      const v = Number(localStorage.getItem("contabilidade.colunas"));
      return v === 2 || v === 4 || v === 6 || v === 8 ? v : 8;
    } catch {
      return 8;
    }
  });
  const [mes, setMes] = useState(mesAtual);
  const mesVisto = Math.min(mes, mesAtual);
  const { linhas, tot } = balancete(lancs, mesVisto);

  function escolher(n: 2 | 4 | 6 | 8) {
    setColunas(n);
    try {
      localStorage.setItem("contabilidade.colunas", String(n));
    } catch {
      /* sem armazenamento: só não lembra */
    }
  }

  const ini2: GrupoCol = {
    rot: "Saldo inicial", cor: COR_BAL.ini,
    cols: [
      { rot: "devedor", val: (l) => dev(l.ini), tot: tot.iniD },
      { rot: "credor", val: (l) => cre(l.ini), tot: tot.iniC },
    ],
  };
  const ini1: GrupoCol = { rot: "Saldo inicial", cor: COR_BAL.ini, cols: [{ rot: "D ou C", val: (l) => (igual(l.ini, 0) ? 0 : fmtSaldo(l.ini)), tot: "D = C" }] };
  const mov: GrupoCol = {
    rot: "Movimento", cor: COR_BAL.mov,
    cols: [
      { rot: "débito", val: (l) => l.d, tot: tot.d },
      { rot: "crédito", val: (l) => l.c, tot: tot.c },
    ],
  };
  const ef: GrupoCol = {
    rot: "Efeito líquido", cor: COR_BAL.ef,
    cols: [
      { rot: "devedor", val: (l) => dev(l.ef), tot: tot.efD },
      { rot: "credor", val: (l) => cre(l.ef), tot: tot.efC },
    ],
  };
  const fim2: GrupoCol = {
    rot: "Saldo final", cor: COR_BAL.fim,
    cols: [
      { rot: "devedor", val: (l) => dev(l.fim), tot: tot.fimD },
      { rot: "credor", val: (l) => cre(l.fim), tot: tot.fimC },
    ],
  };
  const fim1: GrupoCol = { rot: "Saldo final", cor: COR_BAL.fim, cols: [{ rot: "D ou C", val: (l) => fmtSaldo(l.fim), tot: "D = C" }] };
  const grupos = colunas === 2 ? [fim2] : colunas === 4 ? [ini1, mov, fim1] : colunas === 6 ? [ini2, mov, fim2] : [ini2, mov, ef, fim2];
  const cols = grupos.flatMap((g) => g.cols.map((c) => ({ ...c, cor: g.cor })));
  const cel = (v: number | string) => (typeof v === "string" ? v : igual(v, 0) ? "" : fmt(v));
  const fechou = igual(tot.iniD, tot.iniC) && igual(tot.d, tot.c) && igual(tot.fimD, tot.fimC);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold text-mut sm:hidden">Colunas:</span>
        <div className="inline-flex rounded-xl bg-navy-900/60 p-1">
          {([2, 4, 6, 8] as const).map((n) => (
            <button
              key={n}
              onClick={() => escolher(n)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1 text-[13px] font-bold transition-colors ${
                colunas === n ? "bg-gold text-navy-950" : "text-dim hover:text-txt"
              }`}
            >
              {n}
              <span className="max-sm:hidden"> colunas</span>
            </button>
          ))}
        </div>
        {mesAtual > 1 && (
          <select
            value={mesVisto}
            onChange={(e) => setMes(Number(e.target.value))}
            className="h-8 rounded-lg border border-line/70 bg-navy-900/70 px-2 text-[13px] text-txt"
            aria-label="Mês do balancete"
          >
            {Array.from({ length: mesAtual }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Mês {m}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="text-[13px] text-dim">{EXPLICA_COLUNAS[colunas]}</p>
      {!linhas.length ? (
        <Vazio>Sem lançamentos no mês {mesVisto}.</Vazio>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-separate border-spacing-0.5 text-[12px] tabular-nums">
            <thead>
              <tr>
                <th />
                {grupos.map((g) => (
                  <th
                    key={g.rot}
                    colSpan={g.cols.length}
                    className="rounded-md px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-navy-950"
                    style={{ background: g.cor }}
                  >
                    {g.rot}
                  </th>
                ))}
              </tr>
              <tr>
                <th />
                {cols.map((c, i) => (
                  <th key={i} className="rounded-md px-2 py-0.5 text-[10px] font-bold" style={{ color: c.cor, background: `${c.cor}1c` }}>
                    {c.rot}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.conta.id}>
                  <td className="min-w-28 max-w-44 rounded-md bg-navy-700/60 px-2 py-1 font-semibold leading-tight text-txt">
                    {l.conta.nome}
                  </td>
                  {cols.map((c, i) => {
                    const v = cel(c.val(l));
                    return (
                      <td key={i} className="rounded-md px-2 py-1 text-right font-semibold text-txt" style={{ background: `${c.cor}12` }}>
                        {v || <span className="text-mut">·</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="rounded-md bg-navy-950/70 px-2 py-1 text-[11px] font-extrabold tracking-wide text-gold">TOTAL</td>
                {cols.map((c, i) => (
                  <td key={i} className="rounded-md bg-navy-950/70 px-2 py-1 text-right font-extrabold" style={{ color: c.cor }}>
                    {cel(c.tot)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {linhas.length > 0 && (
        <p className={`text-[13px] ${fechou ? "text-green" : "text-red"}`}>
          {fechou ? "✓ Em cada par de colunas, a soma do devedor bate com a do credor." : "✗ Algum par de colunas não fechou."}
        </p>
      )}
    </div>
  );
}

// ---------- balanço patrimonial ----------

export function BalancoView({ lancs }: { lancs: Lancamento[] }) {
  const b = balanco(lancs);
  const grupo = (g: Grupo) => b.grupos.find((x) => x.grupo === g)!;
  if (!lancs.length) return <Vazio>O balanço aparece quando houver lançamentos.</Vazio>;
  const Bloco = ({ g, extra }: { g: Grupo; extra?: ReactNode }) => {
    const x = grupo(g);
    return (
      <div>
        <div className="flex justify-between border-b border-line/50 pb-0.5 text-[12px] font-extrabold uppercase tracking-wide text-dim">
          <span>{NOME_GRUPO[g]}</span>
          <span className="tabular-nums">{fmt(x.total + (g === "PL" ? b.resultado : 0))}</span>
        </div>
        <div className="space-y-0.5 py-1">
          {x.contas.map(({ conta, valor }) => (
            <div key={conta.id} className="flex justify-between gap-2 pl-2 text-[13px]">
              <span className="min-w-0 truncate text-txt">
                {conta.nome} {(g === "AC" || g === "ANC") && <span className="text-[11px] text-mut">· {conta.sub}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-txt">{valorConta(valor)}</span>
            </div>
          ))}
          {extra}
          {!x.contas.length && !extra && <p className="pl-2 text-[12px] text-mut">—</p>}
        </div>
      </div>
    );
  };
  const resultadoAberto = !igual(b.resultado, 0);
  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <Bloco g="AC" />
          <Bloco g="ANC" />
          <div className="flex justify-between rounded-lg bg-blue/10 px-2 py-1.5 text-sm font-extrabold text-blue">
            <span>Total do ativo</span>
            <span className="tabular-nums">{fmt(b.ativo)}</span>
          </div>
        </div>
        <div className="space-y-3">
          <Bloco g="PC" />
          <Bloco g="PNC" />
          <Bloco
            g="PL"
            extra={
              resultadoAberto ? (
                <div className="flex justify-between gap-2 pl-2 text-[13px] text-gold-soft">
                  <span className="min-w-0 truncate">Resultado do período (ainda na DRE)</span>
                  <span className="shrink-0 tabular-nums">{valorConta(b.resultado)}</span>
                </div>
              ) : undefined
            }
          />
          <div className="flex justify-between rounded-lg bg-green/10 px-2 py-1.5 text-sm font-extrabold text-green">
            <span>Total do passivo + PL</span>
            <span className="tabular-nums">{fmt(b.passivo + b.pl)}</span>
          </div>
        </div>
      </div>
      <p className="text-[13px] text-dim">
        Circulante = vence ou realiza em até 12 meses; não circulante = depois disso. Redutoras aparecem entre parênteses.
        {resultadoAberto && " O resultado ainda está nas contas da DRE: apure o resultado (aba DRE) para ele virar Lucros acumulados."}
      </p>
    </div>
  );
}

// ---------- DRE ----------

export function DreView({ lancs, onEncerrar }: { lancs: Lancamento[]; onEncerrar: () => void }) {
  const d = dre(lancs);
  const t = totais(lancs);
  const m = movimentos(lancs);
  const podeEncerrar = CONTAS.some((c) => {
    if (c.grupo !== "REC" && c.grupo !== "DESP") return false;
    const x = m.get(c.id);
    return !!x && !igual(x.d - x.c, 0);
  });
  return (
    <div className="space-y-3">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-mut">
        {d.encerrado ? "Último exercício (já encerrado)" : "Exercício em aberto"}
      </p>
      {d.vazio ? (
        <Vazio>Ainda não há receita nem despesa.</Vazio>
      ) : (
        <div className="space-y-0.5 text-[13px]">
          {d.linhas.map((l, i) =>
            l.tipo === "conta" ? (
              <div key={i} className="flex justify-between gap-2 pl-4 text-dim">
                <span className="min-w-0 truncate">
                  {l.valor < 0 ? "(−) " : "(+) "}
                  {l.rotulo}
                </span>
                <span className="shrink-0 tabular-nums">{valorConta(l.valor)}</span>
              </div>
            ) : (
              <div
                key={i}
                className={`flex justify-between gap-2 rounded-md px-2 py-1 font-bold ${
                  l.tipo === "resultado"
                    ? l.valor < 0
                      ? "bg-red/12 text-red"
                      : "bg-green/12 text-green"
                    : "bg-navy-900/50 text-txt"
                }`}
              >
                <span>{l.rotulo}</span>
                <span className="tabular-nums">{valorConta(l.valor)}</span>
              </div>
            )
          )}
        </div>
      )}
      <div className="rounded-xl border border-line/50 bg-navy-900/40 p-3 text-[13px] text-dim">
        <p>
          <b className="text-txt">Apurar o resultado</b> = encerrar receitas e despesas na ARE e levar o lucro (ou prejuízo) para
          Lucros ou prejuízos acumulados, no PL. As contas da DRE voltam a zero para o próximo exercício.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={onEncerrar} disabled={!podeEncerrar}>
            Apurar o resultado
          </Button>
          {podeEncerrar && (
            <span className="text-[12px] text-mut">
              vai levar {t.resultado < 0 ? "um prejuízo" : "um lucro"} de {fmt(Math.abs(t.resultado))} ao PL
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
