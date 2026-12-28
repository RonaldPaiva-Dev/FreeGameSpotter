#!/usr/bin/env bash
#
# Gera o APK assinado. O README diz o que instalar e como criar a chave.

set -euo pipefail

if (($# != 4)) || [[ -z "${FERRAMENTAS:-}" ]]; then
  echo "Uso: FERRAMENTAS=PASTA_DOS_JAR $0 VERSAO CODIGO DATA_DA_LISTA SAIDA.apk" >&2
  echo "Exemplo: FERRAMENTAS=~/jars $0 1.1 2 27/12/2026 FreeGameSpotter.apk" >&2
  exit 1
fi

readonly VERSAO=$1
readonly CODIGO=$2
readonly DATA_DA_LISTA=$3
readonly SAIDA=$4
readonly ANDROID_MINIMO=24
readonly ANDROID_ALVO=35
RAIZ=$(cd "$(dirname "$0")" && pwd)
TRABALHO=$(mktemp -d)
readonly CHAVE=${CHAVE:-${RAIZ}/chave}
readonly RAIZ TRABALHO
trap 'rm -rf "${TRABALHO}"' EXIT

python3 "${RAIZ}/monta.py" android "${TRABALHO}/assets/www" "${VERSAO}" "${DATA_DA_LISTA}"

unzip -q -j "${FERRAMENTAS}"/apktool-lib-*.jar \
  prebuilt/android-framework.jar prebuilt/linux/aapt2 -d "${TRABALHO}"
chmod +x "${TRABALHO}/aapt2"

"${TRABALHO}/aapt2" compile --dir "${RAIZ}/android/res" -o "${TRABALHO}/res.zip"
"${TRABALHO}/aapt2" link \
  -I "${TRABALHO}/android-framework.jar" \
  --manifest "${RAIZ}/android/AndroidManifest.xml" \
  --min-sdk-version "${ANDROID_MINIMO}" \
  --target-sdk-version "${ANDROID_ALVO}" \
  --version-code "${CODIGO}" \
  --version-name "${VERSAO}" \
  -A "${TRABALHO}/assets" \
  -0 webp -0 woff2 \
  -o "${TRABALHO}/app.apk" "${TRABALHO}/res.zip"

mkdir "${TRABALHO}/classes"
javac --release 8 -Xlint:-options -encoding UTF-8 -nowarn \
  -cp "$(echo "${FERRAMENTAS}"/android-all-*.jar)" \
  -d "${TRABALHO}/classes" \
  "${RAIZ}"/android/src/br/resgate/jogos/*.java
dalvik-exchange --dex --min-sdk-version="${ANDROID_MINIMO}" \
  --output="${TRABALHO}/classes.dex" "${TRABALHO}/classes"
zip -q -X -j "${TRABALHO}/app.apk" "${TRABALHO}/classes.dex"

zipalign -p 4 "${TRABALHO}/app.apk" "${TRABALHO}/alinhado.apk"
apksigner sign \
  --ks "${CHAVE}/resgate.p12" \
  --ks-type PKCS12 \
  --ks-key-alias resgate \
  --ks-pass "file:${CHAVE}/senha.txt" \
  --min-sdk-version "${ANDROID_MINIMO}" \
  --v4-signing-enabled false \
  --out "${SAIDA}" "${TRABALHO}/alinhado.apk"
apksigner verify "${SAIDA}"

echo "APK pronto: ${SAIDA}"
