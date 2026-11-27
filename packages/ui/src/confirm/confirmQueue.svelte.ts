// One way to ask "are you sure?": `if (await confirm({ title, tone: 'danger' })) …`.
// Requests wait in line, so two at once never stack two dialogs; <ConfirmHost /> (mounted once
// at the root) shows the first one.

export interface ConfirmOptions {
	title: string;
	description?: string;
	/** Defaults to uiText "Confirm" / "Cancel". */
	confirmLabel?: string;
	cancelLabel?: string;
	/** 'danger' paints the confirm button destructive — for deleting, discarding, leaving. */
	tone?: 'default' | 'danger';
}

interface Request extends ConfirmOptions {
	answer: (confirmed: boolean) => void;
}

class ConfirmQueue {
	current = $state<Request | null>(null);
	/** How many confirms were asked: each one is a reason to (re)fetch the lazy host. */
	asked = $state(0);
	private waiting: Request[] = [];

	ask(options: ConfirmOptions): Promise<boolean> {
		this.asked += 1;
		return new Promise((resolve) => {
			this.waiting.push({ ...options, answer: resolve });
			if (!this.current) this.next();
		});
	}

	/** Called by ConfirmHost: settles the shown request and shows the next one. */
	settle(confirmed: boolean): void {
		const request = this.current;
		if (!request) return;
		this.current = null;
		request.answer(confirmed);
		this.next();
	}

	private next(): void {
		this.current = this.waiting.shift() ?? null;
	}
}

export const confirmQueue = new ConfirmQueue();

/** Resolves true when the user confirms; false on cancel, Esc or a click outside. */
export function confirm(options: ConfirmOptions): Promise<boolean> {
	return confirmQueue.ask(options);
}
