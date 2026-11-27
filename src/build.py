"""Gera a página única a partir de src/central.html + tokens do Campana + base.css.
Uso: python3 src/build.py
Saída: index.html na raiz do repositório (o que a Vercel publica).
"""
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT = SRC.parent
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' "
        "fill='%23F2A545'/%3E%3Cpath d='M16 8v16M8 16h16' stroke='%231E2A3B' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E")

def head(extra=""):
    return ('<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + extra + '</head>\n<body>\n')

page = (SRC / "central.html").read_text()
page = page.replace("/*TOKENS*/", (SRC / "campana-tokens.css").read_text()).replace("/*BASE*/", (SRC / "base.css").read_text())

# título, meta, fontes e estilo vão para o <head>; o restante é o corpo
end = page.index("</style>") + len("</style>")
extra = ('<meta name="robots" content="noindex,nofollow">\n'
         '<meta name="description" content="Proposta da Central de Recompensas: PRD, fluxos e conceito navegável.">\n'
         f'<link rel="icon" href="{ICON}">\n' + page[:end] + "\n")
(OUT / "index.html").write_text(head(extra) + page[end:].lstrip() + "\n</body>\n</html>\n")
print("ok", len(page))
