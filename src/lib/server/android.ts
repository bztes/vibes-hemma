import { readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { APK_PATH } from '$app/env/private';

/**
 * The APK, or null if there is none. Its versionCode comes from output-metadata.json, which the
 * Android Gradle plugin writes next to the APK (the Docker image copies both).
 */
export async function apkInfo() {
	try {
		const [s, meta] = await Promise.all([
			stat(APK_PATH),
			readFile(join(dirname(APK_PATH), 'output-metadata.json'), 'utf8')
		]);
		if (!s.isFile()) return null;
		const { elements } = JSON.parse(meta) as { elements: [{ versionCode: number }] };
		const { versionCode } = elements[0];
		return { path: APK_PATH, size: s.size, mtime: s.mtime, versionCode };
	} catch {
		return null;
	}
}
