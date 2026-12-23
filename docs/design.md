# Design note

**Goal:** record income and expenses, and see at a glance where the money goes.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React (Vite) | Small, fast build; component based |
| Backend | Node.js + Express | Separate REST API, same language as the frontend |
| Database | Supabase (PostgreSQL) | Real column types, constraints and row level security |
| Hosting | Vercel (two projects) | One for `frontend/`, one for `backend/` |

The browser talks only to the Express API. Only the API talks to Supabase.

## Security

- Row level security on, no public policies: the database refuses direct access.
- Supabase client sends values as parameters, so input is never joined into SQL.
- Server-side validation with an allow-list of fields.
- Rate limiting, CORS allow-list, Helmet headers, 10 KB body limit.
- Secrets only in environment variables.

## Interface

The top of the page is a landscape drawn from the user's own data. Each hill
range is one category, its height is the spending over time, and the sun rises
with the share of income that is still unspent. Category buttons act as both
the legend and the filter.
