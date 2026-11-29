import { error } from '@sveltejs/kit';

/** Requests to integrated services give up after this long. */
export const TIMEOUT_MS = 10_000;

export const baseUrl = (url: string) => url.trim().replace(/\/+$/, '');

/** A failed call to a service, with a message fit for a toast. */
export class ServiceError extends Error {
	constructor(
		message: string,
		readonly status = 502
	) {
		super(message);
	}
}

/** fetch with a timeout; network failures become a ServiceError. */
export async function fetchService(url: string, init: RequestInit = {}) {
	try {
		return await fetch(url, { ...init, signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS) });
	} catch (e) {
		const name = e instanceof Error ? e.name : '';
		const host = new URL(url).host;
		throw new ServiceError(
			name === 'TimeoutError' ? `${host} did not answer in time` : `Could not reach ${host}`
		);
	}
}

/** Turns a ServiceError into a SvelteKit error, so remote functions report it. */
export async function service<T>(run: () => Promise<T>): Promise<T> {
	try {
		return await run();
	} catch (e) {
		if (e instanceof ServiceError) error(e.status, e.message);
		throw e;
	}
}
