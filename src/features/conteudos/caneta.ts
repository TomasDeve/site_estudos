/**
 * A conta por trás da caneta (ver AreaCaneta.tsx): o risco, onde ele fica guardado e a que
 * letra do texto ele está preso. Fica só neste aparelho (localStorage), um item por bloco; nos
 * cadernos fica na conta (ver cadernos/riscosCaderno.ts).
 */

export const CORES = [
  { id: "vermelho", nome: "Vermelho", valor: "var(--color-red)" },
  { id: "verde", nome: "Verde", valor: "var(--color-green)" },
  { id: "azul", nome: "Azul", valor: "var(--color-blue)" },
] as const;
export type Cor = (typeof CORES)[number]["id"];

export interface Traco {
  id: string;
  cor: Cor;
  /** Letra do bloco a que o risco está preso (posição no texto); -1 = o canto do bloco. */
  em: number;
  /** Tamanho da letra quando foi riscado: se a fonte mudar, o risco acompanha. */
  fonte: number;
  /** Pontos x, y, x, y… contados a partir da letra (ou do canto). Texto e observação têm um ponto só. */
  p: number[];
  /** Sem tipo é um risco. "texto": escrito solto por cima da página; "obs": um (!) que abre a observação. */
  tipo?: "texto" | "obs";
  texto?: string;
}

/** Onde os riscos de uma página ficam guardados, por bloco. */
export interface Guarda {
  tracos: Map<string, Traco[]>;
  /** Troca os riscos de um bloco. Dá erro se não couber no aparelho. */
  gravar: (chave: string, lista: Traco[]) => void;
}

/** O padrão: só neste aparelho. */
export function guardaNoAparelho(): Guarda {
  const tracos = lerTracos();
  return {
    tracos,
    gravar(chave, lista) {
      tracos.set(chave, lista);
      gravarTracos(chave, lista);
    },
  };
}

const PREFIXO = "caneta:";

export const ehTraco = (t: unknown): t is Traco => {
  const x = t as Traco | null;
  if (!x || typeof x.id !== "string" || typeof x.em !== "number" || !(x.fonte > 0) || !Array.isArray(x.p)) return false;
  return x.tipo ? x.p.length === 2 && !!x.texto : x.p.length >= 4;
};

/** Todos os riscos deste aparelho, por bloco. */
export function lerTracos(guarda: Storage = localStorage): Map<string, Traco[]> {
  const out = new Map<string, Traco[]>();
  for (let i = 0; i < guarda.length; i++) {
    const k = guarda.key(i);
    if (!k?.startsWith(PREFIXO)) continue;
    try {
      const lista: unknown = JSON.parse(guarda.getItem(k) ?? "");
      if (Array.isArray(lista)) out.set(k.slice(PREFIXO.length), lista.filter(ehTraco));
    } catch {
      /* item estragado: ignora */
    }
  }
  return out;
}

/** Guarda os riscos de um bloco (sem nenhum, o item some). Dá erro se o aparelho estiver sem espaço. */
export function gravarTracos(chave: string, tracos: Traco[], guarda: Storage = localStorage) {
  if (tracos.length) guarda.setItem(PREFIXO + chave, JSON.stringify(tracos));
  else guarda.removeItem(PREFIXO + chave);
}

/** Nome curto de um texto: o mesmo texto em questões diferentes divide os mesmos riscos. */
export function impressaoDigital(texto: string): string {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${texto.length}`;
}

/** O desenho do risco, com as quinas arredondadas. */
export function caminho(p: number[]): string {
  if (p.length < 4) return "";
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) {
    d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  }
  return `${d}L${p[p.length - 2]} ${p[p.length - 1]}`;
}

/** Distância de um ponto ao risco (para a borracha). */
export function distancia(p: number[], x: number, y: number): number {
  let menor = Infinity;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i];
    const dy = p[i + 3] - p[i + 1];
    const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (dx * dx + dy * dy || 1)));
    menor = Math.min(menor, Math.hypot(x - p[i] - t * dx, y - p[i + 1] - t * dy));
  }
  return menor;
}

/** O meio do risco. */
export function centro(p: number[]): [number, number] {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    y0 = Math.min(y0, p[i + 1]);
    y1 = Math.max(y1, p[i + 1]);
  }
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}

/** Distância de um ponto a um retângulo (0 = dentro). */
export const ateRetangulo = (r: DOMRect, x: number, y: number) =>
  Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
