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
			/** settings are unlocked with the admin PIN */
			admin: boolean;
		}
		interface PageState {
			/** what is open on top of the page, bottom first: see #lib/layers.svelte.js */
			layers?: import('#lib/layers.svelte.js').Layer[];
		}
	}
}

export {};
