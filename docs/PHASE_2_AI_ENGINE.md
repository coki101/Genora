# Phase 2 — Shared AI Engine

## Architecture

- A single private `genora-api` Worker hosts the shared AI Engine.
- Public and Treasury interfaces do not instantiate models or hold provider credentials.
- The engine centralizes model routing, prompt templates, request validation, per-agent limits and the shared tool catalog.
- Workers AI is the configured inference provider. The optional OpenAI-compatible provider is disabled until credentials are configured.
- D1 records successful and failed AI requests, including agent, provider, model, tokens, Neurons, duration and result/error.
- Cloudflare Workflows runs durable AI tasks. Synchronous requests use the same `executeAIRequest` function without Workflow overhead.

## API

- `POST /api/ai/execute`: synchronous execution.
- `POST /api/ai/tasks`: starts a durable Workflow.
- Both routes currently require a verified Treasury identity at the API boundary.
- The Workflow normalizes its event payload as either an object or JSON string, covering Worker binding calls and the Workflows REST API.

## Deployment and verification

Deployed through **Cloudflare Workers Builds**. The deployed API has bindings for Workers AI, D1 and `genora-ai-tasks`.

### Verified on 2027-01-01

- [x] Apply `0002_ai_engine.sql` and verify the D1 audit table.
- [x] Build/typecheck the API Worker and deploy it with AI, D1 and Workflow bindings.
- [x] Register `genora-ai-tasks` against `genora-api`.
- [x] Execute real durable Workflow tasks through Cloudflare Workflows.
- [x] Receive successful model output from the shared engine.
- [x] Run two concurrent tasks using distinct agent IDs through the same engine.
- [x] Verify separate D1 audit rows for both agents, with provider, model, tokens, Neurons and duration.

Parallel smoke-test results:
- `smoke-agent-alpha`: GPT-OSS 20B, 130 total tokens, 2.6909 Neurons, 304 ms.
- `smoke-agent-beta`: GPT-OSS 20B, 128 total tokens, 2.6364 Neurons, 518 ms.
- Both Workflow instances completed successfully and both D1 audit rows were verified.

A separate payload-normalization smoke test also completed successfully using Qwen 3.8 27B (115 total tokens, 12.7045 Neurons, 1,088 ms). The low output-token allowance intentionally truncated that response; it was a connectivity/integration check, not a quality benchmark.

## Remaining verification gates

- [ ] Exercise `POST /api/ai/tasks` through the deployed API route.
- [ ] Exercise `POST /api/ai/execute` through the deployed API route.
- [ ] Verify authenticated and unauthenticated API behavior with a real Cloudflare Access identity.
- [ ] Verify per-agent rate limiting and provider-failure handling.
- [ ] Test the optional alternative provider only if credentials are configured.

The Access-dependent API routes remain gated because the Cloudflare API connection for the connected account currently reports `access.api.error.not_enabled`. Do not bypass the identity check or add a fake production identity.

No functional agents, business tools, venture logic, blockchain or token operations are included in this phase.
