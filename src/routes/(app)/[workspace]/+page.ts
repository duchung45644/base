import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// The workspace home until it has a dashboard: sign-in lands on /:workspace (user-flows flow 1).
export const load: PageLoad = ({ params }) => {
	redirect(307, `/${params.workspace}/tasks`);
};
