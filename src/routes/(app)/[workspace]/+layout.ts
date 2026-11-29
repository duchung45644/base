import { setWorkspace } from '#lib/core/session/scope.ts';
import type { LayoutLoad } from './$types';

// The route param is the workspace scope (ADR 0019). Set in load, before any child renders, so
// queries never see a missing workspace; an effect would leave one render with the old value.
export const load: LayoutLoad = ({ params }) => {
	setWorkspace(params.workspace);
	return { workspace: params.workspace };
};
