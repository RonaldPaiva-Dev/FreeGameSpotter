# FreeGameSpotter

Jogos grátis para resgatar, em um lugar só: Steam, Epic, GOG, itch.io, consoles e Android. Também reúne chaves com tarefas, sorteios e o que vem nas assinaturas.

Feito por [RonaldPaiva-Dev](https://github.com/RonaldPaiva-Dev).

## O que ele faz

- Mostra a loja, o prazo e o passo a passo de cada oferta.
- Guarda o que você já resgatou, salvou ou escondeu. Tudo fica no seu aparelho, e um código em Ajustes leva para outro.
- Mostra uma contagem regressiva para a próxima entrega.
- Tem um catálogo de sites que dão ou anunciam jogos grátis.

O resgate é sempre seu. O app não entra em contas nem pega jogos sozinho.

## Baixar

Os arquivos ficam na página da [versão mais recente](https://github.com/RonaldPaiva-Dev/FreeGameSpotter/releases/latest).

| Sistema                     | Arquivo                                   |
| --------------------------- | ----------------------------------------- |
| Android 7.0 ou mais novo    | `FreeGameSpotter-<versão>.apk`            |
| Windows 10 ou 11 de 64 bits | `FreeGameSpotter-Instalador-<versão>.exe` |

O instalador do Windows não tem assinatura digital, então o sistema pode mostrar um alerta. Para conferir o arquivo, compare o SHA-256 dele com o que está na página da versão:

```powershell
Get-FileHash "FreeGameSpotter-Instalador-<versão>.exe"
```

No Android, instale por cima da versão anterior para atualizar sem perder o que você salvou.

## Abrir no navegador

```sh
python3 -m http.server 8000 --directory app
```

Depois, abra <http://localhost:8000>. As ofertas vêm de `app/dados/ofertas.json`, que é de 27/12/2026. As versões instaladas também buscam ofertas novas pela internet.

## Gerar o instalador do Windows

Você precisa do Go, do Python 3 e do NSIS (`apt install nsis`).

```sh
instaladores/faz_exe.sh 1.1 27/12/2026 FreeGameSpotter-Instalador.exe
```

Os números são a versão do app e a data da lista de ofertas.

## Gerar o APK

No Ubuntu, instale o Python 3, um JDK e estes pacotes:

```sh
sudo apt install apksigner zipalign dalvik-exchange zip unzip
```

Baixe estes dois arquivos `.jar` do Maven Central e guarde na mesma pasta:

- `org.apktool:apktool-lib:3.0.3`
- `org.robolectric:android-all:16-robolectric-13921718-2`

Crie a chave que assina o APK. O Git ignora essa pasta. Guarde uma cópia, porque o Android só aceita atualizar o app com a mesma chave.

```sh
mkdir -p instaladores/chave
openssl rand -hex 16 | tr -d '\n' > instaladores/chave/senha.txt
keytool -genkeypair -alias resgate -dname "CN=FreeGameSpotter" \
  -keyalg RSA -keysize 3072 -validity 10000 \
  -keystore instaladores/chave/resgate.p12 -storetype PKCS12 \
  -storepass:file instaladores/chave/senha.txt
```

Por fim, gere o APK. O segundo número precisa aumentar a cada versão.

```sh
FERRAMENTAS=/pasta/dos/jar instaladores/faz_apk.sh 1.1 2 27/12/2026 FreeGameSpotter.apk
```

## Onde fica cada coisa

| Pasta                   | O que tem                                                              |
| ----------------------- | ---------------------------------------------------------------------- |
| `app/js/`               | O app, em módulos de JavaScript sem dependências. Comece por `app.js`. |
| `app/js/telas/`         | O HTML de cada aba e dos diálogos.                                     |
| `app/estilos/`          | O CSS, separado por parte da tela.                                     |
| `app/dados/`            | As ofertas e o catálogo de sites.                                      |
| `instaladores/casca/`   | O que só existe nas versões instaladas, como a busca de ofertas novas. |
| `instaladores/android/` | O app de Android, em Java com WebView.                                 |
| `instaladores/windows/` | O programa de Windows, em Go com Wails, e o instalador.                |

## Licença

O código está sob a [licença MIT](LICENSE).

As artes em `app/fotos/` não entram nela, porque pertencem aos donos de cada jogo. Se uma delas é sua e você quer que ela saia, abra uma issue. A fonte das letras tem a própria licença, em `instaladores/casca/figtree-LICENCA.txt`.

O FreeGameSpotter não tem ligação com as lojas e marcas citadas.
