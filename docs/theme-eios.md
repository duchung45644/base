# Theme `eios` — the default theme is the old app's look

Owner, 30/11/2026: the old app's UI was designed by the owner's boss with AI, and the boss likes
it. The default theme of this app must look **exactly** like it, so the move does not change what
was approved. Every other theme (HeroUI, tweakcn, a designer's) is optional and is where beauty
is allowed to differ. Components stay token-only, so any theme works.

Source: `Eios/frontend/src/styles/variables.css` (light `:root`, dark `[data-theme="dark"]`, about
346 variables) and per-module token files (`features/eios-task/tokens.css`, chat, AI, daily cards).
Target: `packages/ui/src/themes/eios.css`, scope `[data-ui-theme='eios']` (+ `.dark`), made the
default instead of HeroUI's values in `tokens.css`.

## Core tokens (these alone restyle every `@eiol/ui` part)

| Old (variables.css)                        | Light                            | Dark                     | New token                                                          | Note                                                                          |
| ------------------------------------------ | -------------------------------- | ------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `--bg-app`                                 | #eaf4ff                          | #0f1219                  | `--background`                                                     |                                                                               |
| `--bg-app-grad`                            | 135° #e5f1ff → #f5f9ff → #eaf4ff | none                     | new `--background-image`                                           | The page's gradient; the old app keeps it separate from the colour on purpose |
| `--bg-surface`                             | #ffffff                          | #1a1d2e                  | `--surface`, `--overlay`                                           |                                                                               |
| `--bg-surface2`                            | #f9fafb                          | #141721                  | `--surface-secondary`                                              |                                                                               |
| `--bg-header`                              | #eceef1                          | #1e222d                  | `--default`                                                        | Neutral fills: header bars, chips, hover                                      |
| `--border`                                 | rgba(0,0,0,.15)                  | rgba(255,255,255,.08)    | `--border`                                                         |                                                                               |
| `--border-light`                           | rgba(0,0,0,.10)                  | rgba(255,255,255,.05)    | `--separator`                                                      |                                                                               |
| `--rim`, `--rim-mo`                        | white 85% / 60%                  | white 12% / 7%           | new `--rim`, `--rim-mo`                                            | The glass edge on image backgrounds                                           |
| `--text-primary`                           | #081b3a                          | #e8edf5                  | `--foreground` (+ `-surface-`, `-overlay-`, `-default-foreground`) |                                                                               |
| `--text-sec`                               | #5a6981                          | #8b9cb5                  | `--muted`                                                          |                                                                               |
| `--text-muted`                             | #77859c                          | #5a6a80                  | new `--subtle`                                                     | Timestamps, placeholders: dimmer than `--muted`                               |
| `--color-primary`                          | #0068ff                          | #0068ff                  | `--accent`, `--focus`                                              | Brand fill                                                                    |
| `--color-primary-hover` / `-pressed`       | #0045ad / #00378a                | same                     | `--accent-hover` / `--accent-pressed`                              |                                                                               |
| `--accent-text`                            | #0060eb                          | #6aa6ff                  | `--link`                                                           | Brand text on the page                                                        |
| `--accent-soft`                            | #e5f1ff                          | rgba(0,104,255,.18)      | `--accent-soft`                                                    |                                                                               |
| `--color-success` / `-danger` / `-warning` | #37b361 / #c31818 / #e0ac00      | same                     | `--success` / `--danger` / `--warning`                             | Status text colours (`--status-*`) get AA tints of these                      |
| `--shadow`                                 | 0 1px 4px rgba(0,0,0,.06)        | 0 2px 8px rgba(0,0,0,.4) | `--shadow` (+ sm/md…)                                              |                                                                               |
| font                                       | Inter Variable                   |                          | `--font-sans`                                                      | Needs the font file in the bundle (CSP `font-src 'self'` allows it)           |

Module tokens (`--chat-*`, `--et-*` task, `--ai-*`, `--insight-*`, `--daily-*`, `--ext-*`,
`--notice-*`) are not in the core: each is added to the theme when its module is rebuilt, so
nothing is mapped before there is a screen to compare it with.

## Where the old values break our WCAG test — owner decision

`tokens.contrast.test.ts` and `themeContrast.ts` measure every theme. Measured on the old values:

| Pair                                                  | Light           | Dark                |               |
| ----------------------------------------------------- | --------------- | ------------------- | ------------- |
| text-primary, text-sec, accent-text, white on primary | 4.7 – 17.1      | 4.7 – 14.2          | pass          |
| **`--text-muted` on the page / surface**              | **3.36 / 3.74** | **3.02 on surface** | **fails 4.5** |

Everything else passes as is. Proposal (the repo's own method for tweakcn themes: lightness only):
`--subtle` light #647083 (4.51:1 on the page), dark #758aa6 (4.72:1 on the surface). The change is a
few percent of lightness on the dimmest text only. The alternative is to keep #77859c / #5a6a80 and
record `eios` as an exception for that one token, which the owner refused for the switch on
28/11/2026 and which changes `themeContrast.ts`.

## Order of work

1. This map, agreed. 2. `eios.css` with the core tokens, light and dark, plus the two new tokens
   (`--background-image`, `--rim*`, `--subtle`, `--accent-hover`) in `tokens.css` and the Tailwind
   `@theme`, and Inter. 3. Side-by-side screenshots, old app against new, per screen (chat list,
   sign-in, task list); fix until they match. 4. The sign-in page takes its dark look from the theme,
   not from a forced `.dark`. 5. `eios` becomes the default; HeroUI and the tweakcn themes stay in the
   picker.
