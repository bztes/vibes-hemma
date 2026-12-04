// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface Locals {
			/** the login of this device, also while the second factor is still missing */
			session: {
				user: import('#lib/server/login.js').SessionUser;
				stage: import('#lib/server/login.js').SessionStage;
			} | null;
			/** the logged-in user (full session only) */
			user: import('#lib/server/login.js').SessionUser | null;
			/** the settings of the logged-in user on this tablet or browser, also the PIN unlock */
			device: import('#lib/server/device.js').UserDevice | null;
		}
		interface PageState {
			/** what is open on top of the page, bottom first: see #lib/layers.svelte.js */
			layers?: import('#lib/layers.svelte.js').Layer[];
		}
	}
}

export {};
