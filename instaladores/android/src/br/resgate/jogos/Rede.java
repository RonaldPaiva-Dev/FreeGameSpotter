package br.resgate.jogos;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Lê as listas de ofertas. Nenhum outro endereço é permitido. */
final class Rede {
  private static final String EPIC =
      "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?";
  private static final String GAMERPOWER = "https://www.gamerpower.com/api/giveaways";

  private static final int TAMANHO_MAXIMO = 4 * 1024 * 1024;

  private Rede() {}

  static String buscar(String url) throws IOException {
    if (!ehPermitido(url)) {
      throw new IOException("endereço não permitido");
    }
    HttpURLConnection conexao = (HttpURLConnection) new URL(url).openConnection();
    try {
      conexao.setConnectTimeout(15_000);
      conexao.setReadTimeout(20_000);
      conexao.setRequestProperty("Accept", "application/json");
      conexao.setRequestProperty("User-Agent", "FreeGameSpotter (Android)");

      int codigo = conexao.getResponseCode();
      if (codigo != HttpURLConnection.HTTP_OK && codigo != HttpURLConnection.HTTP_CREATED) {
        throw new IOException("HTTP " + codigo);
      }
      try (InputStream resposta = conexao.getInputStream()) {
        return ler(resposta);
      }
    } finally {
      conexao.disconnect();
    }
  }

  static boolean ehPermitido(String url) {
    return url != null && (url.startsWith(EPIC) || url.equals(GAMERPOWER));
  }

  private static String ler(InputStream entrada) throws IOException {
    ByteArrayOutputStream saida = new ByteArrayOutputStream();
    byte[] bloco = new byte[16 * 1024];
    int lidos;
    while ((lidos = entrada.read(bloco)) > 0) {
      saida.write(bloco, 0, lidos);
      if (saida.size() > TAMANHO_MAXIMO) {
        throw new IOException("resposta grande demais");
      }
    }
    return saida.toString("UTF-8");
  }
}
