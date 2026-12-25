package com.adyan.businesscontroller;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        createBcAlertsChannel();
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

    private void createBcAlertsChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;

            Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            AudioAttributes audioAttrs = new AudioAttributes.Builder()
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .build();

            NotificationChannel channel = new NotificationChannel(
                "bc_alerts",
                "Business Controller Alerts",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Important admin notices, stock alerts, payment alerts, and updates from Business Controller");
            channel.enableLights(true);
            channel.setLightColor(Color.parseColor("#002764"));
            channel.enableVibration(true);
            channel.setVibrationPattern(new long[]{0L, 250L, 120L, 250L});
            channel.setShowBadge(true);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            channel.setSound(soundUri, audioAttrs);
            manager.createNotificationChannel(channel);
        }
    }
}
