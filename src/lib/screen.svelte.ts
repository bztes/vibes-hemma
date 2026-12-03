/**
 * Turns the wall tablet's screen off when nobody touched it for a while, and on again with a touch
 * or a notification. <ScreenOff> in the dashboard layout is the black screen.
 *
 * A web page cannot switch the backlight itself:
 * - In Fully Kiosk Browser its JavaScript API turns the screen really off and on.
 * - Anywhere else the page goes black (on OLED panels that is as good as off) and holds a screen
 *   wake lock, so the device does not go to sleep and the page can still wake up for a
 *   notification. The wake lock needs https (or localhost).
 */
import { browser } from '$app/env';

/** The JavaScript interface of Fully Kiosk Browser (only the part used here). */
interface Fully {
	/** keepAlive: the screen stays on at the lowest brightness, so the page keeps running */
	turnScreenOff(keepAlive?: boolean): void;
	turnScreenOn(): void;
}

function fullyKiosk() {
	return browser ? (window as { fully?: Fully }).fully : undefined;
}

class ScreenState {
	/** the screen is off (black) */
	off = $state(false);

	/** seconds without a touch before the screen goes off; 0 = never */
	#after = 0;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#lock: WakeLockSentinel | undefined;
	#listening = false;

	/** Sets the timeout and starts the wait anew. 0 leaves the screen to the device's own settings. */
	setTimeout(seconds: number) {
		this.#after = seconds;
		if (seconds) this.#keepAwake();
		else void this.#lock?.release();
		if (!seconds && this.off) this.wake();
		else this.#restart();
	}

	/** Someone used the tablet: the wait starts over. Does nothing while the screen is off. */
	touched() {
		if (!this.off) this.#restart();
	}

	/** Turns the screen on, e.g. for a touch or a notification. */
	wake() {
		if (this.off) {
			this.off = false;
			fullyKiosk()?.turnScreenOn();
		}
		this.#restart();
	}

	/** Turns the screen off now. */
	sleep() {
		clearTimeout(this.#timer);
		if (this.off) return;
		this.off = true;
		fullyKiosk()?.turnScreenOff(true);
	}

	#restart() {
		clearTimeout(this.#timer);
		if (browser && this.#after > 0)
			this.#timer = setTimeout(() => this.sleep(), this.#after * 1000);
	}

	/** Holds a wake lock while the page is shown; the browser drops it whenever the page is hidden. */
	#keepAwake() {
		if (!browser) return;
		void this.#acquire();
		if (this.#listening) return;
		this.#listening = true;
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'visible') void this.#acquire();
		});
	}

	async #acquire() {
		if (!this.#after || (this.#lock && !this.#lock.released)) return;
		try {
			this.#lock = await navigator.wakeLock?.request('screen');
		} catch {
			// no https, power saving or no support: the device sleeps by its own settings
		}
	}
}

export const screen = new ScreenState();
