# Nova CV Maker

Nova is a multilingual CV builder built with React, TypeScript, Vite, Express, and SQLite. It supports Azerbaijani, English, and Turkish interfaces, independent CV-language selection, cloud autosave, three CV templates, PDF export, account-based export limits, an admin dashboard, and Stripe Checkout with a safe local demo mode.

## Requirements

- Node.js 20 or newer
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set at least `JWT_SECRET`.

3. Start the frontend and API development servers:

   ```bash
   npm run dev
   ```

4. Open `http://127.0.0.1:5173`.

Vite proxies `/api` requests to the Express server at `http://127.0.0.1:3000`.

## Production

Build and run the production server:

```bash
npm run build
NODE_ENV=production npm start
```

The Express server serves the generated `dist` directory and the API from the same origin.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | Express port; defaults to `3000`. |
| `JWT_SECRET` | Production | Signs seven-day authentication tokens. |
| `DATABASE_PATH` | No | SQLite file path; defaults to `database.sqlite` in the project directory. |
| `ADMIN_EMAIL` | No | Admin account email used only with `ADMIN_PASSWORD`. |
| `ADMIN_PASSWORD` | No | Bootstraps the admin account when both admin variables are set. |
| `STRIPE_SECRET_KEY` | Production payments | Stripe secret key. |
| `STRIPE_WEBHOOK_SECRET` | Production payments | Verifies Stripe webhook signatures. |

An admin account is inserted only when both `ADMIN_EMAIL` and a 6–100 character `ADMIN_PASSWORD` are configured. An existing account is never promoted solely because its email matches.

When Stripe is not configured outside production, checkout uses demo mode and activates PRO for the authenticated local user. Production returns a service-unavailable error instead of granting demo access.

## Scripts

- `npm run dev` — run Express and Vite in watch mode
- `npm run dev:server` — run only the API server
- `npm run dev:client` — run only Vite
- `npm run build` — type-check and create the production bundle
- `npm start` — serve the API and production bundle
- `npm run preview` — preview the Vite bundle

## API

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

POST /api/cv/save
GET  /api/cv/load
POST /api/cv/export-decrement

GET  /api/admin/stats
GET  /api/admin/users
POST /api/admin/toggle-pro

POST /api/payments/checkout
POST /api/payments/verify
POST /api/payments/webhook
```

Authenticated endpoints expect `Authorization: Bearer <token>`.

## Data and limits

- Passwords are hashed with bcrypt before storage.
- CV data is stored as JSON under the authenticated user ID.
- Local backups are namespaced per user in browser storage.
- Free accounts receive 10 server-enforced export allowances.
- PRO and admin accounts have unlimited exports.
- Profile images accept JPG, PNG, or WebP files up to 3 MB and are resized before storage.

## Current scope

The landing-page AI and ATS sections are interactive product demonstrations; they do not call a generative AI or ATS-analysis backend. Nova currently stores one CV per account.
