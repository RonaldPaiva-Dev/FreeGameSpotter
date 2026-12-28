#!/usr/bin/env bash
#
# Gera o instalador do Windows. Precisa do Go e do NSIS.

set -euo pipefail

if (($# != 3)); then
  echo "Uso: $0 VERSAO DATA_DA_LISTA SAIDA.exe" >&2
  echo "Exemplo: $0 1.1 27/12/2026 FreeGameSpotter-Instalador.exe" >&2
  exit 1
fi

readonly VERSAO=$1
readonly DATA_DA_LISTA=$2
SAIDA=$(realpath -m "$3")
RAIZ=$(cd "$(dirname "$0")" && pwd)
TRABALHO=$(mktemp -d)
readonly SAIDA RAIZ TRABALHO
trap 'rm -rf "${TRABALHO}"' EXIT

cp "${RAIZ}"/windows/{*.go,go.mod,go.sum,winres.json,icone.ico} "${TRABALHO}"
python3 "${RAIZ}/monta.py" windows "${TRABALHO}/www" "${VERSAO}" "${DATA_DA_LISTA}"

cd "${TRABALHO}"
go run github.com/tc-hib/go-winres@v0.3.3 make \
  --in winres.json --arch amd64 --out rsrc \
  --file-version "${VERSAO}" --product-version "${VERSAO}"

GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build \
  -trimpath \
  -tags desktop,production,wv2runtime.download \
  -ldflags '-s -w -H windowsgui' \
  -o app.exe .

makensis -V2 \
  -DVERSAO="${VERSAO}" \
  -DEXE="${TRABALHO}/app.exe" \
  -DPASTA="${RAIZ}/windows" \
  -DSAIDA="${SAIDA}" \
  "${RAIZ}/windows/instalador.nsi"

echo "Instalador pronto: ${SAIDA}"
