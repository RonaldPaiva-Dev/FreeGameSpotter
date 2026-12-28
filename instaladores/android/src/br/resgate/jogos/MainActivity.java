package br.resgate.jogos;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup.LayoutParams;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;

/**
 * Mostra o app, que vem inteiro dentro do APK.
 *
 * <p>O código não usa lambdas porque o dalvik-exchange, que gera o APK, não aceita.
 */
public class MainActivity extends Activity {
  private static final int COR_DE_FUNDO = Color.rgb(15, 16, 19);

  private FrameLayout base;
  private WebView web;

  @Override
  protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    base = new FrameLayout(this);
    base.setBackgroundColor(COR_DE_FUNDO);
    base.setOnApplyWindowInsetsListener(new MargemDoSistema());
    setContentView(base);
    abrirPagina(estado);
  }

  private void abrirPagina(Bundle estado) {
    web = new WebView(this);
    web.setBackgroundColor(COR_DE_FUNDO);

    WebSettings ajustes = web.getSettings();
    ajustes.setJavaScriptEnabled(true);
    ajustes.setDomStorageEnabled(true);
    ajustes.setAllowFileAccess(false);
    ajustes.setAllowContentAccess(false);
    ajustes.setSupportMultipleWindows(false);
    ajustes.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

    web.setWebViewClient(new PaginaLocal(this));
    web.addJavascriptInterface(new Ponte(this), "Android");
    base.addView(web, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));

    if (estado == null || web.restoreState(estado) == null) {
      web.loadUrl(PaginaLocal.INICIO);
    }
  }

  /** Abre a página de novo quando o Android encerra o processo do WebView. */
  void reabrirPagina(WebView encerrada) {
    base.removeView(encerrada);
    encerrada.destroy();
    if (encerrada == web) {
      abrirPagina(null);
    }
  }

  void abrirNoNavegador(String url) {
    if (url == null || !url.startsWith("https://")) {
      return;
    }
    Intent intencao = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
    intencao.addCategory(Intent.CATEGORY_BROWSABLE);
    try {
      startActivity(intencao);
    } catch (RuntimeException e) {
      Toast.makeText(this, "Nenhum navegador encontrado neste aparelho", Toast.LENGTH_LONG).show();
    }
  }

  void executarNaPagina(final String javascript) {
    runOnUiThread(
        new Runnable() {
          @Override
          public void run() {
            if (web != null) {
              web.evaluateJavascript(javascript, null);
            }
          }
        });
  }

  @Override
  public void onBackPressed() {
    if (web == null) {
      finish();
      return;
    }
    web.evaluateJavascript(
        "window.casca?.voltar?.() ?? false",
        new ValueCallback<String>() {
          @Override
          public void onReceiveValue(String voltou) {
            if (!"true".equals(voltou)) {
              finish();
            }
          }
        });
  }

  @Override
  protected void onSaveInstanceState(Bundle estado) {
    super.onSaveInstanceState(estado);
    if (web != null) {
      web.saveState(estado);
    }
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (web != null) {
      web.onResume();
    }
  }

  @Override
  protected void onPause() {
    if (web != null) {
      web.onPause();
    }
    super.onPause();
  }

  @Override
  protected void onDestroy() {
    if (web != null) {
      base.removeView(web);
      web.destroy();
      web = null;
    }
    super.onDestroy();
  }

  /** Afasta a página da barra de status, do recorte da câmera e do teclado. */
  private static class MargemDoSistema implements View.OnApplyWindowInsetsListener {
    @Override
    public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
        return aplicarAntesDoAndroid11(view, insets);
      }
      int areas =
          WindowInsets.Type.systemBars()
              | WindowInsets.Type.displayCutout()
              | WindowInsets.Type.ime();
      Insets margem = insets.getInsets(areas);
      view.setPadding(margem.left, margem.top, margem.right, margem.bottom);
      return WindowInsets.CONSUMED;
    }

    @SuppressWarnings("deprecation")
    private static WindowInsets aplicarAntesDoAndroid11(View view, WindowInsets insets) {
      view.setPadding(
          insets.getSystemWindowInsetLeft(),
          insets.getSystemWindowInsetTop(),
          insets.getSystemWindowInsetRight(),
          insets.getSystemWindowInsetBottom());
      return insets.consumeSystemWindowInsets();
    }
  }
}
