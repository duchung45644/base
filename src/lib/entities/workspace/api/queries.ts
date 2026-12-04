import { createQuery } from '@tanstack/svelte-query';
import { listMyWorkspaces } from '../../../core/auth/authApi.ts';
import { workspaceKeys } from './keys.ts';

/**
 * The workspaces the signed-in user belongs to, for anything that lets them switch. Not scoped to
 * one workspace; the name is not unique, only the slug is.
 */
export function createMyWorkspacesQuery() {
	return createQuery(() => ({
		queryKey: workspaceKeys.mine(),
		queryFn: ({ signal }) => listMyWorkspaces({ signal })
	}));
}
