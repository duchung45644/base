# Plan: workspace in the API path (ADR 0019)

Read first: `CLAUDE.md` (rules, binding), `docs/adr/0019-workspace-scope-in-api-path.md`,
`docs/adr/0017-eiol-url-scheme.md`, `docs/backend-api-needs.md`.

Goal: every workspace-scoped endpoint moves from `/api/...` to `/api/workspaces/{workspace}/...`.
The access token carries identity only (`sub`); the workspace comes from the app URL
`/:workspace/...`. Switching workspace is a navigation, no token swap.

## Steps (one commit each, `npm run verify` exit 0 before each commit)

1. **Spec + codegen.** In `openapi/spike.json` rename paths: `/api/tasks`,
   `/api/tasks/{taskId}`, `/api/members`, `/api/calendar/events` to
   `/api/workspaces/{workspace}/...`, with a required `workspace` string path parameter.
   Run `npm run gen:api`. Do not hand-edit `src/lib/api/generated/`.
2. **Session.** `src/lib/core/session/session.svelte.ts`: claims = `{ userId }` only.
   Add the current workspace as reactive state set from the route param
   (e.g. `session.workspace`). `scope.ts`: notify on user change or workspace change.
   `src/lib/core/auth/auth.ts`: delete the switch-workspace call and `SWITCH_WORKSPACE_URL`;
   remove its callers. Update `preferences.test.ts` and any session tests.
3. **Routes.** Move `src/routes/(app)/tasks` to `src/routes/(app)/[workspace]/tasks`.
   A `[workspace]/+layout` sets `session.workspace` from `page.params.workspace`.
   Any workspace switcher becomes a link to `/<other>/tasks`. `/` (or `/tasks`) for a signed-in
   user redirects to the first workspace (mock: `acme`). Slug = current mock ids (S-P3 pending).
4. **API callers.** `features/task/api/{queries,mutations}.ts`, `features/calendar/api/queries.ts`,
   `entities/person/api/searchPeople.ts`: pass the workspace to the generated function.
   Query keys still via `scopedKey()` (user + workspace).
5. **Fake backend.** `src/mocks/backend.ts`: read workspace from the path param, not the token;
   token = `{ sub }` only; no `currentWorkspace`; unknown workspace or non-member → 404 with
   error code (PM-P8). Remove the switch-workspace handler. Realtime events still per workspace.
6. **Tests.** Update `tests/e2e/spike.test.ts` (and any others hitting `/tasks`) to the new URLs;
   add an e2e test: `/globex/tasks` shows Globex tasks while another tab's `/acme/tasks` shows
   Acme's (two pages, same context); add one for unknown workspace → not-found message.
   New user-visible words go to `messages/vi.json` + `messages/en.json`.
7. **Docs.** `docs/backend-api-needs.md`: delete the "Moving them is the next frontend task"
   sentence. README contract item 3 if it still says workspace-in-token.

## Rules

- Follow CLAUDE.md exactly: English code/comments, no literals in components, no `any`,
  no lint disables, file limits, commit format `type(scope): what` with a why-body,
  NO Co-Authored-By or AI attribution line. Never push.
- Done = `npm run verify` exit 0 AND `npm run test:e2e` pass. If something cannot pass,
  stop and write what failed into `docs/plans/workspace-api-path.STATUS.md`.
- At the end write `docs/plans/workspace-api-path.STATUS.md`: commits made, test commands
  run with results, anything skipped.

## Status (2026-11-29)

Done. opencode did steps 1–5 and was stopped before committing; Claude reviewed, fixed and
finished: `getWorkspace()` instead of four inline checks, workspace set in the route `load` (an
effect left one render without it), no retry on 4xx, catalog picker page takes a workspace, e2e
for two tabs and an unknown workspace.
