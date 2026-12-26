# Leva o livro de Estatística para o leitor do site, um assunto (bloco) por vez.
#   1. py -X utf8 tools/caderno-site/linhas.py <livro.pdf> <tmp>/linhas.json
#   2. py -X utf8 tools/caderno-site/estatistica.py montar <livro.pdf> <tmp>
#   3. node tools/caderno-site/rodar.mjs <tmp>/livro.html <tmp>/linhas.json <tmp>/caderno.json
#   4. py -X utf8 tools/caderno-site/estatistica.py recortar <tmp> 4 [5 6 ...]   (todos os assuntos que ficam no ar)
#   5. node tools/caderno-site/subir.mjs <tmp>/site.json <id do caderno>
# O resumo do fim de cada bloco vira a "Revisão final" de revisoes_estatistica.py (quando existe).
# Os data-b são contados por assunto (assunto 4 = 40000 em diante): incluir outro assunto não move os grifos.
import json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
LIVRO = os.path.join(AQUI, "..", "..", "impressao", "Estatistica-Livro-PCPE")
modo, *resto = sys.argv[1:]
sys.argv = ["x"]
sys.path[:0] = [LIVRO, AQUI]
from revisoes_estatistica import REV, TOPICO  # noqa: E402


def secoes_do_pdf(pdf):
    """Página de cada seção ("4.3") e do resumo de cada bloco."""
    import pymupdf
    pgs, bloco = {}, None
    for i, p in enumerate(pymupdf.open(pdf)):
        linhas = [l.strip() for l in p.get_text().split("\n")]
        for l in linhas:
            m = re.fullmatch(r"BLOCO (\d+)", l)
            if m:
                bloco = m[1]
                pgs.setdefault("b" + bloco, i + 1)
            if bloco and re.fullmatch(re.escape(bloco) + r"\.\d{1,2}", l):
                pgs.setdefault(l, i + 1)
            if bloco and l.startswith("RESUMO DO BLOCO"):
                pgs.setdefault("r" + bloco, i + 1)
    return pgs


def revisao_html(r, f, pg):
    cartoes = "".join(
        f'<div class="rf"><div class="rf-n">{f(n)}</div><div class="fx">{f(x)}</div><p>{f(d)}</p>'
        + (f'<p class="rf-e"><b>Ex.:</b> {f(e)}</p>' if e else "") + "</div>"
        for n, x, d, e in r["formulas"])
    def tab(t):
        cab, *linhas = t["linhas"]
        return (f'<h3>{f(t["titulo"])}</h3>' + (f'<p>{f(t["texto"])}</p>' if t.get("texto") else "")
                + '<table class="curtas"><thead><tr>' + "".join(f"<th>{f(c)}</th>" for c in cab) + "</tr></thead><tbody>"
                + "".join("<tr>" + "".join(f"<td>{f(c)}</td>" for c in l) + "</tr>" for l in linhas) + "</tbody></table>")
    passos = "".join(f"<li>{f(p)}</li>" for p in r["passos"][1])
    atalhos = "".join(f"<li>{f(p)}</li>" for p in r["atalhos"])
    pega = "".join(f'<tr><td>{f(a)}</td><td class="cu">{g}</td><td>{f(c)}</td></tr>' for a, g, c in r["pegadinhas"])
    # data-marca: esta caixa troca o texto da página do resumo, então a marca da página vem junto
    return (f'<div class="rev" data-marca="{pg}"><div class="rev-t">★ Revisão final</div><p class="rev-s">{f(r["sub"])}</p>'
            f'<h3>As fórmulas</h3><div class="rfs">{cartoes}</div>'
            f'<h3>{f(r["passos"][0])}</h3><ol>{passos}</ol>'
            + "".join(tab(t) for t in r["tabelas"])
            + f'<h3>Atalhos para não fazer conta grande</h3><ul>{atalhos}</ul>'
            '<h3>Certo ou errado? Toque na linha para conferir</h3>'
            '<table class="pega-t"><colgroup><col style="width:52%"><col style="width:16%"><col style="width:32%"></colgroup>'
            f'<thead><tr><th>Frase</th><th>Gabarito</th><th>O certo</th></tr></thead><tbody>{pega}</tbody></table>'
            f'<p class="art">{f(r["fonte"])}</p></div>')


