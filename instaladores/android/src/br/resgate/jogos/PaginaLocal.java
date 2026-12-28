package br.resgate.jogos;

import android.net.Uri;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Entrega ao WebView os arquivos do APK, como se viessem de um site https. */
class PaginaLocal extends WebViewClient {
  private static final String SERVIDOR = "appassets.androidplatform.net";
  static final String INICIO = "https://" + SERVIDOR + "/index.html";

  private static final Map<String, String> TIPOS = new HashMap<>();
  private static final Map<String, String> CABECALHOS = new HashMap<>();

  static {
    TIPOS.put("html", "text/html");
    TIPOS.put("js", "text/javascript");
    TIPOS.put("css", "text/css");
    TIPOS.put("json", "application/json");
    TIPOS.put("webp", "image/webp");
    TIPOS.put("woff2", "font/woff2");

    CABECALHOS.put("Cache-Control", "no-cache");
    CABECALHOS.put("X-Content-Type-Options", "nosniff");
  }

  private final MainActivity tela;

  PaginaLocal(MainActivity tela) {
    this.tela = tela;
  }

  @Override
  public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest pedido) {
    Uri endereco = pedido.getUrl();
    if (!SERVIDOR.equals(endereco.getHost())) {
      return null;
    }
    String caminho = endereco.getPath();
    if (caminho == null || caminho.equals("/")) {
      caminho = "/index.html";
    }
    try {
      return entregar(caminho);
    } catch (IOException e) {
      InputStream vazio = new ByteArrayInputStream(new byte[0]);
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", CABECALHOS, vazio);
    }
  }

  private WebResourceResponse entregar(String caminho) throws IOException {
    if (caminho.contains("..")) {
      throw new IOException("caminho não permitido: " + caminho);
    }
    InputStream arquivo = tela.getAssets().open("www" + caminho);
    String tipo = descobrirTipo(caminho);
    boolean ehTexto = tipo.startsWith("text/") || tipo.equals("application/json");
    return new WebResourceResponse(tipo, ehTexto ? "utf-8" : null, 200, "OK", CABECALHOS, arquivo);
  }

  private static String descobrirTipo(String caminho) {
    String extensao = caminho.substring(caminho.lastIndexOf('.') + 1);
    String tipo = TIPOS.get(extensao);
    return tipo == null ? "application/octet-stream" : tipo;
  }

  @Override
  public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest pedido) {
    Uri endereco = pedido.getUrl();
    if (SERVIDOR.equals(endereco.getHost())) {
      return false;
    }
    tela.abrirNoNavegador(endereco.toString());
    return true;
  }

  @Override
  public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detalhe) {
    tela.reabrirPagina(view);
    return true;
  }
}
