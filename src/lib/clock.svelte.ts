/**
 * The wall clock to the minute, shared by everything that shows it. Ticks at the start of each
 * minute, and only while something on screen reads it.
 */
import { createSubscriber } from 'svelte/reactivity';

const subscribe = createSubscriber((update) => {
	let timer: ReturnType<typeof setTimeout>;
	const tick = () => {
		update();
		timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
	};
	timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
	return () => clearTimeout(timer);
});

const timeFormat = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });
const dateFormat = new Intl.DateTimeFormat([], { weekday: 'long', day: 'numeric', month: 'long' });

export const clock = {
	/** e.g. 14:05 */
	get time() {
		subscribe();
		return timeFormat.format(Date.now());
	},
	/** e.g. Sunday, 29 November */
	get date() {
		subscribe();
		return dateFormat.format(Date.now());
	}
};
