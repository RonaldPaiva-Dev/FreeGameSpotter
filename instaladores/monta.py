#!/usr/bin/env python3
"""Junta o app e a casca em uma pasta pronta para o APK ou o instalador."""

import argparse
import json
import re
import shutil
from pathlib import Path

INSTALADORES = Path(__file__).resolve().parent
APP = INSTALADORES.parent / "app"
CASCA = INSTALADORES / "casca"

SO_NA_WEB = [
    r'<meta\s+name="claude:search".*?>',
    r'<link rel="preconnect".*?>',
    r'<link\s+rel="stylesheet"\s+href="https://fonts\..*?>',
    r"<claude-share.*?</claude-share>",
]

POLITICA_DE_SEGURANCA = "; ".join(
    [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' https: data:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
    ]
)

ESTILO_BASE = '<link rel="stylesheet" href="estilos/base.css" />'
SCRIPT_DO_APP = '<script type="module" src="js/app.js"></script>'

ESTILOS_DA_CASCA = f"""\
<meta http-equiv="Content-Security-Policy" content="{POLITICA_DE_SEGURANCA}" />
    <link rel="stylesheet" href="casca/fonte.css" />
    {ESTILO_BASE}"""

SCRIPTS_DA_CASCA = f"""\
<script type="module" src="casca/pacote.js"></script>
    <script type="module" src="casca/ponte.js"></script>
    <script type="module" src="casca/nativo.js"></script>
    {SCRIPT_DO_APP}"""


def adaptar_pagina(html):
    for trecho in SO_NA_WEB:
        html, trocas = re.subn(rf"\s*{trecho}", "", html, flags=re.DOTALL)
        if trocas != 1:
            raise ValueError(f"esperava um trecho como {trecho} no index.html")

    for original, novo in (
        (ESTILO_BASE, ESTILOS_DA_CASCA),
        (SCRIPT_DO_APP, SCRIPTS_DA_CASCA),
    ):
        if original not in html:
            raise ValueError(f"não achei {original} no index.html")
        html = html.replace(original, novo)
    return html


def montar(sistema, destino, versao, data_da_lista):
    shutil.rmtree(destino, ignore_errors=True)
    shutil.copytree(APP, destino)

    pagina = destino / "index.html"
    html = adaptar_pagina(pagina.read_text(encoding="utf-8"))
    pagina.write_text(html, encoding="utf-8")

    casca = destino / "casca"
    shutil.copytree(CASCA, casca, ignore=shutil.ignore_patterns("ponte-*.js"))
    shutil.copy(CASCA / f"ponte-{sistema}.js", casca / "ponte.js")

    pacote = json.dumps({"versao": versao, "dataDaLista": data_da_lista})
    (casca / "pacote.js").write_text(
        f"window.pacote = {pacote};\n", encoding="utf-8"
    )


def main():
    argumentos = argparse.ArgumentParser(description=__doc__)
    argumentos.add_argument("sistema", choices=["android", "windows"])
    argumentos.add_argument("destino", type=Path)
    argumentos.add_argument("versao", help="por exemplo, 1.1")
    argumentos.add_argument("data_da_lista", help="por exemplo, 27/12/2026")
    opcoes = argumentos.parse_args()
    montar(opcoes.sistema, opcoes.destino, opcoes.versao, opcoes.data_da_lista)


if __name__ == "__main__":
    main()
