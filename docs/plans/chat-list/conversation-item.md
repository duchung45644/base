# Chat list — the conversation item, part by part

Owner, 02/12/2026: take the conversation item of the old app and rebuild it part by part, as
close to the old one as possible; list every feature so later themes can design each one, including
features that are already built but were never listed.

Old source: `Eios/frontend/src/features/chat-app/components/ConversationList.tsx` (real rows, from
line ~1375) and `src/styles/global.css` `.chat-conv-item` / `variables.css` `--chat-conv-item-*`
(the default skin: row 70 px, avatar 38 px, radius 6 px, title 16 px, preview 14 px).
Rule (ADR 0018): the old app is a feature list, not a model to copy. Each part below names the
backend field it needs; a part that has no field yet is drawn from the contract first
(`openapi/`, fix at the source), never faked in the browser.

## A. The item, split into parts

Status: **built** = in `ConversationRow.svelte`; **look** = built, measures differ from the old
app; **field** = needs a field the API does not send yet; **client** = a browser-only fact.

| #   | Part                                         | Old app (measures)                                                                                                           | Now                                  | Needs                                       |
| --- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------- |
| 1   | Row frame                                    | min-height 70, padding 12, gap 12, radius 6, active `#e5f1ff`, hover `#f1f2f4`, 0.15 s colour fade                           | look (radius 16, margin 8)           | tokens only                                 |
| 2   | Avatar                                       | 38 px, initials on a colour, picture when set                                                                                | look (size `lg`)                     | tokens only                                 |
| 3   | Group avatar                                 | mosaic of members' pictures                                                                                                  | not built (initials)                 | field: a few member avatars on a group      |
| 4   | Kind tag on the avatar                       | "AI" (assistant / AI employee) and "Ext" (1-1 with someone outside the workspace) pinned top-right of the avatar, ring white | built for AI, look; Ext not built    | field: `isExternal` on a direct chat        |
| 5   | Online dot                                   | green dot on the avatar when the person is online                                                                            | not built                            | field + realtime presence                   |
| 6   | Title                                        | 16 px, weight 400, unread 600, one line                                                                                      | look                                 | tokens only                                 |
| 7   | Muted bell                                   | bell-off next to the title while muted                                                                                       | not built                            | field: `mutedUntil`                         |
| 8   | Live-call chip                               | pulsing green chip (phone or video) next to the title while the group is in a call                                           | not built                            | field + realtime: active call and its kind  |
| 9   | Time                                         | 11 px, relative ("now", minutes, hours, dd/mm); cross-fades to the "…" button on hover                                       | look; the "…" sits beside it instead | tokens only                                 |
| 10  | Draft marker                                 | red "Draft" instead of the time, the draft text as the preview                                                               | not built                            | client: draft per conversation (preference) |
| 11  | Role line                                    | 11 px grey line under the title for AI employees                                                                             | built, look                          | tokens only                                 |
| 12  | Preview text                                 | 14 px grey; unread 500 and darker; "You: " prefix; group shows the sender's name; system messages as a sentence              | built (no system messages), look     | field: message kind `system` with its parts |
| 13  | Preview icon                                 | small icon for photo, file, voice, call; a missed call is red                                                                | not built                            | field: preview kind (photo/file exist)      |
| 14  | Typing line                                  | blue "typing…" replaces the preview for a few seconds                                                                        | not built                            | realtime typing event                       |
| 15  | Pin mark                                     | blue pin at the right of the preview line                                                                                    | built, grey instead of blue          | tokens only                                 |
| 16  | Mention badge                                | orange "@" circle before the count: someone called your name here and you have not read it                                   | not built                            | field: `unreadMentionCount`                 |
| 17  | Unread badge                                 | 16 px circle, grey `#8b96a7`, 14 px white digits, "5+" above five                                                            | built blue, no cap, look             | tokens only                                 |
| 18  | Row menu                                     | "…" button anchored to the row; pin, mark read/unread, archive, mute, delete…                                                | built (3 actions), new popup look    | field: mute, delete actions                 |
| 19  | Loading, empty, error rows                   | skeleton rows of the same height                                                                                             | built                                | none                                        |
| 20  | Hover prefetch, hold-to-peek                 | pointer-enter loads the first messages; press-and-hold previews the chat                                                     | not built                            | client                                      |
| 21  | Pinned "AI Assistant" row at the top of list | its own row with a gradient when active                                                                                      | not built                            | decision: a normal pinned AI conversation?  |

