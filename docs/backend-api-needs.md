# What the app needs from the backend

For the backend team. The rules every endpoint follows are in `README.md` → "Backend contract"
(items 1–10). This page lists the endpoints the app already calls through its fake backend
(`openapi/spike.json`, served by MSW), so building them is enough to switch the fake off.
The spec file is the source of truth; this page explains why each field is there.

**Paths:** written here as ADR 0019 decided (`/api/workspaces/{workspace}/...`). The spike spec
and the app still call `/api/...`, with the workspace taken from the token. Moving them is the
next frontend task; build the backend on the paths below.

## Members: `GET /api/workspaces/{workspace}/members`

Feeds the person picker (assign, mention, filter by person).

| Query   | Type                     | Notes                                                                  |
| ------- | ------------------------ | ---------------------------------------------------------------------- |
| `q`     | string, optional         | Matches name or email, case- and accent-insensitive ("an" finds "Ân"). |
| `limit` | integer 1–50, default 20 | The picker shows the first page only; typing narrows it.               |

Response: `Member[]`, ordered by best match, then by `displayName`.

| Field         | Required | Why                                                            |
| ------------- | -------- | -------------------------------------------------------------- |
| `id`          | yes      |                                                                |
| `displayName` | yes      | The name as the server wants it shown (order, spacing).        |
| `givenName`   | no       | Given name with any middle name: "Văn An", "John".             |
| `familyName`  | no       | "Nguyễn", "Smith".                                             |
| `email`       | no       | Second line in the picker; also searchable.                    |
| `avatarUrl`   | no       | Any https host; the page's CSP allows https images (ADR 0022). |

**Why the name comes in parts:** initials. A Vietnamese name shows the last two words ("Nguyễn
Văn An" → "VA"), a Western one shows given + family ("John Smith" → "JS"). Only the parts tell
these apart. Guessing from `displayName` is what made the old app show different initials for
the same person on different screens. When the parts are missing, the app falls back to the last
two words of `displayName`.

Only members of `{workspace}` are returned. If the caller is not a member, the response is 404
(item 3).

## Tasks and calendar (spike)

| Endpoint                                           | Body / response                                |
| -------------------------------------------------- | ---------------------------------------------- |
| `GET /api/workspaces/{workspace}/tasks`            | `Task[]`                                       |
| `PATCH /api/workspaces/{workspace}/tasks/{taskId}` | `UpdateTaskRequest` → `Task`; `TASK_NOT_FOUND` |
| `GET /api/workspaces/{workspace}/calendar/events`  | `CalendarEvent[]`                              |

These are the spike's shapes, kept small on purpose. The real Task module will add its own spec,
including the `can` object (`docs/permission-matrix.md`).

## Errors

`{ error: CODE, message }`. `error` is a code listed in the spec and is what the app translates.
`message` is English, for logs only (item 2).
