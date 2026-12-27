# Desenho comum dos cadernos de REVISÃO no site (revisao_estatistica.py, revisao_contabilidade.py): um assunto por página,
# só conceitos, fórmulas e lançamentos, sem questões. Cada arquivo traz o conteúdo (PAGINAS e EXEMPLOS) e chama gerar().
# Uso: py -X utf8 tools/caderno-site/revisao_<materia>.py <tmp>
#      node tools/caderno-site/rodar.mjs <tmp>/revisao.html <tmp>/vazio.json <tmp>/revisao.json
#      py -X utf8 tools/caderno-site/revisao_<materia>.py <tmp> partes      (atalhos de cada assunto e numeração dos grifos)
#      node tools/caderno-site/subir.mjs <tmp>/revisao.json <id do caderno> <versao>
# Marcação: **negrito**, ^{2}, _{h}, √{...}, [[em cima // embaixo]] para fração ⟦conta que não quebra de linha⟧ e ⦅fração entre parênteses grandes⦆.
# Lançamento: lista de ("D" ou "C", conta) no cartão; no exemplo, ("D", conta, valor).
import json
import re
import sys
from pathlib import Path


def f(t):
    """Marcação → HTML, com as mesmas classes do caderno (.fr = fração, .rad = raiz)."""
    # P(A ∩ B) nunca quebra no meio (depois da barra do P(A | B) nem o espaço fixo segura: vai no ⟦⟧)
    t = re.sub(r"P\([^()]*\)", lambda m: f"⟦{m[0]}⟧" if "|" in m[0] else m[0].replace(" ", "\u00a0"), t)
    t = t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    t = re.sub(r"\^\{([^{}]*)\}", r"<sup>\1</sup>", t)
    t = re.sub(r"_\{([^{}]*)\}", r"<sub>\1</sub>", t)
    t = re.sub(r"√\{(\[\[.*?\]\]|[^{}]*)\}", r'<span class="rad">√<span class="rd">\1</span></span>', t)
    t = re.sub(r"\[\[(.*?) // (.*?)\]\]", r'<span class="fr"><span>\1</span><span>\2</span></span>', t)
    t = re.sub("[⦅⦆]", lambda m: f'<span class="gp">{"()"[m[0] == "⦆"]}</span>', t)
    t = t.replace("⟦", '<span class="nq">').replace("⟧", "</span>")
    t = re.sub("[∩∪]", r'<span class="op">\g<0></span>', t)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)


