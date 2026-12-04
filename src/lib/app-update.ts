import { getApkVersion } from '#lib/remote/settings.remote.js';
import { toast } from './notifications.svelte.js';
import { tavlaApp } from './tavla-app.js';

/** In the Tavla Android app: offers the update when the server has a newer APK than the one installed. */
export async function offerAppUpdate() {
	const app = tavlaApp();
	if (!app) return;
	const latest = await getApkVersion();
	if (!latest || latest <= app.versionCode()) return;
	toast.info('App update available', 'A new version of the Tavla app is ready to install.', {
		key: 'app-update',
		duration: 0,
		action: { label: 'Update', run: () => app.installUpdate() }
	});
}
