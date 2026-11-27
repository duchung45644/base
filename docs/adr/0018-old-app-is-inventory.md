# 0018. The old app is a feature inventory, not a specification

- Status: Accepted
- Date: 2026-11-27

## Context

Owner, 27/11/2026: "the old app is only for checking the feature list; do it right, since we
already paid to rebuild from scratch". Early drafts of the docs described the old app's URLs,
guards, flag formulas and API calls as if they were the target.

## Decision

- The old app (`Eios/frontend`, `Eios/backend`, `realtime/*`, `rds/*`) answers one question:
  _which features exist_ (and, as facts, which bugs happened). It is cited as
  "feature X exists in old app (file)".
- It is never a reason for a design choice. Each choice cites a convention: how Jira, Linear,
  GitHub, Notion, Slack or Google Calendar do it; REST/OpenAPI; WAI-ARIA; OWASP.
- Where EIOL differs from old behaviour, docs say so in one line:
  "old app: ..., EIOL: ..., why".
- Old-app facts stay sourced; nothing about the old app is stated from memory. A behaviour or bug
  claim cites file and line; a feature-inventory entry ("feature X exists") may cite the file or
  folder.

## Consequences

- Docs and ADRs that reasoned "because the old app does X" are rewritten (0002, 0004, 0006,
  0012 contexts revised; 0015 superseded by 0017).
- Behaviour users rely on may change; each change is visible through the one-line diff note.

## Alternatives rejected

Port old behaviour faithfully: repeats the problems that justified the rebuild (0001).

## Sources

Owner directive 27/11/2026.
