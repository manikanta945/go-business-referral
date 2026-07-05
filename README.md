# Go Business — Referral Dashboard

A React + Vite app implementing the Referral Dashboard assessment: authentication,
a protected dashboard with overview metrics, service summary, referral link/code
sharing, a searchable/sortable/paginated referrals table, and a referral detail page.

## Getting started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Test credentials

```
Email:    admin@example.com
Password: admin123
```

## Routes

| Route                  | Type      | Notes                                   |
|------------------------|-----------|------------------------------------------|
| `/login`               | Public    | Redirects to `/` if already authenticated |
| `/`                    | Protected | Referral Dashboard                        |
| `/referral/:id`        | Protected | Referral detail view                      |
| `/dashboard/referrals` | Optional  | Same dashboard                            |
| `*`                    | Public    | 404 Not Found                             |

## Tech notes

- `App.jsx` wraps `<Routes>` in `<BrowserRouter>`; `main.jsx` renders only `<App />`.
- Auth token is stored in the `jwt_token` cookie via `js-cookie` and sent as
  `Authorization: Bearer <token>` on referrals requests.
- `ProtectedRoute` checks for the `jwt_token` cookie and redirects to `/login`
  when it's missing.
- Search and sort changes trigger new API calls; pagination (10 rows/page) is
  handled entirely client-side over the returned array.
