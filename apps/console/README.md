# Console

The console is a Vite + React application built and served by Cloudflare Workers through the Cloudflare Vite plugin.

## Commands

Run from the repository root:

```bash
npm run dev
npm run check
npm run deploy
```

The Worker exposes a non-product health endpoint at `/health`. The Agents SDK is installed, but no Agent class, Durable Object, AI binding, or model provider is provisioned in this phase.

Cloudflare authentication is required only when deploying. Local development uses the local Wrangler runtime and does not require API credentials.
