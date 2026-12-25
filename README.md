# CaterPro client

**Purpose:** the Next.js web application for discovering catering packages,
requesting bookings, managing role-based dashboards, and paying for completed
events.

**Live URL:** https://caterpro-client-two.vercel.app

**Server API:** https://caterpro-server-zeta.vercel.app

## Features

- Public catalog with name search, category and price filters, sorting, and
  pagination handled by the server, plus full menus and customer reviews on
  each package page.
- Contact form and newsletter sign-up stored through the API.
- Customer workspace: explore packages, request bookings, follow their status,
  pay after the event, review the service, and report an issue.
- Manager workspace: package and menu management, booking requests with customer
  details, event progress, and payment history.
- Admin workspace: users, managers, categories, packages, bookings, reported
  issues, suspicious-booking cancellation, transactions, and analytics.
- BetterAuth email/password and Google sign-in, with MongoDB-backed sessions
  and short-lived JWTs for the Express API.
- SSLCommerz payment-result pages and payment history.
- Gemini-backed package recommendations are requested from the server; the
  browser never receives the Gemini API key.
- Responsive layouts, accessible empty/loading/error states, and reduced-motion
  support.

## Technology and packages

Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui primitives,
BetterAuth, MongoDB, Motion, GSAP, `@gsap/react`, Lucide React, Sonner,
Zod, React Hook Form, `@hookform/resolvers`, and Recharts.

## Environment

Copy `.env.example` to `.env.local`; keep `.env.local` out of Git. Configure:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Deployed CaterPro server origin. |
| `NEXT_PUBLIC_APP_URL` | Exact public client origin, e.g. `https://<client-domain>`. |
| `NEXT_PUBLIC_IMGBB_KEY` | Client image uploads. |
| `BETTER_AUTH_SECRET` | Private, stable BetterAuth secret. |
| `BETTER_AUTH_URL` | Must match `NEXT_PUBLIC_APP_URL`. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional comma-separated list of exact HTTPS origins; no wildcards or paths. |
| `BETTER_AUTH_AUDIENCE` | JWT audience; set the same value on the client and server, e.g. `caterpro-api`. |
| `MONGODB_URI`, `MONGODB_DB` | BetterAuth user/session database. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth web client credentials. |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | Public contact details. |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_X_URL` | Optional public social links. |

Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the same deployed client
origin. In Google Cloud OAuth, add this exact authorized redirect URI:

```text
https://<client-domain>/api/auth/callback/google
```

Never put server-only credentials (MongoDB admin credentials, Google client
secret, BetterAuth secret, SSLCommerz password, or Gemini key) in
`NEXT_PUBLIC_*` variables.

## Local setup

1. Install Node.js 22 or newer and npm.
2. `npm ci`
3. Copy `.env.example` to `.env.local` and fill in the client and server
   settings. Configure MongoDB and the Express server first.
4. `npm run dev`, then open `http://localhost:3000`.
5. Before release, run `npm run lint` and `npm run build`.

The client uses the server routes under `/api`; the server README documents the
complete API. Useful endpoints include `GET /api/health`, the public package
catalog, role-protected booking/dashboard routes, and payment initialization.

## First admin

1. Deploy/configure the server and client, then register the intended
   administrator using the client.
2. Set `ADMIN_EMAIL` on the server to that registered email.
3. From the server checkout, run `npm run seed:admin` once. The script promotes
   only that existing account; it does not create or store a password.
4. Sign in again to refresh the JWT and open `/dashboard/admin`.

New self-registrations are always customers. Role changes are stored in MongoDB,
included in newly issued JWTs, and rechecked against the current database role
on protected server requests. An old token cannot retain a changed role.

## Payments and deployment checks

The customer may initialize SSLCommerz sandbox payment only after an event is
completed. The server calculates the amount from its booking record, validates
the gateway response, and updates payment state. The browser does not set
payment status or totals.

Before calling payments production-ready, configure sandbox credentials and
the server callback origin, deploy the server, and manually exercise success,
failure, cancellation, and IPN callbacks. Also verify Google OAuth, cookie
session persistence after refresh, role redirects, and dynamic route reloads
on the deployed domains. Those provider/deployment checks are not performed by
a local client build.
