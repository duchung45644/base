# 0021. Public pages are built with SvelteKit prerendering, not a second framework

- Status: Accepted (owner, 2026-11-27)

## Context

Marketing and legal pages (product, pricing, about, privacy, terms; S-P9) are mostly static and
need fast first paint and SEO. Islands frameworks (Astro, Fresh, Qwik) ship JS only for the
interactive parts of a page. The app itself, behind login, is interactive almost everywhere,
so islands bring nothing there.

## Decision

The public pages are built with SvelteKit, like the app:

- `export const prerender = true` (HTML at build time);
- `export const csr = false` on pages with no interactive part (0 KB JS);
- the few interactive pages hydrate normally; Svelte keeps that small;
- they reuse `@eiol/ui` and the tokens.

## Consequences

- One framework, one toolchain, one design system to maintain.
- A page with a small interactive part ships the whole page's JS (tens of KB with Svelte), where
  Astro would ship only the island.

## Alternatives rejected

- Astro with Svelte islands: better for content-heavy sites (blogs, large docs with MDX). Revisit
  if EIOL gets a blog or a documentation site of that size.
