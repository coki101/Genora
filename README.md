# GENORA

GENORA is built as a small Cloudflare Workers monorepo. The public website and private Treasury console are separate applications; the API is private to both through Cloudflare Service Bindings and uses one D1 database.

## Architecture

- `apps/public`: public React + Vite interface and public API proxy.
- `apps/treasury`: separate React + Vite interface. The Worker fails closed unless Cloudflare Access supplies an authenticated identity.
- `apps/api`: private Worker. Reads and writes go through the D1 binding; no public `workers.dev` endpoint is enabled.
- `packages/ui`: shared visual primitives and navigation.
- `migrations`: versioned D1 SQL migrations.

## Local development

```bash
npm install
npm run dev:public
npm run dev:treasury
npm run dev:api
npm run check
```

Generate Worker binding types with `npm run types`. Local Treasury access is deliberately not simulated: configure Cloudflare Access for a real authenticated test.

## Database

The database `genora-db` is bound to the API Worker. Its D1 migration is in `migrations/0001_initial.sql`.

```bash
npm run migrate:remote --workspace=@genora/api
```

## Deployment order

1. Apply D1 migrations.
2. Deploy `genora-api`.
3. Deploy `genora-public`.
4. Enable Cloudflare Access, create an Access application for the `genora-treasury` Worker and set an allow policy for the intended administrators.
5. Deploy `genora-treasury` and test both unauthenticated and authenticated requests.

The API Worker has `workers_dev: false`; browsers reach it only through the public and Treasury Workers' service bindings. Treasury's worker-level guard returns 401 if Access is absent, regardless of the frontend.

No agents, AI services, voting, staking, wallets, token operations or blockchain integrations are included in this phase.
