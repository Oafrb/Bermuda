package studio.sweetpea.bermuda;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Map;

/* The game for Android: the same files as the web page, kept inside the app and shown full screen. They are answered at an
   address set aside for apps, which the browser inside treats as a safe one, so that saves, sound and friends' games work. */
public class Main extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final Map<String, String> KINDS = Map.of("html", "text/html", "js", "text/javascript", "webmanifest", "application/manifest+json", "png", "image/png", "jpg", "image/jpeg", "woff2", "font/woff2", "mp3", "audio/mpeg", "txt", "text/plain");
  WebView web;

  /* what the game can ask of the phone: see APP in game.js */
  class Phone {
    @JavascriptInterface public void share(String say) {
      Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, say);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
    }
    /* a friends' game keeps the screen on */
    @JavascriptInterface public void awake() { runOnUiThread(() -> getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)); }
  }

  WebResourceResponse none() { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0])); }

  @Override protected void onCreate(Bundle was) {
    super.onCreate(was);
    if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
    web = new WebView(this); web.setBackgroundColor(Color.rgb(0x4a, 0x9f, 0xb4)); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false);
    web.addJavascriptInterface(new Phone(), "BermudaApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
        Uri u = q.getUrl(); if (!HOST.equals(u.getHost())) return null;
        String path = u.getPath(); if (path == null || path.contains("..")) return none();
        try { return new WebResourceResponse(KINDS.getOrDefault(path.substring(path.lastIndexOf('.') + 1), "application/octet-stream"), null, 200, "OK", Collections.singletonMap("Cache-Control", "no-cache"), getAssets().open("game" + path)); } catch (IOException e) { return none(); }
      }
      /* nothing but the game opens here */
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !HOST.equals(q.getUrl().getHost()); }
      /* a phone short of memory may stop the page: begin again, from the saved game */
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { web = null; v.destroy(); recreate(); return true; }
    });
    setContentView(web); web.loadUrl(HOME);
  }
  @Override public void onWindowFocusChanged(boolean on) {
    super.onWindowFocusChanged(on);
    if (on) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override protected void onPause() { super.onPause(); getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (web != null) web.onPause(); }
  @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
  @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
  /* the back button puts the game away and keeps it as it is */
  @Override public void onBackPressed() { moveTaskToBack(true); }
}