Order of work (each is one small commit, measured against the old row side by side):
1 frame + 2 avatar + 6 title + 9 time + 11 role + 12 preview text + 15 pin + 17 badge (all
"look", no API change) → 18 row menu actions → 4 Ext tag, 7 mute, 16 mention, 13 preview icons,
3 group avatar, 5 online, 8 call (each after its field is in `openapi/` and the mock) → 10 draft,
14 typing, 20 prefetch/peek.

## B. Feature list for themes

Every screen part that exists, so a theme can design each one. "Hook" is how a theme reaches it:
a token (`--…` in `themes/<name>.css`) or a documented class. Parts marked ★ were built but not
listed before.

### Sign-in and sign-up (`(auth)`)

| Feature                                               | Status  | Theme hook                                                             |
| ----------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| Auth card, sign-in / sign-up tabs ★                   | built   | `[data-auth-surface]` tokens (surface, field, provider button, border) |
| Social buttons (Google, Microsoft, Facebook, Apple) ★ | UI only | `--auth-provider-bg`                                                   |
| Password rule hint, show/hide password, lock icon ★   | built   | field tokens                                                           |
| Footer links and legal text ★                         | built   | text tokens                                                            |
| Hero panel (logo, tagline, background picture) ★      | built   | `--background-image`; position still to match                          |
| Cookie policy link in the footer ★                    | built   | text tokens                                                            |

### App shell (`(app)`)

| Feature                                                  | Status          | Theme hook                                                             |
| -------------------------------------------------------- | --------------- | ---------------------------------------------------------------------- |
| Left sidebar, mini (64 px) and wide (250 px), animated ★ | built, desktop  | `--sidebar-*`, motion tokens                                           |
| Sidebar background picture and brand lockup ★            | built           | `--sidebar-background-image` (to add as a token; today a bundled file) |
| Navigation rows with the active pill (gradient) ★        | built           | `--accent`, `--shadow`                                                 |
| Workspace menu: workspace list, member count ★           | UI, placeholder | menu popup tokens                                                      |
| Account menu: profile, language, sign out ★              | built           | menu popup tokens                                                      |
| Sign-out confirmation dialog with icon ★                 | built           | `--danger`, dialog tokens                                              |
| Collapse / expand button, tooltips on mini icons ★       | built           | tooltip tokens                                                         |
| Language switch (vi / en) ★                              | built           | none                                                                   |
| Profile page (`/account`)                                | built           | form tokens                                                            |
| Bottom tab bar and "More" sheet on phones                | not built       | later                                                                  |

### Chat list

| Feature                                                                                                 | Status                  | Theme hook                       |
| ------------------------------------------------------------------------------------------------------- | ----------------------- | -------------------------------- |
| List pane (white, 320 px) and scrollbar (6 px, thumb only, always on, `.scrollbar-fade` to auto-hide) ★ | built                   | `--foreground` mix for the thumb |
| Search field                                                                                            | built                   | field tokens                     |
| Add contact dialog (search members, add) ★                                                              | built, mock             | dialog tokens                    |
| New group dialog (name, member checklist) ★                                                             | built, mock             | dialog tokens                    |
| Tabs Chat / Contacts (Contacts disabled)                                                                | partly built            | `--accent`                       |
| Trash and archive buttons, archived view                                                                | built / trash not built | icon button tokens               |
| Filter button and menu (all, unread, starred, people, AI) ★                                             | built                   | popup menu tokens                |
| Conversation item (part A above)                                                                        | in progress             | `--chat-conv-*`                  |
| Row menu (pin, read, archive) ★                                                                         | built                   | popup menu tokens                |
| Paging, loading and empty states                                                                        | built                   | skeleton tokens                  |

### Shared pieces

| Feature                                                                               | Status | Theme hook                                  |
| ------------------------------------------------------------------------------------- | ------ | ------------------------------------------- |
| Popup menu style (`MENU_POPUP*`: panel, rows with icon, caption, card, chosen wash) ★ | built  | `--overlay`, `--accent`, `--danger`, shadow |
| Confirm dialog (`confirm()`, danger tone with icon) ★                                 | built  | `--danger`, `--accent`, modal tokens        |
| Toasts ★                                                                              | built  | sonner tokens                               |
| Per-viewer preferences (sidebar mode, …) in memory until the server stores them ★     | built  | none                                        |
| Global scrollbar ★                                                                    | built  | as above                                    |
