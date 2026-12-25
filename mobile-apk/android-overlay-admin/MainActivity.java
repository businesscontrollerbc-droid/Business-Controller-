package com.adyan.businesscontroller.admin;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        enableNativeTextEditing();
    }

    private void enableNativeTextEditing() {
        try {
            if (getBridge() == null) return;
            WebView webView = getBridge().getWebView();
            if (webView == null) return;
            webView.setLongClickable(true);
            webView.setHapticFeedbackEnabled(true);
            webView.setFocusable(true);
            webView.setFocusableInTouchMode(true);
        } catch (Exception ignored) {
        }
    }
}
