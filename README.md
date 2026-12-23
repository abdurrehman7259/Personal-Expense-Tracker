# Personal Expense Tracker

A full-stack app to record income and expenses, with totals, a category filter,
search, and a landscape drawn from your own spending.

**Stack:** React (Vite), Node.js + Express, Supabase (PostgreSQL), Vercel

## Run it on your computer

You need Node.js 20 or newer and a Supabase project.

1. In Supabase, open **SQL Editor** and run `backend/database/schema.sql`.
2. Start the backend:

   ```
   cd backend
   npm install
   copy .env.example .env
   npm start
   ```

   Fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env` before `npm start`.
   The API runs on http://localhost:5000.

3. Start the frontend in a second terminal:

   ```
   cd frontend
   npm install
   copy .env.example .env
   npm run dev
   ```

   Open http://localhost:5173.

Live app: https://expense-tracker-ark.vercel.app
Live API: https://expense-tracker-api-ark.vercel.app/api/expenses

Run the backend tests with `npm test` inside `backend`.

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | `/api/expenses` | 200 | 500 |
| GET | `/api/expenses/:id` | 200 | 404, 500 |
| POST | `/api/expenses` | 201 | 400, 500 |
| PUT / PATCH | `/api/expenses/:id` | 200 | 400, 404, 500 |
| DELETE | `/api/expenses/:id` | 200 | 404, 500 |

Any endpoint returns 429 when too many requests are sent in one minute.

```json
{
  "title": "Bus fare",
  "amount": 250,
  "category": "Travel",
  "date": "2026-12-23",
  "type": "Expense"
}
```

`category` is Food, Travel, Bills or Other. `type` is Income or Expense.

## Environment variables

| Where | Name | Value |
|---|---|---|
| backend | `PORT` | Local port, 5000 |
| backend | `SUPABASE_URL` | Supabase project URL |
| backend | `SUPABASE_SECRET_KEY` | Supabase secret key, server only |
| backend | `CLIENT_URL` | Frontend address allowed by CORS |
| frontend | `VITE_API_URL` | Backend address |

## Security

- Row level security is on with no public policies, so only the backend can reach the table.
- Queries use the Supabase client, so input is never joined into SQL.
- The server validates every field and ignores unknown ones.
- Rate limiting, a CORS allow-list, security headers and a 10 KB body limit are in place.
  Rate limit counts are kept in memory, so each server instance counts separately.
