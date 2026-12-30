import { describe, expect, it } from "vitest";
import {
  chaveArtigo,
  duracao,
  htmlDoBloco,
  lidosDoBloco,
  marcaDaIdeia,
  procurarArtigos,
  rotulosDasIdeias,
  rotulosDosTrechos,
  rotuloArtigo,
  siglaDaLei,
  trechoDaLei,
  type ArtigoLei,
  type Remissao,
} from "./textoLei";

const furto: ArtigoLei = {
  n: "155",
  r: "Furto",
  q: 14,
  c: [["Capítulo I", "Do Furto"]],
  it: [
    ["art", "", "Subtrair, para si ou para outrem, coisa alheia móvel:"],
    ["pena", "", "Pena - reclusão, de um a quatro anos, e multa."],
    ["par", "§ 1º", "A pena aumenta-se de um terço, salvo disposição em contrário.", { q: 5, o: "STF, 01/07/2026: não vale mais." }],
    ["inc", "I", "com destruição <de> obstáculo", { n: "Lei 15.397/2026", i: 1 }],
  ],
};

describe("rótulos e tempo", () => {
  it("ordinal só até o 9", () => {
    expect(rotuloArtigo("5")).toBe("5º");
    expect(rotuloArtigo("8-A")).toBe("8º-A");
    expect(rotuloArtigo("10")).toBe("10");
    expect(rotuloArtigo("147-A")).toBe("147-A");
  });
  it("sigla e duração", () => {
    expect(siglaDaLei("cp", "Código Penal")).toBe("CP");
    expect(siglaDaLei("l11343", "Lei 11.343/2006")).toBe("Lei 11.343");
    expect(duracao(20)).toBe("1 min");
    expect(duracao(170 * 60)).toBe("1h");
    expect(duracao(170 * 75)).toBe("1h15");
  });
});

describe("htmlDoBloco", () => {
  const html = htmlDoBloco([furto, { n: "1", r: "Conceito", f: "licp", it: [["art", "", "Texto."]] }]);

  it("os números dos trechos crescem na ordem da tela", () => {
    // é a ordem que os grifos usam: a observação vem logo depois do trecho dela
    const b = [...html.matchAll(/data-b="(\d+)"/g)].map((m) => Number(m[1]));
    expect(b).toEqual([10000, 10010, 10020, 10025, 10030, 20000]);
  });
  it("não deixa passar HTML do texto e destaca a palavra que vira a questão", () => {
    expect(html).toContain("destruição &lt;de&gt; obstáculo");
    expect(html).toContain('<i class="vira">salvo</i>');
  });
  it("mostra questões, lei nova e a decisão do STF", () => {
    expect(html).toContain("★ 14");
    expect(html).toContain("Novo · Lei 15.397/2026");
    expect(html).toContain("<b>STF, 01/07/2026:</b>");
  });
  it("bloco com duas leis diz de qual é o artigo", () => {
    expect(html).toContain("<h2><b>Art. 155</b>");
    expect(html).toContain("<h2><b>LICP, art. 1º</b>");
    expect(html).toContain('data-a="licp:1"');
  });
});

describe("progresso e busca", () => {
  const blocos = [
    {
      lei: "cp",
      lei_nome: "Código Penal",
      lei_desc: "Decreto-Lei 2.848/1940",
      titulo: "Furto e roubo",
      indice: [
        { n: "155", r: "Furto", q: 14 },
        { n: "157", r: "Roubo", q: 9 },
      ],
    },
    {
      lei: "cpp",
      lei_nome: "Código de Processo Penal",
      lei_desc: "Decreto-Lei 3.689/1941",
      titulo: "Prova",
      indice: [
        { n: "155", r: "Livre convencimento", q: 4 },
        { n: "158-A", r: "Cadeia de custódia" },
        { n: "158", r: "Exame de corpo de delito" },
      ],
    },
  ];
  const achar = (b: string) => procurarArtigos(blocos, b).map((x) => `${x.bloco.lei} ${chaveArtigo(x.artigo)}`);

  it("conta só artigo que existe no bloco", () => {
    expect(lidosDoBloco(blocos[0].indice, ["155", "999"])).toBe(1);
    expect(lidosDoBloco(blocos[0].indice, undefined)).toBe(0);
  });
  it("acha por número, por lei e por título sem acento", () => {
    expect(achar("155")).toEqual(["cp 155", "cpp 155"]);
    expect(achar("cpp art. 155")).toEqual(["cpp 155"]);
    expect(achar("158")).toEqual(["cpp 158", "cpp 158-A"]);
    expect(achar("cadeia de custodia")).toEqual(["cpp 158-A"]);
    expect(achar("  ")).toEqual([]);
    expect(achar("usucapião")).toEqual([]);
  });
});

describe("áudio", () => {
  const artigos: ArtigoLei[] = [
    { n: "9", r: "Teste", it: [["art", "", "Se resulta:"], ["inc", "II", "x"], ["ali", "a)", "y"], ["pena", "", "Pena - multa."]] },
    { n: "121-A", r: "Outro", it: [["art", "", "Caput."], ["par", "§ 1º", "z", { o: "STF: vale." }], ["inc", "I", "w"], ["rub", "", "Aumento de pena"], ["par", "Parágrafo único", "k"]] },
  ];
  it("dá nome a cada trecho, na mesma numeração da tela", () => {
    const r = rotulosDosTrechos(artigos);
    expect([...r]).toEqual([
      [10_000, "Art. 9º"],
      [10_010, "Art. 9º, II"],
      [10_020, "Art. 9º, II, a"],
      [10_030, "Art. 9º, pena"],
      [20_000, "Art. 121-A"],
      [20_010, "Art. 121-A, § 1º"],
      [20_015, "Art. 121-A, § 1º (observação)"],
      [20_020, "Art. 121-A, § 1º, I"],
      [20_030, "Art. 121-A, aumento de pena"],
      [20_040, "Art. 121-A, par. único"],
    ]);
    const naTela = [...htmlDoBloco(artigos).matchAll(/data-b="(\d+)"/g)].map((m) => Number(m[1]));
    expect([...r.keys()]).toEqual(naTela);
  });
});

