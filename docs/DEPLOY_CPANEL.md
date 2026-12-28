# Manual cPanel deployment

This guide describes a manual setup only. There is no automated deployment workflow.

1. In **MySQL Databases**, create a database and a dedicated user; grant that user only the permissions the application needs on this database.
2. Upload the project to a directory outside `public_html` where possible. In **Setup Node.js App**, select Node.js 20 or newer, set the application root to the project folder, startup file to `src/server.js`, and production mode to `production`.
3. Add environment variables in the Node.js app manager: `NODE_ENV=production`, `PORT` (as assigned by cPanel), `BASE_URL`, `SESSION_SECRET`, `DB_CLIENT=mysql`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. Set provider and SMTP values only when those integrations are enabled. Do not put secrets in source files.
4. Run the app manager's dependency install (`npm install --omit=dev`) and, from the app console, `npm run db:migrate`. Seed sample data only for a new empty database.
5. Restart the application from the app manager. Confirm the storefront loads over HTTPS and that the health endpoint responds.
6. Configure cPanel cron jobs from the application directory: run `npm run db:backup` nightly and `npm run stock:release-expired` daily. Keep backups outside the web root, restrict their permissions, and periodically verify restore procedures.
7. Set payment provider webhook URLs to `/api/webhooks/paystack` or `/api/webhooks/flutterwave` as configured, and use provider test mode until production onboarding and keys are complete.

Exact menu labels and available Node versions depend on the hosting provider's cPanel configuration.
