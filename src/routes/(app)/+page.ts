import { redirect } from '@sveltejs/kit';

// "/" belongs to the old app until its dashboard moves; signed-in users land in a workspace.
export function load(): never {
	redirect(307, '/acme/tasks');
}
