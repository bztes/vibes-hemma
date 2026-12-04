package dev.bztes.tavla;

import android.app.admin.DeviceAdminReceiver;

/** Device admin, used only to cap the screen timeout, so the screen really switches off (see Screen.off). */
public class AdminReceiver extends DeviceAdminReceiver {}
