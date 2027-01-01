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
- The Workflow normalizes the event payload as either an object or JSON string, covering Worker binding calls and the Workflows REST API.

## Deployment and verification

Deployed through **Cloudflare Workers Builds**, not GitHub Actions. The deployed API has bindings for Workers AI, D1 and `genora-ai-tasks`.

### Verified on 2027-01-01

- [x] Apply `0002_ai_engine.sql` and verify the D1 audit table.
- [x] Build/typecheck the API Worker and deploy it with AI, D1 and Workflow bindings.
- [x] Register `genora-ai-tasks` against `genora-api`.
- [x] Execute a real durable Workflow task through Cloudflare's Workflows API.
- [x] Receive a successful Workers AI response from the shared engine.
- [x] Verify the corresponding D1 audit row.

Smoke-test result:
- Agent ID: `cloudflare-smoke`
- Provider/model: `cloudflare-workers-ai` / `@cf/qwen/qwen3.8-27b`
- Usage: 83 input tokens, 32 output tokens, 115 total tokens
- Neurons: 12.704545
- Engine duration: 1,088 ms
- Workflow status: `complete`
- D1 audit status: `success`

This is a real single-task integration test, not a model-quality benchmark or a concurrency test.

## Remaining verification gates

- [ ] Exercise `POST /api/ai/tasks` through the deployed API route.
- [ ] Exercise `POST /api/ai/execute` through the deployed API route.
- [ ] Verify authenticated and unauthenticated API behavior with a real Access identity.
- [ ] Verify the per-agent rate limit and provider-failure handling.
- [ ] Verify two distinct agent IDs use the same engine concurrently.
- [ ] Test the optional alternative provider only if credentials are configured.
- [ ] Verify the primary model separately with an adequate output-token allowance.

No functional agents, business tools, venture logic, blockchain or token operations are included in this phase.
