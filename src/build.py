"""Gera as páginas a partir de src/app.js + src/layout.css e dos arquivos do Campana em campana/.
Uso: python3 src/build.py                 -> index.html (site)
     python3 src/build.py PASTA_EXTRA     -> também gera, em PASTA_EXTRA, a versão de artifact e a de arquivo único
"""
import base64
import re
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
CAMPANA = ROOT / "campana"
TITLE = "Central de Recompensas so+ma"
SCRIPTS = ["react.production.min.js", "react-dom.production.min.js", "bundle.js"]
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' "
        "fill='%23FFA125'/%3E%3Cpath d='M16 8v16M8 16h16' stroke='%2321344E' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E")

app = (SRC / "app.js").read_text()
layout = (SRC / "layout.css").read_text()
links = '<link rel="stylesheet" href="campana/tokens.css">\n<link rel="stylesheet" href="campana/bundle.css">\n'
tags = "".join(f'<script src="campana/{s}"></script>\n' for s in SCRIPTS)
body = f'<div id="raiz"></div>\n{tags}<script>\n{app}</script>\n'
HEAD = '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'

(ROOT / "index.html").write_text(
    HEAD + '<meta name="robots" content="noindex,nofollow">\n'
    '<meta name="description" content="Proposta da Central de Recompensas: PRD, fluxos e conceito navegável.">\n'
    f'<title>{TITLE}</title>\n<link rel="icon" href="{ICON}">\n{links}<style>\n{layout}</style>\n</head>\n<body>\n{body}</body>\n</html>\n')
print("ok index.html")

if len(sys.argv) > 1:
    out = Path(sys.argv[1])
    # artifact: os arquivos do Campana são publicados ao lado da página
    (out / "central-recompensas.html").write_text(f'<title>{TITLE}</title>\n{links}<style>\n{layout}</style>\n{body}')
    # arquivo único: CSS, fontes e scripts embutidos, abre sem internet
    tokens = (CAMPANA / "tokens.css").read_text()
    tokens = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((CAMPANA / m.group(1)).read_bytes()).decode() + ")", tokens)
    css = tokens + (CAMPANA / "bundle.css").read_text() + layout
    js = "".join("<script>\n" + (CAMPANA / s).read_text().replace("</script", "<\\/script") + "\n</script>\n" for s in SCRIPTS)
    (out / "central-recompensas-offline.html").write_text(
        HEAD + f'<title>{TITLE}</title>\n<style>\n{css}</style>\n</head>\n<body>\n<div id="raiz"></div>\n{js}<script>\n{app}</script>\n</body>\n</html>\n')
    print("ok", out)
