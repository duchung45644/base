# 0008. Tailwind v4 with semantic tokens only, plus shadcn-svelte

- Status: Accepted
- Date: 2026-11-26

## Decision

Tailwind v4 with the default palette off. The only colours are the tokens in
`packages/ui/src/tokens.css`, named as shadcn names them, each with a dark value. Raw values
(`#fff`, `bg-[#fff]`) are lint errors (`eslint.config.js:20` `RAW_COLOUR`, used by
`no-restricted-syntax` at lines 123, 127, 150, 154); no `<style>` blocks. Components come from
shadcn-svelte (style "vega", Lucide icons, on bits-ui), added with `npm run ui:add`.

## Consequences

- Dark mode works everywhere by construction (`.dark` via `mode-watcher`).
- Font and spacing are shadcn defaults; there is no Figma yet (open).

## Alternatives rejected

Not recorded.

## Sources

`README.md` (Styling, UI components); `eslint.config.js`; commits `165293e`, `4556acb`, `1db0f8d`.
