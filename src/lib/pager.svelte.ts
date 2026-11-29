/**
 * A list loaded page by page while scrolling. `load` gets a cursor (offset, page number …) and
 * returns the items and the cursor of the next page, null at the end. Attach `sentinel` to an
 * element below the list: while it is near the screen, pages keep coming.
 */
import { errorMessage } from '#lib/notifications.svelte.js';

export interface Page<T, C> {
	items: T[];
	next: C | null;
}

export class Pager<T, C> {
	items = $state<T[]>([]);
	loading = $state(false);
	failure = $state<string | null>(null);
	/** the last page is there */
	done = $state(false);

	#load: ((cursor: C) => Promise<Page<T, C>>) | undefined;
	#next: C | null = null;
	/** bumped on every reset, so late pages of the old list are dropped */
	#generation = 0;
	/** the sentinel is on screen: keep loading */
	#atEnd = false;

	constructor(private readonly margin = '800px') {}

	/** Starts over with a new loader. */
	reset(first: C, load: (cursor: C) => Promise<Page<T, C>>) {
		this.#generation++;
		this.#load = load;
		this.#next = first;
		this.items = [];
		this.done = false;
		this.failure = null;
		this.loading = false;
		void this.more();
	}

	more = async () => {
		if (this.loading || this.done || !this.#load || this.#next === null) return;
		const gen = this.#generation;
		this.loading = true;
		this.failure = null;
		try {
			const page = await this.#load(this.#next);
			if (gen !== this.#generation) return;
			this.items.push(...page.items);
			this.#next = page.next;
			this.done = page.next === null;
		} catch (e) {
			if (gen === this.#generation) this.failure = errorMessage(e);
		} finally {
			if (gen === this.#generation) this.loading = false;
		}
		// a tall screen can still show the end after a page
		if (gen === this.#generation && this.#atEnd && !this.failure)
			queueMicrotask(() => void this.more());
	};

	sentinel = (node: HTMLElement) => {
		const io = new IntersectionObserver(
			([e]) => {
				this.#atEnd = e.isIntersecting;
				if (this.#atEnd) void this.more();
			},
			{ rootMargin: `${this.margin} 0px` }
		);
		io.observe(node);
		return () => io.disconnect();
	};
}
