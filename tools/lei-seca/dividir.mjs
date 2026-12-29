// A voz do Google grava no máximo uns 30 segundos por frase e joga fora o resto, sem avisar. Frase mais
// comprida que LIMITE é dividida numa pausa natural do texto; cada parte vira uma gravação, e o áudio emenda.
export const LIMITE = 380;

/** Quanto custa parar aqui: ponto e vírgula é o melhor lugar; vírgula no meio de uma lista, o pior. */
const LIGACAO = /^(?:e|ou|que|quando|salvo|se|bem como|ainda que|desde que|inclusive|exceto|ressalvad[oa]s?|observad[oa]s?|mas|para|sem|sob|mediante|no caso|nos casos|nos termos|na forma|assegurad[oa]s?|vedad[oa]s?|independentemente|sendo|podendo|devendo|cuj[oa]s?|quer|hipótese)\b/iu;
function paradas(s) {
  const out = [];
  for (const m of s.matchAll(/[;:,] /g)) {
    const depois = s.slice(m.index + 2);
    out.push({ i: m.index, custo: m[0][0] === ";" ? 0 : m[0][0] === ":" ? 0.12 : LIGACAO.test(depois) ? 0.12 : 0.24 });
  }
  if (!out.some((p) => p.i > 60 && p.i < s.length - 60)) for (const m of s.matchAll(/ (?=(?:e|ou|que|para|quando|por|em|com) )/g)) out.push({ i: m.index - 1, custo: 0.4 });
  return out;
}

function partir(s, limite) {
  if (s.length <= limite) return [s];
  const boas = paradas(s).filter((p) => p.i > 60 && p.i < s.length - 60);
  if (!boas.length) return [s];
  const nota = (p) => p.custo + Math.abs(p.i / s.length - 0.5);
  const { i } = boas.reduce((a, b) => (nota(b) < nota(a) ? b : a));
  const fecha = s[i] === ";"; // ali a voz pode descer, como no fim de uma frase; na vírgula ela segue
  const a = fecha ? s.slice(0, i) + "." : s.slice(0, i + 1).trimEnd(), resto = s.slice(i + 1).trimStart();
  return [...partir(a, limite), ...partir(fecha ? resto[0].toUpperCase() + resto.slice(1) : resto, limite)];
}

/** Texto de um trecho → o que mandar para a voz, em partes (quase sempre uma só). */
export function dividir(texto, limite = LIMITE) {
  const partes = [];
  let junto = "";
  for (const frase of texto.split(/(?<=[.!?])\s+/)) {
    const [primeira, ...outras] = partir(frase, limite);
    junto += (junto ? " " : "") + primeira;
    for (const o of outras) {
      partes.push(junto);
      junto = o;
    }
  }
  return [...partes, junto];
}
