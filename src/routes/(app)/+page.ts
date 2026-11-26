import { redirect } from '@sveltejs/kit';

// "/" belongs to the old app until its dashboard moves; here it only leads to what exists.
export function load(): never {
	redirect(307, '/tasks');
}
