// Text for one polite live region: moving or creating rows changes the table without moving
// focus, so a screen reader would otherwise say nothing.
import { tick } from 'svelte';

export class LiveAnnouncer {
	message = $state('');

	say(message: string): void {
		// Cleared first, so the same message twice in a row is read out again.
		this.message = '';
		void tick().then(() => (this.message = message));
	}
}
