/** The JavaScript API of the Tavla Android app (android/), `window.tavla`. Undefined anywhere else. */
import { browser } from '$app/env';

export interface TavlaApp {
	turnScreenOff(): void;
	turnScreenOn(): void;
	/** versionCode of the installed app */
	versionCode(): number;
	/** Downloads the APK from the server and opens Android's install prompt. */
	installUpdate(): void;
}

export function tavlaApp() {
	return browser ? (window as { tavla?: TavlaApp }).tavla : undefined;
}
