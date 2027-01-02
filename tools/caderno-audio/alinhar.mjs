// Casa o texto de uma fala com o som dela: a pontuação com as pausas de verdade, e as palavras entre duas pausas
// dividem o tempo. Usado para as palavras da aula (caderno-video/tempos.mjs) e para alongar as pausas (gravar.mjs).

// letras "faladas": vogal dura mais que consoante; sigla soletrada (C M V) pesa como sílaba
const peso = (p) => (/^[A-Z]$/.test(p) ? 3.2 : [...p.toLowerCase()].reduce((s, l) => s + (/[aeiouáéíóúâêôãõà]/.test(l) ? 1.25 : /[a-zç]/.test(l) ? 0.8 : 0), 0) + 0.5);
/** O que é silêncio nesta gravação: 9% do volume alto. `v` = volume a cada 10 ms. */
export const pisoDe = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.8)] * 0.09;

/**
 * Alinha `texto`, falado entre os segundos ini e fim de `v`.
 * palavras = [[início, fim, palavra]…]; cortes = [{ fim: "." , pausa: [de, até] em 10 ms, ou null se a voz não parou }…]
 */
export function alinhar(v, ini, fim, texto, piso = pisoDe(v)) {
  const palavras = [];
  let a = Math.round(ini * 100), z = Math.min(v.length, Math.round(fim * 100));
  while (a < z && v[a] < piso) a++;
  while (z > a && v[z - 1] < piso) z--;
  const pedacos = texto.split(/(?<=[,.;:!?])\s+/).map((s) => s.split(/\s+/));
  const pesos = pedacos.map((s) => s.reduce((x, p) => x + peso(p), 0));
  // pausas de verdade dentro da fala: 60 ms ou mais abaixo do piso
  const pausas = [];
  for (let k = a; k < z; k++) if (v[k] < piso) { let f = k; while (f < z && v[f] < piso) f++; if (f - k >= 6) pausas.push([k, f]); k = f; }
  // casa cada ponto/vírgula com uma pausa, em ordem: perto de onde ela deveria cair e, de preferência, longa
  const calado = pausas.reduce((s, [x, y]) => s + y - x, 0), porPeso = (z - a - calado) / pesos.reduce((s, x) => s + x, 0);
  const falado = (k) => { let s = k - a; for (const [x, y] of pausas) if (x < k) s -= Math.min(y, k) - x; return s; };
  const M = pedacos.length - 1, N = pausas.length, INF = 1e9;
  const ac = pesos.slice(0, -1).reduce((l, x) => [...l, (l.at(-1) ?? 0) + x * porPeso], []);
  const custo = (m, n) => Math.abs(falado(pausas[n][0]) - ac[m]) - Math.min(60, pausas[n][1] - pausas[n][0]) * 0.9;
  const T = Array.from({ length: M + 1 }, () => Array(N + 1).fill(INF)), veio = Array.from({ length: M + 1 }, () => Array(N + 1).fill(0));
  for (let n = 0; n <= N; n++) T[0][n] = 0;
  for (let m = 1; m <= M; m++) for (let n = 0; n <= N; n++) {
    T[m][n] = T[m - 1][n] + 45; veio[m][n] = 2; // pontuação sem pausa
    if (n && T[m][n - 1] < T[m][n]) { T[m][n] = T[m][n - 1]; veio[m][n] = 1; }
    if (n && T[m - 1][n - 1] + custo(m - 1, n - 1) < T[m][n]) { T[m][n] = T[m - 1][n - 1] + custo(m - 1, n - 1); veio[m][n] = 3; }
  }
  const casou = Array(M).fill(null);
  for (let m = M, n = N; m > 0; ) { const q = veio[m][n]; if (q === 3) { casou[--m] = pausas[--n]; } else if (q === 1) n--; else m--; }
  // cortes: [fim do pedaço, começo do próximo]; sem pausa, divide pelo peso entre os vizinhos que casaram
  let de = 0, comeco = a;
  while (de < pedacos.length) {
    let ate = de;
    while (ate < M && !casou[ate]) ate++;
    const termina = ate < M ? casou[ate][0] : z, tudo = pesos.slice(de, ate + 1).reduce((s, x) => s + x, 0);
    let x = comeco;
    for (const p of pedacos.slice(de, ate + 1).flat()) { const d = ((termina - comeco) * peso(p)) / tudo; palavras.push([Math.round(x) / 100, Math.round(x + d) / 100, p]); x += d; }
    comeco = ate < M ? casou[ate][1] : z;
    de = ate + 1;
  }
  return { palavras, cortes: casou.map((pausa, i) => ({ fim: pedacos[i].at(-1).at(-1), pausa })) };
}

/** Sílabas por segundo, sem contar as pausas: acima de uns 6 a voz está corrida para quem está aprendendo. */
export function ritmoDe(v, texto, piso = pisoDe(v)) {
  let a = 0, z = v.length, calado = 0;
  while (a < z && v[a] < piso) a++;
  while (z > a && v[z - 1] < piso) z--;
  for (let k = a; k < z; k++) if (v[k] < piso) { let f = k; while (f < z && v[f] < piso) f++; if (f - k >= 12) calado += f - k; k = f; }
  return ((texto.toLowerCase().match(/[aeiouáéíóúâêôãõà]+/g) ?? []).length * 100) / Math.max(1, z - a - calado);
}
