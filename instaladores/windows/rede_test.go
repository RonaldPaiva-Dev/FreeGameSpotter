package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestEhPermitido(t *testing.T) {
	casos := []struct {
		endereco string
		want     bool
	}{
		{"https://www.gamerpower.com/api/giveaways", true},
		{"https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=pt-BR&country=BR", true},
		{"https://www.gamerpower.com/api/giveaways/x", false},
		{"http://www.gamerpower.com/api/giveaways", false},
		{"https://store-site-backend-static.ak.epicgames.com.mau.com/freeGamesPromotions?", false},
		{"file:///c:/x", false},
		{"", false},
	}
	for _, caso := range casos {
		if got := ehPermitido(caso.endereco); got != caso.want {
			t.Errorf("ehPermitido(%q) = %v, want %v", caso.endereco, got, caso.want)
		}
	}
}

func TestPodeAbrir(t *testing.T) {
	casos := []struct {
		endereco string
		want     bool
	}{
		{"https://store.steampowered.com/app/10?l=pt", true},
		{"http://store.steampowered.com/", false},
		{"javascript:alert(1)", false},
		{`https://a.b/" --opcao`, false},
		{"https://a.b/\n", false},
	}
	for _, caso := range casos {
		if got := podeAbrir(caso.endereco); got != caso.want {
			t.Errorf("podeAbrir(%q) = %v, want %v", caso.endereco, got, caso.want)
		}
	}
}

func TestLer(t *testing.T) {
	servidor := httptest.NewServer(http.HandlerFunc(responder))
	defer servidor.Close()

	const want = `["ção"]`
	got, err := ler(servidor.URL + "/certo")
	if err != nil || got != want {
		t.Errorf("ler(/certo) = %q, %v, want %q, nil", got, err, want)
	}

	for _, caminho := range []string{"/grande", "/erro"} {
		if _, err := ler(servidor.URL + caminho); err == nil {
			t.Errorf("ler(%s) não devolveu erro", caminho)
		}
	}
}

func responder(w http.ResponseWriter, r *http.Request) {
	switch r.URL.Path {
	case "/certo":
		io.WriteString(w, `["ção"]`)
	case "/grande":
		io.WriteString(w, strings.Repeat("a", tamanhoMaximo+1))
	default:
		w.WriteHeader(http.StatusInternalServerError)
	}
}
