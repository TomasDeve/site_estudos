import { ehTraco, type Guarda, type Traco } from "@/features/conteudos/caneta";

/**
 * Riscos, textos e observações de um caderno, guardados na conta (tabela caderno_riscos) para valer no
 * celular e no computador. O que ainda não subiu fica numa fila neste aparelho: sem internet nada se
 * perde, e sobe quando ela voltar.
 */

/** Uma linha de caderno_riscos. */
export interface LinhaRisco {
  id: string;
  /** O data-b do caderno em que o risco está preso. */
  bloco: number;
  /** Começo do texto do bloco, para achar o lugar se o caderno for refeito. */
  trecho: string;
  dados: Omit<Traco, "id">;
}

export interface Conexao {
  salvar: (linha: LinhaRisco) => Promise<void>;
  apagar: (id: string) => Promise<void>;
}

const FILA = "caderno.riscos.fila.";

export const chaveDoBloco = (b: number | string) => `b:${b}`;

function tracoDe({ id, dados }: LinhaRisco): Traco | null {
  const t = { ...dados, id };
  return ehTraco(t) ? t : null;
}

export class RiscosCaderno implements Guarda {
  readonly tracos = new Map<string, Traco[]>();
  /** Tem coisa que não conseguiu subir. */
  falhou = false;
  trechoDe: (bloco: number) => string = () => "";
  private banco = new Map<string, LinhaRisco>();
  /** O que falta subir; null = apagar. */
  private fila = new Map<string, LinhaRisco | null>();
  /** O que subiu há pouco: uma busca que começou antes disso ainda traz o estado antigo. */
  private subiram = new Map<string, { linha: LinhaRisco | null; em: number }>();
  private enviando = false;
  private ouvintes = new Set<() => void>();
  private chaveFila: string;
  private conexao: Conexao;
  private aparelho: Storage;
  private agora: () => number;

  constructor(cadernoId: string, conexao: Conexao, aparelho: Storage = localStorage, agora = () => performance.now()) {
    this.chaveFila = FILA + cadernoId;
    this.conexao = conexao;
    this.aparelho = aparelho;
    this.agora = agora;
    try {
      const salva: unknown = JSON.parse(aparelho.getItem(this.chaveFila) ?? "[]");
      if (Array.isArray(salva)) this.fila = new Map(salva as [string, LinhaRisco | null][]);
    } catch {
      /* fila estragada: ignora */
    }
    this.remontar();
  }

  ouvir = (f: () => void) => {
    this.ouvintes.add(f);
    return () => void this.ouvintes.delete(f);
  };

  /** Troca os riscos de um bloco e põe na fila só o que mudou. */
  gravar(chave: string, lista: Traco[]) {
    const bloco = Number(chave.slice(2));
    const antes = this.tracos.get(chave) ?? [];
    this.tracos.set(chave, lista);
    const continua = (id: string) => [...this.tracos.values()].some((l) => l.some((t) => t.id === id));
    // o que mudou de bloco sai de um e entra no outro com o mesmo id: não é para apagar
    for (const { id } of antes) if (!continua(id)) this.fila.set(id, null);
    for (const t of lista) {
      if (antes.includes(t)) continue;
      const { id, ...dados } = t;
      this.fila.set(id, { id, bloco, trecho: this.trechoDe(bloco).replace(/\s+/g, " ").trim().slice(0, 80), dados });
    }
    this.guardarFila();
    setTimeout(() => void this.enviar());
  }

  /** O que veio do banco, numa busca que começou em `inicio`. */
  receber(linhas: LinhaRisco[], inicio: number) {
    this.banco = new Map(linhas.map((l) => [l.id, l]));
    for (const [id, { linha, em }] of this.subiram) {
      if (em < inicio) this.subiram.delete(id);
      else if (linha) this.banco.set(id, linha);
      else this.banco.delete(id);
    }
    this.remontar();
    this.avisar();
  }

  /** Sobe a fila, um de cada vez. O que falhar continua nela para a próxima tentativa. */
  async enviar() {
    if (this.enviando) return;
    this.enviando = true;
    const falhas = new Set<string>();
    for (;;) {
      const prox = [...this.fila].find(([id]) => !falhas.has(id));
      if (!prox) break;
      const [id, linha] = prox;
      try {
        await (linha ? this.conexao.salvar(linha) : this.conexao.apagar(id));
      } catch {
        falhas.add(id);
        continue;
      }
      if (this.fila.get(id) === linha) this.fila.delete(id); // mudou de novo no caminho: sobe outra vez
      if (linha) this.banco.set(id, linha);
      else this.banco.delete(id);
      this.subiram.set(id, { linha, em: this.agora() });
      this.guardarFila();
    }
    this.enviando = false;
    if (this.falhou !== falhas.size > 0) {
      this.falhou = falhas.size > 0;
      this.avisar();
    }
  }

  private remontar() {
    const linhas = new Map(this.banco);
    for (const [id, linha] of this.fila) {
      if (linha) linhas.set(id, linha);
      else linhas.delete(id);
    }
    this.tracos.clear();
    for (const linha of linhas.values()) {
      const t = tracoDe(linha);
      if (!t) continue;
      const chave = chaveDoBloco(linha.bloco);
      this.tracos.set(chave, [...(this.tracos.get(chave) ?? []), t]);
    }
  }

  private guardarFila() {
    try {
      if (this.fila.size) this.aparelho.setItem(this.chaveFila, JSON.stringify([...this.fila]));
      else this.aparelho.removeItem(this.chaveFila);
    } catch {
      /* sem espaço neste aparelho: ainda sobe para a conta enquanto a página estiver aberta */
    }
  }

  private avisar() {
    this.ouvintes.forEach((f) => f());
  }
}
