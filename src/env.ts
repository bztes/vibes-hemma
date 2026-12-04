import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);

export const variables = defineEnvVars({
	DATA_DIR: {
		description: 'Directory for the sqlite database (app.db).',
		schema: (value) => optional(value) ?? './data'
	},
	APK_PATH: {
		description:
			'APK of the Android app, served at /tavla.apk, with its output-metadata.json alongside. Set in the Docker image.',
		schema: (value) => optional(value) ?? 'android/app/build/outputs/apk/release/app-release.apk'
	}
});
