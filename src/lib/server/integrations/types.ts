/** What the shared server code needs from each integration type; collected in `./index`. */

/** Where the media proxy (`/media/<integration>/<kind>/<item>`) fetches an item from. */
export interface MediaTarget {
	url: URL;
	headers?: Record<string, string>;
	/** a successful answer can still be an error (Subsonic answers errors as JSON with 200) */
	isError?: (res: Response) => boolean;
	/** cache-control when the service sends none */
	cache?: string;
}

export interface ServerIntegration {
	/** Checks a configuration before it is saved: a message, or a ServiceError with what is wrong. */
	test(config: Record<string, string>): Promise<string>;
	/** The media an integration serves; none or undefined: 404. */
	media?(
		config: Record<string, string>,
		kind: string,
		item: string,
		url: URL
	): MediaTarget | undefined;
}
