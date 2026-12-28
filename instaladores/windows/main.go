// Comando freegamespotter abre o app em uma janela própria do Windows, com
// todos os arquivos da página dentro do executável.
package main

import (
	"context"
	"embed"
	"io/fs"
	"log"
	"os"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

//go:embed all:www
var arquivos embed.FS

// App reúne as funções que a página pode chamar.
type App struct {
	ctx context.Context
}

// Buscar lê uma das listas de ofertas permitidas.
func (a *App) Buscar(endereco string) (string, error) {
	return buscar(endereco)
}

// Abrir mostra um endereço https no navegador padrão.
func (a *App) Abrir(endereco string) {
	if podeAbrir(endereco) {
		runtime.BrowserOpenURL(a.ctx, endereco)
	}
}

func podeAbrir(endereco string) bool {
	return strings.HasPrefix(endereco, "https://") &&
		!strings.ContainsAny(endereco, " \"'<>\\^`{|}\r\n\t")
}

func (a *App) iniciar(ctx context.Context) {
	a.ctx = ctx
}

func (a *App) mostrarJanela(options.SecondInstanceData) {
	runtime.WindowUnminimise(a.ctx)
	runtime.Show(a.ctx)
}

func mensagensDoWebView() *windows.Messages {
	m := windows.DefaultMessages()
	m.InstallationRequired = "O FreeGameSpotter precisa do WebView2, um componente gratuito da Microsoft. Quer baixar e instalar agora? "
	m.UpdateRequired = "O WebView2 da Microsoft precisa ser atualizado para o FreeGameSpotter abrir. Quer atualizar agora? "
	m.MissingRequirements = "Falta um componente"
	m.Webview2NotInstalled = "O WebView2 não está instalado"
	m.Error = "Erro"
	m.FailedToInstall = "O WebView2 não foi instalado. Tente de novo."
	m.DownloadPage = "O FreeGameSpotter precisa do WebView2. Clique em OK para abrir a página de download."
	m.PressOKToInstall = "Clique em OK para instalar."
	m.ContactAdmin = "Peça ao administrador deste computador para instalar o WebView2."
	m.InvalidFixedWebview2 = "A versão do WebView2 não serve."
	m.WebView2ProcessCrash = "A janela parou de responder. Feche e abra o FreeGameSpotter de novo."
	return m
}

func main() {
	www, err := fs.Sub(arquivos, "www")
	if err != nil {
		log.Fatal(err)
	}

	app := &App{}
	err = wails.Run(&options.App{
		Title:            "FreeGameSpotter",
		Width:            1280,
		Height:           860,
		MinWidth:         380,
		MinHeight:        520,
		BackgroundColour: options.NewRGB(15, 16, 19),
		AssetServer:      &assetserver.Options{Assets: www},
		OnStartup:        app.iniciar,
		Bind:             []any{app},
		SingleInstanceLock: &options.SingleInstanceLock{
			UniqueId:               "br.resgate.jogos",
			OnSecondInstanceLaunch: app.mostrarJanela,
		},
		Windows: &windows.Options{
			// A pasta tem o primeiro nome do app. Mudar o caminho apagaria as marcas de quem já usa.
			WebviewUserDataPath: filepath.Join(os.Getenv("LOCALAPPDATA"), "Resgate", "dados"),
			Theme:               windows.Dark,
			Messages:            mensagensDoWebView(),
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}
