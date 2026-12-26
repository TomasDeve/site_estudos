# Tira as questões de um caderno impresso (livro.html) para virarem bloco de questões no fim da leitura da lei.
# Uso: py -X utf8 tools/lei-seca/questoes-caderno.py <livro.html> <de> <até> <saida.json>
import json
import re
import sys
from html.parser import HTMLParser

ETIQUETA = "art"  # artigo em caixinha no caderno: no site vai entre parênteses
VAZIAS = {"br", "img", "hr", "meta", "link", "input", "col", "source", "wbr"}


class No:
    def __init__(self, tag, attrs=(), pai=None):
        self.tag, self.pai, self.filhos = tag, pai, []
        self.classes = (dict(attrs).get("class") or "").split()

    def todos(self):
        for f in self.filhos:
            if isinstance(f, No):
                yield f
                yield from f.todos()

    def com(self, classe):
        return [n for n in self.todos() if classe in n.classes]

    def cru(self):
        if self.tag == "br":
            return "\n"
        if "marca" in self.classes:
            return ""
        t = "".join(f if isinstance(f, str) else f.cru() for f in self.filhos)
        return f"({t.strip()})" if ETIQUETA in self.classes else t

    def texto(self):
        return re.sub(r" *\n *", "\n", re.sub(r"[ \t\r\xa0]+", " ", self.cru())).strip()


class Arvore(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.raiz = self.atual = No("raiz")

    def handle_starttag(self, tag, attrs):
        n = No(tag, attrs, self.atual)
        self.atual.filhos.append(n)
        if tag not in VAZIAS:
            self.atual = n

    def handle_startendtag(self, tag, attrs):
        self.atual.filhos.append(No(tag, attrs, self.atual))

    def handle_endtag(self, tag):
        n = self.atual
        while n and n.tag != tag:
            n = n.pai
        if n and n.pai:
            self.atual = n.pai

    def handle_data(self, d):
        self.atual.filhos.append(d)


def paragrafos(no):
    """Cada <p>/<li> numa linha; se não houver, o texto inteiro."""
    ps = [n.texto() for n in no.todos() if n.tag in ("p", "li") and not any(x.tag in ("p", "li") for x in n.todos())]
    return [p for p in ps if p] or [no.texto()]


def partes(q, classes):
    """Texto dos pedaços da questão, na ordem em que aparecem."""
    return [p for x in q.filhos if isinstance(x, No) and set(classes) & set(x.classes) for p in paragrafos(x)]


arq, de, ate, saida = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
a = Arvore()
a.feed(open(arq, encoding="utf8").read())
ordem = list(a.raiz.todos())
out, extras = [], set()
for i, q in enumerate(ordem):
    if q.tag != "div" or "q" not in q.classes or not q.com("qn"):
        continue
    n = int(re.sub(r"\D", "", q.com("qn")[0].texto()) or 0)
    if not de <= n <= ate:
        continue
    res = next(x for x in ordem[i + 1:] if "res" in x.classes)
    src = q.com("src")
    alts = []
    for ul in q.com("alts"):
        for li in ul.filhos:
            if isinstance(li, No) and li.tag == "li":
                m = re.match(r"([A-E])\)\s*(.*)", li.texto(), re.S)
                alts.append({"letra": m[1], "texto": m[2].strip()})
    extras |= {c for x in q.filhos if isinstance(x, No) for c in x.classes}
    out.append({
        "n": n, "fonte": src[0].texto() if src else "", "gab": res.com("g")[0].texto(), "alts": alts,
        "contexto": "\n\n".join(partes(q, ("ctx", "cmd"))) or None, "nota": " ".join(partes(q, ("nota",))),
        "en": "\n\n".join(partes(q, ("txt", "en", "itens"))),
        "por": "\n".join(paragrafos(res)), "img": sum(x.tag in ("img", "svg", "table") for x in q.todos()),
        "nivel": next((c for c in q.classes if c in ("facil", "medio", "dificil")), ""),
        "inedita": "INÉDITA" in q.com("qhead")[0].texto().upper(),
    })
json.dump(out, open(saida, "w", encoding="utf8"), ensure_ascii=False, indent=1)
faltam = sorted(set(range(de, ate + 1)) - {q["n"] for q in out})
print(arq.split("/")[-2], len(out), "questões · faltam", faltam, "· sem alternativas", [q["n"] for q in out if not q["alts"]],
      "· com figura", [q["n"] for q in out if q["img"]], "· partes", sorted(extras))
