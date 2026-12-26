/**
 * Baixa o arquivo de uma tela. Cada publicação troca o nome desses arquivos: uma aba que já estava
 * aberta pede o antigo, que não existe mais. Nesse caso a página se recarrega sozinha, já na versão
 * nova e no endereço que ele abriu. Sem internet não recarrega (sairia do site): mostra o aviso.
 */

const CHAVE = "site.recarregou";
/** Falhou de novo logo depois de recarregar: recarregar outra vez não resolve. */
const INTERVALO_MS = 20_000;
const TENTATIVAS = 3;
const ESPERA_MS = 1500;

export interface Pagina {
  noAr: () => Promise<boolean>;
  recarregar: () => void;
  /** quando recarregou por este motivo pela última vez (ms) */
  ultima: () => number;
  anotar: (agora: number) => void;
  esperar: (ms: number) => Promise<void>;
}

const navegador: Pagina = {
  noAr: async () => {
    try {
      return (await fetch("/", { cache: "no-store", signal: AbortSignal.timeout(5000) })).ok;
    } catch {
      return false;
    }
  },
  recarregar: () => window.location.reload(),
  ultima: () => Number(sessionStorage.getItem(CHAVE)) || 0,
  anotar: (agora) => sessionStorage.setItem(CHAVE, String(agora)),
  esperar: (ms) => new Promise((ok) => setTimeout(ok, ms)),
};

export async function carregarTela<M>(importar: () => Promise<M>, p: Pagina = navegador): Promise<M> {
  try {
    return await importar();
  } catch (erro) {
    if (Date.now() - p.ultima() < INTERVALO_MS) throw erro;
    // durante a publicação o site pode ficar uns segundos sem responder
    for (let n = 1; !(await p.noAr()); n++) {
      if (n >= TENTATIVAS) throw erro;
      await p.esperar(ESPERA_MS);
    }
    p.anotar(Date.now());
    p.recarregar();
    return new Promise<never>(() => {}); // segue no "carregando" até a página recarregar
  }
}
