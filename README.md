# Ruftech Aluminium Store

Mobile-first storefront and operations system for aluminium roofing sheets in Nigeria. Prices use NGN; length and width use metric units.

## Setup

1. Install Node.js 22.13 or newer for local SQLite development.
2. Copy `.env.example` to `.env`. SQLite is the local default and creates `storage/ruftech.sqlite`; no database server or credentials are needed.
3. Run `npm install`, `npm run db:migrate`, and `npm run db:seed`.
4. Run `npm start` and open `http://localhost:3000`.

On a new install, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the environment and run `npm run admin:create` once to create the first administrator. Remove or rotate the bootstrap values after use.

## Scripts

- `npm run dev` starts the app with Node watch mode.
- `npm test` runs unit and HTTP tests.
- `npm run test:e2e` runs Playwright tests (install its browser separately).
- `npm run lint` runs ESLint.
- `npm run db:migrate` applies migrations; `npm run db:seed` inserts sample catalogue data.
- `npm run db:backup` writes a timestamped SQL dump using `mysqldump`.
- `npm run stock:release-expired` releases expired order reservations; schedule it daily in cPanel.

## Environment

See `.env.example` for the SQLite defaults and optional MySQL, session, Paystack, Flutterwave, SMTP, upload, backup, and analytics settings. Use provider test keys for local payment testing. No real secrets belong in source control.

## Hosting

For browser tests, start the app with a migrated and seeded local database, install Playwright's Chromium browser, then run `npm run test:e2e`. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DEPLOY_CPANEL.md](docs/DEPLOY_CPANEL.md) for the stack rationale and manual cPanel setup.
