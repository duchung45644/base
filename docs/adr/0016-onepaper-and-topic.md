# 0016. Documents open in Onepaper via an iframe token broker; topic and synapse merge into topic

- Status: Accepted
- Date: 2026-11-26

## Decision

- Documents are served by `onepaper` in an iframe; EIOL brokers a token for it.
- The old topic and synapse features merge into one `topic` feature (same AI clustering data).

## Consequences

- EIOL does not rebuild a document editor.

## Open questions

- The token broker's protocol (who issues the token, how the iframe receives it) is not written down.

## Alternatives rejected

Not recorded.

## Sources

memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11) ("documents→`onepaper` (iframe token broker); topic+synapse merged into `topic`").
