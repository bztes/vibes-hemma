/**
 * Turns the wall tablet's screen off when nobody touched it for a while, and on again with a touch
 * or a notification. <ScreenOff> in the dashboard layout is the black screen.
 *
 * A web page cannot switch the backlight itself:
 * - The Tavla Android app (android/) has a JavaScript API that dims the
 *   backlight or switches the screen really off, and on again.
 * - Anywhere else the page goes black (on OLED panels that is as good as off) and holds a screen
 *   wake lock, so the device does not go to sleep and the page can still wake up for a
 *   notification. The wake lock needs https (or localhost).
 */
import { browser } from '$app/env';
import { tavlaApp as app } from './tavla-app.js';

/** how long the black screen takes to fade in (<ScreenOff>) before the backlight goes off */
export const FADE_MS = 1000;

class ScreenState {
	/** the screen is off: the black screen fades in or covers everything */
	off = $state(false);
	/** the black screen has faded in completely */
	dark = $state(false);

	/** seconds without a touch before the screen goes off; 0 = never */
	#after = 0;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#fade: ReturnType<typeof setTimeout> | undefined;
	#lock: WakeLockSentinel | undefined;
	#listening = false;
	/** how many things (e.g. a playing picture frame) keep the screen on right now */
	#holds = 0;

	/** Sets the timeout and starts the wait anew. 0 leaves the screen to the device's own settings. */
	setTimeout(seconds: number) {
		this.#after = seconds;
		this.#lockIfNeeded();
		if (!seconds && this.off) this.wake();
		else this.#restart();
	}

	/**
	 * Keeps the screen on, whatever the timeout, until the returned function is called; e.g. while
	 * the picture frame plays. Fits an `$effect`: `$effect(() => screen.hold())`.
	 */
	hold() {
		this.#holds++;
		this.#lockIfNeeded();
		this.wake();
		let released = false;
		return () => {
			if (released) return;
			released = true;
			this.#holds--;
			this.#lockIfNeeded();
			this.#restart();
		};
	}

	/** Someone used the tablet: the wait starts over. Does nothing while the screen is off. */
	touched() {
		if (!this.off) this.#restart();
	}

	/** Turns the screen on, e.g. for a touch or a notification. */
	wake() {
		if (this.off) {
			clearTimeout(this.#fade);
			this.off = false;
			if (this.dark) app()?.turnScreenOn();
			this.dark = false;
		}
		this.#restart();
	}

	/** Turns the screen off now: the black screen fades in, then the backlight goes off too. */
	sleep() {
		clearTimeout(this.#timer);
		if (this.off) return;
		this.off = true;
		this.#fade = setTimeout(() => {
			this.dark = true;
			app()?.turnScreenOff();
		}, FADE_MS);
	}

	#restart() {
		clearTimeout(this.#timer);
		if (browser && this.#after > 0 && !this.#holds)
			this.#timer = setTimeout(() => this.sleep(), this.#after * 1000);
	}

	/** A timeout or a hold needs the wake lock; with neither the device sleeps by its own settings. */
	#lockIfNeeded() {
		if (this.#needsLock) this.#keepAwake();
		else void this.#lock?.release();
	}

	get #needsLock() {
		return this.#after > 0 || this.#holds > 0;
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
		// the Tavla app: the power button turned the screen on again
		window.addEventListener('tavla:screenon', () => this.wake());
	}

	async #acquire() {
		if (!this.#needsLock || (this.#lock && !this.#lock.released)) return;
		try {
			this.#lock = await navigator.wakeLock?.request('screen');
		} catch {
			// no https, power saving or no support: the device sleeps by its own settings
		}
	}
}

export const screen = new ScreenState();
