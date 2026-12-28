package br.resgate.jogos;

import android.webkit.JavascriptInterface;
import java.io.IOException;
import org.json.JSONObject;

/** Funções que a página chama por {@code window.Android}. */
class Ponte {
  private final MainActivity tela;

  Ponte(MainActivity tela) {
    this.tela = tela;
  }

  @JavascriptInterface
  public void abrir(final String url) {
    tela.runOnUiThread(
        new Runnable() {
          @Override
          public void run() {
            tela.abrirNoNavegador(url);
          }
        });
  }

  @JavascriptInterface
  public void buscar(final int id, final String url) {
    Runnable busca =
        new Runnable() {
          @Override
          public void run() {
            try {
              responder(id, true, Rede.buscar(url));
            } catch (IOException | RuntimeException e) {
              responder(id, false, String.valueOf(e.getMessage()));
            }
          }
        };
    new Thread(busca).start();
  }

  private void responder(int id, boolean deuCerto, String texto) {
    String argumentos = id + ", " + deuCerto + ", " + JSONObject.quote(texto);
    tela.executarNaPagina("window.casca?.receberTexto(" + argumentos + ")");
  }
}
