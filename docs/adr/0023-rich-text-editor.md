# 0023. Rich text for task descriptions and comments

- Status: Proposed (owner to decide)
- Date: 2026-11-30

## Context

Task descriptions and comments need light formatting: bold, italic, lists, checklists, links,
code, and @mentions of members. Long documents are not EIOL's job: they open in Onepaper in an
iframe (ADR 0016). The stored form must be safe to render without `{@html}` (CSP and the
`{@html}` probe, ADR 0022) and readable by the backend for search and notifications.

## Options

| Option                      | Svelte 5 fit                                         | Size (gzip, approx.) | Mentions  | Notes                                                      |
| --------------------------- | ---------------------------------------------------- | -------------------- | --------- | ---------------------------------------------------------- |
| **Markdown + MentionInput** | native: our `MentionInput` (batch 3) + preview       | ~10 KB (a parser)    | yes, ours | GitHub/Linear-like text; no new editor; stored as Markdown |
| **TipTap** (ProseMirror)    | framework-agnostic core; Svelte wrapper is community | ~60–80 KB            | extension | Most used; JSON storage; heavier                           |
| **Lexical**                 | no official Svelte binding                           | ~40 KB               | plugin    | Meta's; React-first                                        |
| **Milkdown**                | agnostic, ProseMirror + Markdown                     | ~70 KB               | plugin    | Markdown in, Markdown out                                  |

## Recommendation

**Markdown with `MentionInput` now**, a WYSIWYG editor only if users ask for it: comments and
descriptions are short; Markdown is what Linear and GitHub store; the backend can search it; it
renders through a sanitising Markdown-to-AST step into Svelte components (no `{@html}`); it costs
one small parser instead of a 60–80 KB editor in the first load. If WYSIWYG is chosen later,
TipTap is the default (largest ecosystem, Markdown import/export extensions), lazy-loaded on
first edit so the first-load budget is untouched.

## Decision

Pending the owner.
