// Where a signed-in user goes (docs/user-flows.md flow 1). Pure, so the rule is tested once and
// every screen that signs someone in (password, Google, verified email) lands the same way.
import type { MyWorkspaces } from './authApi.ts';

/** `next` was already checked by parseNextPath(); '/' means none was given. */
export function buildLandingPath(next: string, workspaces: MyWorkspaces): string {
	if (next !== '/') return next;
	const { items, lastUsed } = workspaces;
	if (items.length === 0) return '/new';
	const last = items.find((workspace) => workspace.slug === lastUsed);
	if (last) return `/${last.slug}`;
	if (items.length === 1) return `/${items[0].slug}`;
	return '/workspaces';
}
