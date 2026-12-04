package dev.bztes.tavla;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.widget.Toast;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Updates the app from the Tavla server: streams /tavla.apk into a PackageInstaller session, then
 * Android asks to confirm ({@link UpdateReceiver}). Android installs it only if it is signed with
 * the same key and has a higher versionCode.
 */
final class Updater {
    private static final ExecutorService worker = Executors.newSingleThreadExecutor();
    private static volatile boolean running;

    private Updater() {}

    static void install(Activity activity, String serverUrl) {
        Context app = activity.getApplicationContext();
        if (!app.getPackageManager().canRequestPackageInstalls()) {
            toast(app, "Allow Tavla to install apps, then tap Update again");
            activity.startActivity(
                    new Intent(
                            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + app.getPackageName())));
            return;
        }
        if (running) return;
        running = true;
        toast(app, "Downloading the update…");
        worker.execute(() -> {
            try {
                download(app, new URL(new URL(serverUrl), "/tavla.apk"));
            } catch (IOException | RuntimeException e) {
                new Handler(Looper.getMainLooper())
                        .post(() -> toast(app, "Update failed: " + e.getMessage()));
            } finally {
                running = false;
            }
        });
    }

    private static void download(Context context, URL url) throws IOException {
        PackageInstaller installer = context.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params =
                new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(context.getPackageName());
        int id = installer.createSession(params);
        try (PackageInstaller.Session session = installer.openSession(id)) {
            HttpURLConnection c = (HttpURLConnection) url.openConnection();
            c.setConnectTimeout(15_000);
            c.setReadTimeout(30_000);
            try {
                if (c.getResponseCode() != HttpURLConnection.HTTP_OK)
                    throw new IOException("the server answered " + c.getResponseCode());
                try (InputStream in = c.getInputStream();
                        OutputStream out = session.openWrite("tavla.apk", 0, c.getContentLengthLong())) {
                    byte[] buffer = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buffer)) > 0) out.write(buffer, 0, n);
                    session.fsync(out);
                }
            } finally {
                c.disconnect();
            }
            // the system fills in the status, so the PendingIntent has to be mutable
            int flags = PendingIntent.FLAG_UPDATE_CURRENT
                    | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent status = PendingIntent.getBroadcast(
                    context, id, new Intent(context, UpdateReceiver.class), flags);
            session.commit(status.getIntentSender());
        } catch (IOException | RuntimeException e) {
            installer.abandonSession(id);
            throw e;
        }
    }

    static void toast(Context context, String text) {
        Toast.makeText(context, text, Toast.LENGTH_LONG).show();
    }
}
