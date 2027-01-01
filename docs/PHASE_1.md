# Phase 1 — Public app, Treasury, API and D1

## Cloud resources

- Public Worker: `genora-public`
- Treasury Worker: `genora-treasury`
- Private API Worker: `genora-api`
- D1 database: `genora-db` (EU jurisdiction)

## Architecture and access boundary

- Both UI Workers use a Cloudflare Service Binding to the private API Worker.
- Only the API Worker has the D1 binding.
- Public API routes are restricted to health/bootstrap paths; Treasury routes are not exposed through the public Worker.
- Treasury checks `ctx.access.getIdentity()` and fails closed when an authenticated identity is not provided.
- The API Worker has `workers.dev` disabled.

## Build and deployment

The three Workers are connected to the repository through **Cloudflare Workers Builds**. Builds and deployments run on Cloudflare. No GitHub Actions workflow is part of this project.

As of 2027-01-01, Cloudflare reported successful builds and deployments for:
- `genora-public`
- `genora-treasury`
- `genora-api`

Both UI builds completed type generation, TypeScript checking and Vite production compilation before deployment.

## D1

- Created `genora-db` in the EU jurisdiction.
- Applied `0001_initial.sql` and verified `app_settings`.
- Applied `0002_ai_engine.sql` for the shared AI Engine and verified its audit table.

The remote schema was applied through the D1 API during initial provisioning. Migration files remain in the repository for repeatable environment setup.

## Verification status

- [x] Cloudflare Workers Builds connected to the repository.
- [x] Public and Treasury UI typechecks and Vite production builds.
- [x] API TypeScript check.
- [x] Deploy all three Workers to Cloudflare.
- [x] Verify deployed Service Bindings from both UI Workers to the API.
- [x] Verify D1 schema exists remotely.
- [ ] Verify public HTTP health/bootstrap responses from an external client.
- [ ] Verify Treasury login with a real Cloudflare Access identity and allow policy.
- [ ] Verify the API routes end-to-end through the deployed Service Bindings.

## Remaining platform gate: Access

The Treasury Worker deliberately remains fail-closed. On 2027-01-01, the Cloudflare API connection used for this deployment returned `access.api.error.not_enabled` when listing Access applications for the connected account. This must be reconciled with the account's Access dashboard before Treasury authentication can be declared verified. Do not remove the identity check or substitute a test identity in production.
