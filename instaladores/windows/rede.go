package main

import (
	"errors"
	"io"
	"net/http"
	"strings"
	"time"
)

const (
	enderecoEpic       = "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?"
	enderecoGamerPower = "https://www.gamerpower.com/api/giveaways"

	tamanhoMaximo = 4 << 20
)

var cliente = &http.Client{Timeout: 25 * time.Second}

func ehPermitido(endereco string) bool {
	return strings.HasPrefix(endereco, enderecoEpic) || endereco == enderecoGamerPower
}

func buscar(endereco string) (string, error) {
	if !ehPermitido(endereco) {
		return "", errors.New("endereço não permitido")
	}
	return ler(endereco)
}

func ler(endereco string) (string, error) {
	pedido, err := http.NewRequest(http.MethodGet, endereco, nil)
	if err != nil {
		return "", err
	}
	pedido.Header.Set("Accept", "application/json")
	pedido.Header.Set("User-Agent", "FreeGameSpotter (Windows)")

	resposta, err := cliente.Do(pedido)
	if err != nil {
		return "", err
	}
	defer resposta.Body.Close()

	if resposta.StatusCode != http.StatusOK && resposta.StatusCode != http.StatusCreated {
		return "", errors.New(resposta.Status)
	}

	corpo, err := io.ReadAll(io.LimitReader(resposta.Body, tamanhoMaximo+1))
	if err != nil {
		return "", err
	}
	if len(corpo) > tamanhoMaximo {
		return "", errors.New("resposta grande demais")
	}
	return string(corpo), nil
}