if modo == "montar":
    pdf, tmp = resto
    import build
    pgs = secoes_do_pdf(pdf)
    h, infos = build.montar({})
    h = re.sub(r"§§[A-Za-z0-9_]+§§", "", h)
    ini = [m.start() for m in re.finditer(r'<section class="bloco', h)] + [h.rindex('<section class="pg"')]
    partes = [h[: ini[0]]]
    for k, info in enumerate(infos):
        s, n = h[ini[k]: ini[k + 1]], info["num"]
        if n in REV:
            # índice do assunto, logo depois do cartão de abertura (o .pgn vira o toque que leva à página)
            sl = "".join(f'<div class="sl"><span class="t">{build.inline(t)}</span><span class="pgn">{pgs[t.split()[0]]}</span></div>'
                         for key, t, _ in info["secoes"] if key.startswith("s"))
            indice = (f'<div class="indice"><div class="sl rv"><span class="t">★ Revisão final: só as fórmulas</span><span class="pgn">{pgs["r" + n]}</span></div>{sl}</div>')
            i = s.index('<div class="check">')
            i = s.index("</div></div>", i) + len("</div></div>")
            s = s[:i] + indice + s[i:]
            i = s.index('<div class="box resumo">')
            j = s.index("</div></section>", i) if "</div></section>" in s[i:] else s.index("</section>", i)
            assert s[i:j].count("<div") - s[i:j].count("</div>") == 1, "o resumo não é a última caixa do bloco"
            s = s[:i] + revisao_html(REV[n], build.inline, pgs["r" + n]) + s[j + len("</div>"):]
        partes.append(s)
    partes.append(h[ini[-1]:])
    open(os.path.join(tmp, "livro.html"), "w", encoding="utf-8").write("".join(partes))
    json.dump({"pgs": pgs, "tit": {i["num"]: i["tit"] for i in infos}}, open(os.path.join(tmp, "pgs.json"), "w", encoding="utf-8"))
    print("montado; assuntos com revisão final:", ", ".join(REV))
else:
    tmp, *nums = resto
    cad = json.load(open(os.path.join(tmp, "caderno.json"), encoding="utf-8"))
    info = json.load(open(os.path.join(tmp, "pgs.json"), encoding="utf-8"))
    pgs, h, saida, partes = info["pgs"], cad["html"], [], []
    corte = lambda pg: h.rindex("<", 0, h.index(f'id="pg-{pg}"'))
    for n in sorted(nums, key=int):
        a, z = pgs["b" + n], pgs["b" + str(int(n) + 1)] - 1
        t = h[corte(a): corte(z + 1)]
        marcas = [int(x) for x in re.findall(r'id="pg-(\d+)"', t)]
        assert marcas == list(range(a, z + 1)), f"assunto {n}: faltam páginas {set(range(a, z + 1)) - set(marcas)}"
        assert t.count("<section") == t.count("</section>") == 1, "corte no meio do bloco"
        q, r = re.findall(r'class="q[ "]', t), re.findall(r'data-r="', t)
        assert len(q) == len(re.findall(r'data-gab="[A-EX]"', t)) == len(r), f"questões {len(q)}, respostas {len(r)}"
        # tabelas curtas: a letra acompanha a tela do celular e nenhuma palavra parte no meio
        # (com 6 colunas ou mais, letra menor; se os nomes das colunas são compridos e há uma linha só de
        # dados, no celular ela fica em pé: nome à esquerda, valor à direita)
        def classe(m):
            colunas = len(re.findall(r"<t[hd]\b", m[2][: m[2].index("</tr>")]))
            if colunas < 6:
                return f'<table class="curtas">{m[2]}'
            nomes = re.sub(r"<[^>]+>", "", m[2][: m[2].index("</tr>")])
            if m[2].count("<tr") == 2 and len(nomes) > 45:
                return f'<table class="largas empe" style="--n:{colunas}">{m[2]}'
            return f'<table class="largas">{m[2]}'
        t = re.sub(r'<table(?: class="(larga|compacta)")?>(.*?</table>)', classe, t, flags=re.S)
        t = re.sub(r'class="q (?:facil|medio|dificil)\b', 'class="q', t)  # a cor não pode entregar o nível
        cont = iter(range(int(n) * 10000, int(n) * 10000 + 9999))
        t = re.sub(r'data-b="\d+"', lambda _: f'data-b="{next(cont)}"', t)
        saida.append(t)
        partes.append({"topico_id": TOPICO[n], "titulo": info["tit"][n], "pg": a, "fim": z, "revisao": pgs["r" + n]})
        print(f"assunto {n}: págs. {a} a {z}, {len(q)} questões, {len(t)} letras")
    json.dump({"html": "".join(saida), "rel": {"falhas": []}, "partes": partes}, open(os.path.join(tmp, "site.json"), "w", encoding="utf-8"), ensure_ascii=False)
