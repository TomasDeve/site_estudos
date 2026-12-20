# Primeiras linhas de cada página do PDF (sem o cabeçalho corrido e o número da página).
# Uso: py -I -X utf8 linhas.py <pdf> <saida.json>
import json, sys, unicodedata
import pymupdf

doc = pymupdf.open(sys.argv[1])
out = []
for i, pg in enumerate(doc):
    h = pg.rect.height
    linhas = []
    d = pg.get_text("dict", sort=True)
    for bl in d["blocks"]:
        for ln in bl.get("lines", []):
            y0, y1 = ln["bbox"][1], ln["bbox"][3]
            if y0 < 40 or y1 > h - 40:   # margem de cima (cabeçalho do capítulo) e de baixo (nº da página)
                continue
            t = "".join(s["text"] for s in ln["spans"]).strip()
            t = unicodedata.normalize("NFKC", t)
            if sum(c.isalnum() for c in t) >= 2:
                linhas.append({"y": round(y0, 1), "x": round(ln["bbox"][0], 1), "t": t})
    linhas.sort(key=lambda l: (l["y"], l["x"]))
    # agrupa em fileiras visuais (mesma altura, ±6pt) e lê cada fileira da esquerda para a direita
    filas = []
    for l in linhas:
        if filas and abs(l["y"] - filas[-1][0]["y"]) <= 6:
            filas[-1].append(l)
        else:
            filas.append([l])
    ordem = [l for f in filas for l in sorted(f, key=lambda l: l["x"])]
    out.append({"pg": i + 1, "linhas": [l["t"] for l in ordem[:6]]})
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "páginas")
for o in out[:8] + out[60:64]:
    print(o["pg"], "|", " || ".join(o["linhas"][:2])[:150])
