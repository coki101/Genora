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

## Cloud resources provisioned

- Created the dedicated D1 database `genora-db` in the EU jurisdiction.
- Applied `0001_initial.sql` and verified the `app_settings` table and seed rows directly against remote D1.
- Deployed the `genora-api` Worker with the D1 binding and disabled its public `workers.dev` subdomain.

The D1 schema was applied through the D1 API for this initial verification. The migration is idempotent and remains in the repository so Wrangler can register it in its migration history during the deployment workflow.

## Outstanding platform gates

- Cloudflare Access is not enabled on the account yet. Treasury's Worker is written to reject requests without `ctx.access`, but an Access application and explicit administrator allow policy still need to be created after Access is enabled.
- Both Vite interfaces still require an actual install/typecheck/build and deployment. The GitHub Actions runner has been failing before allocation (runner ID 0, no steps), and the connected build environment cannot reach GitHub/npm. No successful frontend build or deployment is claimed.
- The API binding and D1 queries have been verified separately, but an end-to-end HTTP call through the Worker service binding is still outstanding.
