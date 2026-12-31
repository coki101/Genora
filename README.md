# GENORA

GENORA is an autonomous venture-building platform. This repository is the technical foundation only; product workflows are intentionally out of scope at this stage.

## Architecture baseline

- **Runtime:** Cloudflare Workers with the Cloudflare Agents SDK.
- **Frontend:** React + Vite.
- **UI:** small, reusable shadcn-compatible primitives; no imported demo dashboard.
- **Workspace:** npm workspaces with a shared UI package.
- **Deployment:** Wrangler configuration prepared without provisioning paid services, AI bindings, Durable Objects, or external credentials.

## Development

The root workspace scripts orchestrate the application in `apps/console`.

```bash
npm install
npm run dev
npm run check
```

Cloudflare deployment is deliberately not enabled as part of the bootstrap. Configure authentication only when a deployment phase explicitly requires it.

## Scope of the foundation phase

Included: repository structure, minimal app shell, Cloudflare/Vite configuration, CI checks, and third-party notices.

Excluded: agent workflows, AI model calls, wallet integration, token operations, venture generation, databases, and product UI.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for reused code and direct dependency licenses.
