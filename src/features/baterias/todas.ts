import type { Bateria } from "@/types/db";

/**
 * Nome curto do simulado para a etiqueta da grade: "Simulado Caveira 02 Pós-edital ·
 * PC PE Agente · 20/12/2026" vira "Caveira 02". Sem número no nome, a data entra para
 * não confundir ("PC PE Agente 15/11").
 */
export function nomeCurtoSimulado(nome: string): string {
  const base = nome
    .split("·")[0]
    .replace(/\([^)]*\)/g, " ")
    .replace(/^\s*simulado\s+/i, "")
    .replace(/p[óo]s-edital/i, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!base) return nome;
  if (/\d/.test(base)) return base;
  const data = nome.match(/(\d{2}\/\d{2})\/\d{4}/);
  return data ? `${base} ${data[1]}` : base;
}

/**
 * Junta as questões de todos os simulados: o mais recente primeiro (a ordem de `baterias`)
 * e, dentro de cada um, na ordem da prova. Questão de bateria comum fica de fora.
 */
export function questoesDosSimulados<
  Q extends { id: string; bateria_id: string | null; bateria_numero: number | null },
>(baterias: Pick<Bateria, "id" | "tipo">[], questoes: Q[]): Q[] {
  const posicao = new Map(baterias.filter((b) => b.tipo === "simulado").map((b, i) => [b.id, i]));
  return questoes
    .filter((q) => q.bateria_id !== null && posicao.has(q.bateria_id))
    .sort(
      (a, b) =>
        posicao.get(a.bateria_id!)! - posicao.get(b.bateria_id!)! ||
        (a.bateria_numero ?? 0) - (b.bateria_numero ?? 0) ||
        a.id.localeCompare(b.id)
    );
}

/** Agrupa mantendo a ordem em que cada chave aparece. */
export function agruparPor<T>(lista: T[], chaveDe: (x: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const x of lista) {
    const chave = chaveDe(x);
    const grupo = out.get(chave);
    if (grupo) grupo.push(x);
    else out.set(chave, [x]);
  }
  return out;
}

/**
 * A matéria de uma bateria: a que tem mais da metade das questões (a prova de Português
 * com duas de Redação Oficial é de Português). Sem maioria, null: "Várias matérias".
 */
export function materiaDaBateria<Q>(questoes: Q[], materiaDe: (q: Q) => string | undefined): string | null {
  for (const [id, qs] of agruparPor(questoes, (q) => materiaDe(q) ?? "")) {
    if (id && qs.length * 2 > questoes.length) return id;
  }
  return null;
}