describe("referência a outro artigo", () => {
  const artigos: ArtigoLei[] = [{ n: "129", r: "Lesão", it: [["art", "", "Aumenta-se a pena nas hipóteses dos §§ 4º e 6º do art. 121 deste Código."], ["par", "§ 1º", "No § 3º, salvo o do art. 2º."]] }];
  const r = (b: number, f: string): Remissao => ({ b, f, t: f, s: "", r: "", l: [] });
  it("põe o (!) colado na última palavra, sem mudar o texto que os grifos contam", () => {
    const h = htmlDoBloco(artigos, [r(10_000, "§§ 4º e 6º do art. 121"), r(10_010, "§ 3º"), r(10_010, "art. 2º")]);
    expect(h).toContain('do art. <span class="cola">121<button type="button" class="nota" data-nt data-r="0" aria-label="O que é: §§ 4º e 6º do art. 121"></button></span> deste Código.');
    expect([...h.matchAll(/data-r="(\d)"/g)].map((m) => m[1])).toEqual(["0", "1", "2"]);
    const texto = (x: string) => x.replace(/<[^>]+>/g, "");
    expect(texto(h)).toBe(texto(htmlDoBloco(artigos)));
  });
  it("põe a caixa do entendimento embaixo do trecho, depois da observação, sem contar como trecho nem como texto", () => {
    const com: ArtigoLei[] = [{ n: "2", r: "Lei no tempo", it: [["art", "", "Um.", { o: "STF: vale." }], ["par", "§ 1º", "No § 3º."]] }];
    const s711: Remissao = { b: 10_000, j: "STF Súmula 711", d: "Vale a lei <mais> grave.", t: "", s: "", r: "", l: [] };
    const h = htmlDoBloco(com, [s711, { ...s711, j: "STF Súmula 611" }, r(10_010, "§ 3º")]);
    expect(h).toContain(
      '</b> vale.</p><button type="button" class="juris" data-nt data-r="0" data-i="10005.01"><i aria-hidden="true">!</i><span><b>STF Súmula 711:</b> Vale a lei &lt;mais&gt; grave.</span></button>'
    );
    expect([...h.matchAll(/class="(juris|nota)" data-nt data-r="(\d)"/g)].map((m) => m[1] + m[2])).toEqual(["juris0", "juris1", "nota2"]);
    expect(h.replace(/<button.*?<\/button>/g, "").replace(/<span class="cola">(.*?)<\/span>/g, "$1")).toBe(htmlDoBloco(com).replace(/<button.*?<\/button>/g, ""));
  });
});

describe("ideias dos entendimentos na voz", () => {
  const caixa = (b: number, j: string): Remissao => ({ b, j, d: "a ideia", t: j, s: "s", r: "r", l: [] });
  const remissoes = [caixa(10020, "STF Súmula 1"), caixa(10020, "STJ Tema 2"), { b: 10010, f: "multa", t: "t", s: "s", r: "r", l: [] }, caixa(10030, "Doutrina (x)")];

  it("cada caixa tem uma marca própria, entre o trecho dela e o seguinte", () => {
    expect([marcaDaIdeia(10020, 0), marcaDaIdeia(10020, 1), marcaDaIdeia(290340, 4)]).toEqual([10025.01, 10025.02, 290345.05]);
    for (let n = 0; n < 9; n++) expect(marcaDaIdeia(10020, n)).toBeGreaterThan(10025);
    expect(marcaDaIdeia(10020, 8)).toBeLessThan(10030);
  });
  it("a leitura guarda o trecho de lei, e não a caixa nem a observação errada", () => {
    expect([10020, 10025, 10025.01, 290345.05].map(trechoDaLei)).toEqual([10020, 10025, 10020, 290340]);
  });
  it("o tocador mostra o dono, e a caixa na tela tem a mesma marca", () => {
    const donos = rotulosDasIdeias(remissoes);
    expect([...donos]).toEqual([[10025.01, "STF Súmula 1"], [10025.02, "STJ Tema 2"], [10035.01, "Doutrina (x)"]]);
    const html = htmlDoBloco([furto], remissoes);
    for (const b of donos.keys()) expect(html.split(`data-i="${b}"`)).toHaveLength(2);
    expect(html.match(/data-i=/g)).toHaveLength(3);
  });
});

describe("★ que abre as questões", () => {
  it("leva a chave do artigo e a do item, e só existe quando há questão", () => {
    const h = htmlDoBloco([
      { n: "5", r: "direitos", q: 7, it: [["art", "", "Todos"], ["inc", "XI", "casa", { q: 3 }]] },
      { n: "155", r: "furto", f: "cp", q: 1, it: [["art", "", "Subtrair"]] },
      { n: "6", r: "sociais", it: [["art", "", "São"]] },
    ]);
    expect([...h.matchAll(/class="cai" data-nt data-q="([^"]+)" title="([^"]+)"/g)].map((m) => [m[1], m[2]])).toEqual([
      ["5", "Ver as 7 questões que cobram este artigo"],
      ["5#1", "Ver as 3 questões que cobram este trecho"],
      ["cp:155", "Ver a questão que cobra este artigo"],
    ]);
  });
});
