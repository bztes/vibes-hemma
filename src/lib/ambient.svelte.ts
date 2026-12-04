/**
 * The ambient screen: what a tablet shows when nobody uses it, before the screen goes off. The
 * dashboard layout opens it after the idle time (setting `ambientAfter`) and shows <Ambient>; a tap
 * closes it, onto the home screen.
 */
class AmbientState {
	open = $state(false);

	show() {
		this.open = true;
	}

	close() {
		this.open = false;
	}
}

export const ambient = new AmbientState();
