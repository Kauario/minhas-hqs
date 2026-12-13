package com.minhashqs.app;
import android.app.DownloadManager;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.content.Intent;
import android.os.Build;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;

@CapacitorPlugin(name = "BgDl")
public class BgDlPlugin extends Plugin {
  private DownloadManager dm() {
    return (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE);
  }
  @PluginMethod
  public void start(PluginCall call) {
    String url = call.getString("url");
    String name = call.getString("name", "arquivo.cbz");
    if (url == null || !url.startsWith("https://")) { call.reject("use um link https://"); return; }
    try {
      DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
      req.setTitle(name);
      req.setDescription("Minhas HQs");
      req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
      req.setDestinationInExternalFilesDir(getContext(), Environment.DIRECTORY_DOWNLOADS, name);
      req.setAllowedOverMetered(true);
      req.setAllowedOverRoaming(true);
      long id = dm().enqueue(req);
      JSObject ret = new JSObject(); ret.put("id", id); call.resolve(ret);
    } catch (Exception e) { call.reject("não consegui iniciar o download: " + e.getMessage()); }
  }
  private Cursor query(long id) {
    return dm().query(new DownloadManager.Query().setFilterById(id));
  }
  @PluginMethod
  public void status(PluginCall call) {
    long id = call.getLong("id", -1L);
    JSObject ret = new JSObject();
    try (Cursor c = query(id)) {
      if (c == null || !c.moveToFirst()) { ret.put("state", "gone"); call.resolve(ret); return; }
      int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
      long done = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
      long total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
      String uri = c.getString(c.getColumnIndexOrThrow(DownloadManager.COLUMN_LOCAL_URI));
      int reason = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON));
      ret.put("state", st == DownloadManager.STATUS_SUCCESSFUL ? "done"
        : st == DownloadManager.STATUS_FAILED ? "failed"
        : st == DownloadManager.STATUS_PAUSED ? "paused" : "running");
      ret.put("done", done); ret.put("total", total);
      ret.put("uri", uri == null ? "" : uri); ret.put("reason", reason);
      call.resolve(ret);
    } catch (Exception e) { call.reject(e.getMessage()); }
  }
  @PluginMethod
  public void read(PluginCall call) {
    long id = call.getLong("id", -1L);
    long offset = call.getLong("offset", 0L);
    int length = call.getInt("length", 1048576);
    try (Cursor c = query(id)) {
      if (c == null || !c.moveToFirst()) { call.reject("download não encontrado"); return; }
      String uri = c.getString(c.getColumnIndexOrThrow(DownloadManager.COLUMN_LOCAL_URI));
      File f = new File(Uri.parse(uri).getPath());
      long size = f.length();
      if (offset >= size) { JSObject r = new JSObject(); r.put("data", ""); r.put("size", size); call.resolve(r); return; }
      int n = (int) Math.min(length, size - offset);
      byte[] buf = new byte[n];
      try (FileInputStream in = new FileInputStream(f)) {
        long skipped = in.skip(offset);
        if (skipped < offset) { call.reject("leitura incompleta"); return; }
        int read = 0;
        while (read < n) { int k = in.read(buf, read, n - read); if (k < 0) break; read += k; }
        if (read < n) { byte[] t = new byte[read]; System.arraycopy(buf, 0, t, 0, read); buf = t; }
      }
      JSObject ret = new JSObject();
      ret.put("data", Base64.encodeToString(buf, Base64.NO_WRAP));
      ret.put("size", size);
      call.resolve(ret);
    } catch (Exception e) { call.reject(e.getMessage()); }
  }
  @PluginMethod
  public void startFg(PluginCall call) {
    try {
      Intent i = new Intent(getContext(), FgService.class);
      i.putExtra("title", call.getString("title", "Baixando quadrinhos…"));
      if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
      else getContext().startService(i);
    } catch (Exception e) {}
    call.resolve();
  }
  @PluginMethod
  public void stopFg(PluginCall call) {
    try { getContext().stopService(new Intent(getContext(), FgService.class)); } catch (Exception e) {}
    call.resolve();
  }
  @PluginMethod
  public void remove(PluginCall call) {
    long id = call.getLong("id", -1L);
    try { dm().remove(id); } catch (Exception e) {}
    call.resolve();
  }
}
