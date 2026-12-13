package com.minhashqs.app;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

public class FgService extends Service {
  @Override public IBinder onBind(Intent intent) { return null; }
  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    String title = intent != null ? intent.getStringExtra("title") : null;
    if (title == null) title = "Baixando quadrinhos…";
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationChannel ch = new NotificationChannel("downloads", "Downloads", NotificationManager.IMPORTANCE_LOW);
      nm.createNotificationChannel(ch);
    }
    Notification.Builder b = Build.VERSION.SDK_INT >= 26
      ? new Notification.Builder(this, "downloads") : new Notification.Builder(this);
    Notification n = b.setContentTitle("Minhas HQs")
      .setContentText(title)
      .setSmallIcon(android.R.drawable.stat_sys_download)
      .setOngoing(true).build();
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(4711, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
    } else {
      startForeground(4711, n);
    }
    return START_STICKY;
  }
}
