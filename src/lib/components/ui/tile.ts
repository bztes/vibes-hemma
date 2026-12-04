import { tv } from 'tailwind-variants';

/**
 * The look of a tappable tile. The home screen tiles and the device tiles of the hub share it,
 * so every tile in the app has the same shape, padding and press feedback. Apply it to the
 * element itself, a link or a button.
 */
export const tile = tv({
	base: [
		'relative flex flex-col overflow-hidden rounded-2xl p-4 text-left md:p-5',
		'transition-[background-color,opacity,transform] duration-150 active:scale-[0.98]',
		'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none'
	],
	variants: {
		tone: {
			surface: 'bg-surface hover:bg-raised',
			active: 'bg-primary/15',
			alert: 'bg-danger/10',
			/** over a photo or cover: the background fills the tile, the text turns white */
			media: 'bg-black text-white'
		}
	},
	defaultVariants: { tone: 'surface' }
});
