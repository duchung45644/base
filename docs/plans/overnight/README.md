# Overnight run, 30/11 to 01/12/2026

Owner: "cho bạn điều khiển máy tính từ giờ đến sáng mai, dùng opencode và model rẻ". Claude plans,
reviews, writes shared base files and e2e, runs `verify`; opencode types the mechanical parts.
Nothing is pushed. Progress is written to `docs/plans/overnight/LOG.md` after every phase.

## Order (each phase ends merged into `main` with `npm run verify` exit 0, or is parked)

| #   | Phase                                                                                                                 | Why this order                                                                                               | Who types                     |
| --- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| 1   | Login v3: header, hero, footer, public-site links (`login-v3.md`, branch `feature/auth-screens-v3`)                   | Its first run stopped at Step 1 (`base` is not exported); the plan was corrected after (`PUBLIC_SITE_PATHS`) | opencode, re-run              |
| 2   | Merge the auth chain into `main`, remove unused `logo.svg`, delete the `-v2/-v3` worktrees and branches               | Auth must be on trunk before chat needs a real sign-in                                                       | Claude                        |
| 3   | Sign-in on the new default theme: sign-in dark backdrop moves from `--auth-backdrop` into theme tokens                | Owner's rule: default look = old app                                                                         | Claude                        |
| 4   | Chat list C search, D filter, E pin and read marks, F trash and archive, G Contacts tab, H new-chat and group buttons | Slices from the 28/11 split; each touches `conversationListState`, so **sequential**, never parallel         | opencode per slice            |
| 5   | Chat conversation screen from the mockup (messages, composer, states, join link)                                      | Needs the list's routes                                                                                      | opencode, Claude writes state |
| 6   | Side-by-side screenshots against the old app for login, chat list, tasks                                              | Closes the theme work                                                                                        | Claude                        |

Parked (not tonight): Contacts backend, group admin, task screens.

## Per slice (phases 1, 4, 5)

1. Claude writes `docs/plans/<topic>.md` (exact files, snippets for tricky logic, one fast command per
   step) and the wording in vi and en. Slice C wording is the one proposed on 28/11.
2. Worktree off `main`, own `npm ci`, scratch agent `.opencode/agent/impl-<topic>.md`.
3. `opencode run` in the background. Model order, cheapest first: `xkiro/qwen3-coder-plus:free` →
   `nvidia/z-ai/glm-5.3-flash` → `gemini-api/gemini-3-flash-preview` → `opencode/big-pickle`
   (Groq only for short runs: it died on `reasoning_content`). A 429 means continue with `-c` on the next one.
4. Claude reads every changed file, fixes a one-liner by hand, sends bigger fixes back to opencode;
   a point opencode failed twice, Claude does by hand. Claude writes and runs the e2e.
5. `npm run verify`, read the exit code. Commit, `merge --no-ff`, delete branch and worktree.

## Stop rules

- No push. No rule-file change except in a `standards:` commit. No secret in the repo.
- `verify` red after two fixes: park the slice on its branch, write why in `LOG.md`, go to the next phase.
- No commit from opencode after 30 minutes: stop it, Claude takes over.
- Two failed model probes in a row: stop spawning, finish what is in hand, write `LOG.md`.
- Load average above 10: run one thing at a time (2 cores).