def tabela(cab, linhas, modo=""):
    return (f'<table class="curtas{modo and " " + modo}"><thead><tr>' + "".join(f"<th>{f(c)}</th>" for c in cab) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{f(c)}</td>" for c in l) + "</tr>" for l in linhas) + "</tbody></table>")


def e_lancamento(x):
    return isinstance(x, list) and all(l[0] in ("D", "C") for l in x)


def valor(v):
    return int(v.replace(".", ""))


def lancamento(linhas):
    """Débitos em cima, créditos embaixo e recuados; com valores, os dois lados têm de fechar."""
    com_valor = [l for l in linhas if len(l) == 3]
    assert not com_valor or len(com_valor) == len(linhas), f"lançamento com valor em só parte das contas: {linhas}"
    if com_valor:
        d, c = (sum(valor(l[2]) for l in linhas if l[0] == lado) for lado in "DC")
        assert d == c, f"lançamento não fecha ({d} × {c}): {linhas}"
    assert [l[0] for l in linhas] == sorted((l[0] for l in linhas), reverse=True) and {l[0] for l in linhas} == {"D", "C"}, linhas
    return '<div class="lc">' + "".join(
        f'<div class="lc-{l[0].lower()}"><b>{l[0]}</b><span>{f(l[1])}</span>' + (f"<i>{l[2]}</i>" if len(l) == 3 else "") + "</div>" for l in linhas) + "</div>"


def passo(x):
    if isinstance(x, str):
        return f"<li>{f(x)}</li>"
    return f"<li><div>{f(x[0])}</div>{lancamento(x[1]) if e_lancamento(x[1]) else tabela(x[1][0], x[1][1:])}</li>"


def exemplo(exemplos, i, nome):
    e = exemplos[(i, nome)]
    passos = "".join(map(passo, e["passos"]))
    botao = f'<button type="button" class="rf-i" data-nt aria-haspopup="dialog" aria-label="Exemplo resolvido: {nome}" title="Ver um exemplo resolvido"></button>'
    return botao, (f'<div class="rf-ex"><div class="ex-t">Exemplo resolvido</div><p>{f(e["dados"])}</p><ol>{passos}</ol>'
                   f'<div class="ex-r">{f(e["resposta"])}</div>' + (f'<p class="ex-l">{f(e["leia"])}</p>' if e.get("leia") else "") + "</div><!--/ex-->")


def cartao(exemplos, i, n, x, d):
    botao, ex = exemplo(exemplos, i, n)
    return f'<div class="rf"><div class="rf-n">{f(n)}</div>{botao}<div class="fx">{lancamento(x) if e_lancamento(x) else f(x)}</div>' + (f"<p>{f(d)}</p>" if d else "") + ex + "</div>"


def cartoes(p):
    return p.get("formulas", []) + p.get("lancamentos", [])


def pagina(paginas, exemplos, titulo_geral, rodape, i, p):
    h = f'<section class="bloco"><div class="rev" data-marca="{i}">'
    if i == 1:
        linhas = "".join(f'<div class="sl"><span class="t">{n}. {f(q["titulo"])}</span><span class="pgn">{n}</span></div>' for n, q in enumerate(paginas, 1))
        h += f'<div class="rev-t">{titulo_geral}</div><div class="indice">{linhas}</div>'
    h += f'<div class="rev-t">{i}. {f(p["titulo"])}</div>'

    def grade(nome, lista):
        return f'<h3>{nome}</h3><div class="rfs">' + "".join(cartao(exemplos, i, *c) for c in lista) + "</div>" if lista else ""

    h += grade("Fórmulas", p.get("formulas"))
    for titulo, (cab, *linhas), *modo in p["tabelas"]:  # modo "pares": as duas colunas têm o mesmo peso
        h += f"<h3>{f(titulo)}</h3>" + tabela(cab, linhas, *modo)
    h += grade("Lançamentos", p.get("lancamentos"))
    if p.get("decore"):  # estes dois são opcionais: a Contabilidade não usa
        h += "<h3>Decore</h3><ul>" + "".join(f"<li>{f(x)}</li>" for x in p["decore"]) + "</ul>"
    if p.get("cuidado"):
        h += '<div class="box pega"><div class="bt">⚠ Cuidado</div><ul>' + "".join(f"<li>{f(x)}</li>" for x in p["cuidado"]) + "</ul></div>"
    if i == len(paginas):
        h += f'<p class="art">{rodape}</p>'
    return h + "</div></section>"


def gerar(paginas, exemplos, titulo_geral, rodape):
    for p in paginas:
        for titulo, linhas, *_ in p["tabelas"]:
            assert len({len(l) for l in linhas}) == 1, f"tabela torta: {titulo}"
    ordem = [(i, c[0]) for i, p in enumerate(paginas, 1) for c in cartoes(p)]
    assert len(ordem) == len(set(ordem)), "dois cartões com o mesmo nome na página"
    assert set(exemplos) == set(ordem), f"cartão sem exemplo (ou exemplo sem cartão): {set(exemplos) ^ set(ordem)}"

    tmp = Path(sys.argv[1])
    if (tmp / "revisao.json").exists() and "partes" in sys.argv:
        d = json.loads((tmp / "revisao.json").read_text(encoding="utf8"))
        # numeração própria (900000+): não se mistura com os grifos do caderno com questões
        # os exemplos têm outra faixa, fixa por cartão: incluir um exemplo novo não desloca os grifos do resto
        texto = iter(range(900000, 950000))
        trechos = re.split(r'(<div class="rf-ex">.*?<!--/ex-->)', d["html"], flags=re.S)
        assert len(trechos) // 2 == len(exemplos), "exemplo sem cartão"
        for k, t in enumerate(trechos):
            conta = iter(range(950000 + (k // 2) * 100, 950000 + (k // 2) * 100 + 100)) if k % 2 else texto
            trechos[k] = re.sub(r'data-b="\d+"', lambda _: f'data-b="{next(conta)}"', t)
        d["html"] = "".join(trechos)
        ids = re.findall(r'data-b="(\d+)"', d["html"])
        assert len(ids) == len(set(ids)), "data-b repetido"
        assert re.findall(r'class="pgm" data-pg="(\d+)"', d["html"]) == [str(i) for i in range(1, len(paginas) + 1)], "marcas de página"
        assert not re.search(r"\*\*|\[\[|\]\]|[\^_]\{|[⟦⟧⦅⦆]", d["html"]), "marcação sem converter"
        d["partes"] = [{"topico_id": p["topico"], "titulo": p["curto"], "nome": p["titulo"], "pg": i, "fim": i, "revisao": None} for i, p in enumerate(paginas, 1)]
        d["rel"] = {}
        (tmp / "revisao.json").write_text(json.dumps(d, ensure_ascii=False), encoding="utf8")
        print(f"{len(paginas)} páginas, {len(exemplos)} cartões com exemplo, {len(d['html'])} letras, {len(d['partes'])} atalhos")
    else:
        corpo = "".join(pagina(paginas, exemplos, titulo_geral, rodape, i, p) for i, p in enumerate(paginas, 1))
        (tmp / "revisao.html").write_text(f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>{corpo}</body></html>', encoding="utf8")
        (tmp / "vazio.json").write_text("[]", encoding="utf8")
        print("revisao.html montado")
