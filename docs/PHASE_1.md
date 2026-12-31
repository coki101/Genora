# Phase 1 — public app, Treasury, API and D1

## Resource names

- Public Worker: `genora-public`
- Treasury Worker: `genora-treasury`
- Private API Worker: `genora-api`
- D1 database: `genora-db` (EU jurisdiction)

## Access requirement

Cloudflare Access must be enabled for the account before Treasury can be opened. Create an Access application targeting the `genora-treasury` Worker and an explicit allow policy for the Treasury administrators. The Worker also checks `ctx.access.getIdentity()` and fails closed if no authenticated identity reaches it.

## Data boundary

Only the API Worker has the D1 binding. Public API paths are limited to health and bootstrap information. The public Worker returns 404 for Treasury API paths. The Treasury Worker forwards only its session route to the private API and adds the verified Access identity. The API Worker is not exposed on `workers.dev`.

## Verification checklist

- [ ] Install the workspace with `npm ci`.
- [ ] Run type generation, type checking and both Vite production builds.
- [ ] Apply remote D1 migrations and query `app_settings`.
- [ ] Deploy the API Worker and both UI Workers.
- [ ] Confirm public bootstrap and API health.
- [ ] Confirm Treasury returns 401 without Access.
- [ ] Confirm Treasury returns the authenticated email after Access login.
