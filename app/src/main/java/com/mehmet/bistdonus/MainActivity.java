package com.mehmet.bistdonus;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;
    private final ExecutorService pool = Executors.newFixedThreadPool(8);

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){return typeof kapat==='function'&&kapat()})()", new android.webkit.ValueCallback<String>() {
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) finish();
            }
        });
    }

    private String get(String sym, String qs) {
        HttpURLConnection c = null;
        try {
            URL u = new URL("https://query1.finance.yahoo.com/v8/finance/chart/" + sym + ".IS?" + qs);
            c = (HttpURLConnection) u.openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
            if (c.getResponseCode() != 200) return "";
            InputStream in = c.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
            return o.toString("UTF-8");
        } catch (Exception e) {
            return "";
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void fetch(final String raw) { run(raw, "range=1y&interval=1d", "onData"); }

        @JavascriptInterface
        public void fetchI(final String raw) { run(raw, "range=1mo&interval=5m", "onDataI"); }

        private void run(final String raw, final String qs, final String cb) {
            final String sym = raw.replaceAll("[^A-Za-z0-9]", "");
            pool.execute(new Runnable() {
                public void run() {
                    final String r = get(sym, qs);
                    runOnUiThread(new Runnable() {
                        public void run() {
                            web.evaluateJavascript(cb + "(" + JSONObject.quote(sym) + "," + JSONObject.quote(r) + ")", null);
                        }
                    });
                }
            });
        }
    }
}
