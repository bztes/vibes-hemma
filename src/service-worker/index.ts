/**
 * Makes the dashboard an installable PWA (see static/manifest.webmanifest).
 *
 * - The app shell (built JS/CSS and the files in static/) is cached per version, so it loads
 *   instantly and survives short server outages.
 * - Pages, remote functions and media always go to the network: the data is live and behind
 *   a login, nothing of it is cached.
 * - When the server is unreachable a page load shows a small offline screen that reloads by
 *   itself once the server answers again, so a wall tablet recovers without a touch.
 */
import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { self as sw } from '$app/service-worker';

const CACHE = `hemma-${version}`;
/** absolute pathnames of the app shell */
const ASSETS = new Set(
	[...immutable, ...assets].map(({ path }) => new URL(path, sw.registration.scope).pathname)
);

sw.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => cache.addAll([...ASSETS]))
			.then(() => sw.skipWaiting())
	);
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => sw.clients.claim())
	);
});

sw.addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method !== 'GET') return;
	const url = new URL(request.url);
	if (url.origin !== sw.location.origin) return;

	if (ASSETS.has(url.pathname)) {
		event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(request)));
	} else if (request.mode === 'navigate') {
		event.respondWith(fetch(request).catch(() => offline()));
	}
	// everything else (remote functions, media, data) goes straight to the network
});

function offline() {
	return new Response(OFFLINE_HTML, {
		status: 503,
		headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }
	});
}

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1b1917">
<title>Hemma – offline</title>
<style>
	:root { color-scheme: light dark; --bg: #f5f5f4; --fg: #1c1917; --mute: #78716c; }
	@media (prefers-color-scheme: dark) { :root { --bg: #1b1917; --fg: #e7e5e4; --mute: #a8a29e; } }
	html, body { height: 100%; margin: 0; }
	body { display: grid; place-content: center; text-align: center; gap: .5rem;
		background: var(--bg); color: var(--fg); font: 1.125rem/1.4 system-ui, sans-serif; }
	p { margin: 0; color: var(--mute); font-size: 1rem; }
</style>
</head>
<body>
<h1 style="margin:0;font-weight:500">Server not reachable</h1>
<p>Reconnecting automatically …</p>
<script>
	const retry = () => fetch('/health', { cache: 'no-store' }).then((r) => r.ok && location.reload(), () => {});
	addEventListener('online', retry);
	setInterval(retry, 10000);
</script>
</body>
</html>`;
