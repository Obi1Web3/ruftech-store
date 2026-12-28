# Architecture

Ruftech Store uses Node.js, Express and server-rendered EJS. Local development defaults to the built-in SQLite driver (`DB_CLIENT=sqlite`) and stores data in `storage/ruftech.sqlite`, so it needs no database service. Production uses MySQL 8 (`DB_CLIENT=mysql`) to fit cPanel's Node.js Application Manager and MySQL support. The single app process avoids a separate frontend server for a mobile storefront that should stay light on slow connections. SQLite development requires Node.js 22.13 or newer; the MySQL production path supports Node.js 20 or newer.

## Application layers

- `src/routes` handles HTTP and input validation.
- `src/services` owns pricing, roof calculations, inventory, orders and payment logic.
- `src/db` selects SQLite or the MySQL pool from `DB_CLIENT` and provides ordered, dialect-specific SQL migrations.
- `src/views` and `src/public` render a responsive storefront and staff interface.
- Monetary values are stored as integer kobo. Lengths and widths are millimetres; roof dimensions entered by customers are metres.
- Stock changes are recorded in an append-only movement ledger. Order reservations are represented separately from physical stock and are released on cancellation/expiry.
- Payments are confirmed server-side from signed provider webhooks; browser redirects never mark an order paid.

## Hosting and operations

The process listens on `PORT` and trusts one reverse proxy hop for cPanel. TLS termination, database creation, environment variables, and a nightly backup cron are configured manually in cPanel. The repository intentionally contains no deployment workflow. See `DEPLOY_CPANEL.md`.

## Security boundaries

Configuration comes from environment variables. Sessions use an environment-provided signing secret and secure cookies in production. Mutating browser forms use CSRF tokens; APIs validate inputs and use rate limiting. Admin routes require authenticated users and role checks. Payment and email integrations remain inactive until configured with provider test credentials.
