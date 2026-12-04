package dev.bztes.tavla;

import android.content.Context;
import android.content.SharedPreferences;

/** The app's few settings. */
final class Prefs {
    static final String NAME = "kiosk";

    private final SharedPreferences prefs;

    Prefs(Context context) {
        prefs = context.getSharedPreferences(NAME, Context.MODE_PRIVATE);
    }

    /** address of the Tavla server, empty until set */
    String url() {
        return prefs.getString("url", "");
    }

    /** switch the screen really off (needs device admin) instead of dimming it to black */
    boolean realOff() {
        return prefs.getBoolean("realOff", false);
    }

    /** Adds http:// when the address has no scheme. */
    static String normalize(String url) {
        url = url.trim();
        if (url.isEmpty() || url.contains("://")) return url;
        return "http://" + url;
    }
}
