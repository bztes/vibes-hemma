package dev.bztes.tavla;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.admin.DevicePolicyManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.os.PowerManager;
import android.view.WindowManager;

/**
 * Turns the display off and on, for the page through {@link MainActivity}'s JavaScript bridge.
 *
 * <p>Two ways to be "off":
 *
 * <ul>
 *   <li>dimmed (default): backlight at its lowest, the page shows black. The app stays in front, the
 *       page keeps running, and a touch reaches it, so a touch turns the screen on again.
 *   <li>really off (setting, needs device admin): dimmed, then the screen times out and the device
 *       locks. Touches do nothing then; the page or the power button turns it on again.
 * </ul>
 */
final class Screen {
    enum State { ON, DIMMED, OFF }

    private final Activity activity;
    private final Prefs prefs;
    private State state = State.ON;

    Screen(Activity activity, Prefs prefs) {
        this.activity = activity;
        this.prefs = prefs;
        // a cap left over from a crash or kill while the screen was off
        allowTimeout(false);
    }

    State state() {
        return state;
    }

    static ComponentName admin(Context context) {
        return new ComponentName(context, AdminReceiver.class);
    }

    static boolean adminActive(Context context) {
        DevicePolicyManager dpm = context.getSystemService(DevicePolicyManager.class);
        return dpm != null && dpm.isAdminActive(admin(context));
    }

    void off() {
        if (state != State.ON) return;
        setBrightness(WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_OFF);
        if (prefs.realOff() && adminActive(activity)) {
            // Not lockNow(): it shows the lock screen for a moment before the panel goes off (at
            // full brightness, the window's brightness no longer counts then). A screen timeout
            // turns the panel off first and locks after. So: dark now, off at the shortest
            // timeout the system allows (a few seconds).
            state = State.OFF;
            allowTimeout(true);
        } else {
            state = State.DIMMED;
        }
    }

    void on() {
        State was = state;
        restore();
        if (was == State.OFF) wake();
    }

    /** The user turned the screen on (power button) while it was really off. */
    void wokenByUser() {
        restore();
        dismissKeyguard();
    }

    private void restore() {
        state = State.ON;
        allowTimeout(false);
        setBrightness(WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE);
    }

    /**
     * Lets the screen time out at once: no keep-screen-on, and the device admin caps the timeout
     * (the system raises the cap to its minimum). Or keeps the screen on and lifts the cap again.
     */
    private void allowTimeout(boolean allow) {
        if (allow) activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (!adminActive(activity)) return;
        activity.getSystemService(DevicePolicyManager.class)
                .setMaximumTimeToLock(admin(activity), allow ? 1 : 0);
    }

    private void setBrightness(float value) {
        WindowManager.LayoutParams lp = activity.getWindow().getAttributes();
        lp.screenBrightness = value;
        activity.getWindow().setAttributes(lp);
    }

    @SuppressWarnings("deprecation")
    private void wake() {
        PowerManager pm = activity.getSystemService(PowerManager.class);
        PowerManager.WakeLock lock =
                pm.newWakeLock(
                        PowerManager.SCREEN_BRIGHT_WAKE_LOCK
                                | PowerManager.ACQUIRE_CAUSES_WAKEUP
                                | PowerManager.ON_AFTER_RELEASE,
                        "tavla:wake");
        lock.acquire(3000);
        dismissKeyguard();
    }

    /** A lock screen without PIN goes away; with a PIN it stays, the app shows over it. */
    private void dismissKeyguard() {
        KeyguardManager km = activity.getSystemService(KeyguardManager.class);
        if (km != null && km.isKeyguardLocked()) km.requestDismissKeyguard(activity, null);
    }

    /** The window shows over the lock screen and turns the screen on when it comes to the front. */
    @SuppressWarnings("deprecation")
    static void showOverLockScreen(Activity activity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            activity.setShowWhenLocked(true);
            activity.setTurnScreenOn(true);
        } else {
            activity.getWindow()
                    .addFlags(
                            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                                    | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
    }
}
