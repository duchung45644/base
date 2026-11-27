// toast() as svelte-sonner has it, plus a note that the Toaster is now needed. svelte-sonner keeps
// toasts in a module-level store, so a toast raised before <LazyToaster /> has fetched the
// Toaster waits there and shows once it mounts. Its own useSonner() cannot tell us that a toast
// is waiting: it reads a context only the Toaster provides.
import { toast as sonnerToast } from 'svelte-sonner';

/** How many toasts were raised: each one is a reason to (re)fetch the lazy Toaster. */
export const toasterDemand = $state({ count: 0 });

// A Proxy keeps svelte-sonner's exact (generic) signatures for toast() and toast.success() etc.
export const toast = new Proxy(sonnerToast, {
	apply(target, thisArg, args) {
		toasterDemand.count += 1;
		return Reflect.apply(target, thisArg, args);
	},
	get(target, name, receiver) {
		const value: unknown = Reflect.get(target, name, receiver);
		if (typeof value !== 'function') return value;
		return (...args: unknown[]) => {
			toasterDemand.count += 1;
			return Reflect.apply(value, target, args);
		};
	}
});
