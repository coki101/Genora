# Phase 2 — Shared AI Engine

## Architecture

- A single private API Worker hosts the shared AI Engine.
- Public and Treasury interfaces do not instantiate models or hold provider credentials.
- Future Agents SDK agents call the same API through Cloudflare Service Bindings. They identify themselves with `agentId`; there is no per-agent inference runtime.
- Workers AI is the primary provider. Two configurable Cloudflare-hosted models are attempted in order (`AI_MODEL_PRIMARY`, `AI_MODEL_FALLBACK`). An optional OpenAI-compatible provider can be configured as a provider-level fallback.
- Prompts and a shared tool registry are centralized in `apps/api/src/ai/engine.ts`. The registry is ready for future shared tools; no business tools are registered in this phase. Context and prompt size are bounded.
- D1 records every completed or failed request, including agent, provider, model, token usage when returned by the provider, duration and result/error.
- Cloudflare Workflows is available for durable background tasks. Synchronous requests do not pay the workflow step/storage overhead.

## Agents SDK boundary

The Agents SDK is deliberately not used to create an AI Engine instance per agent. Future Agents SDK classes will consume the private API Worker through a Service Binding and share this engine, its prompt catalog, provider routing and audit log. No Agent class or business agent is created in this phase.

## API

- `POST /api/ai/execute`: synchronous task execution.
- `POST /api/ai/tasks`: starts a durable Workflow and returns its instance ID.
- Both endpoints require an authenticated Treasury identity at this stage. Future internal agents use the same private API service binding and must be authenticated by their runtime.

Request body:

```json
{
  "agentId": "agent-name",
  "prompt": "Task to execute",
  "template": "general",
  "context": "Optional bounded context"
}
```

Templates: `general`, `analysis`, `planner`.

## Provider configuration

Workers AI requires no provider API key. Optional fallback secrets:

- `AI_MODEL_PRIMARY` (defaults to the model tested in the live provider check)
- `AI_MODEL_FALLBACK` (defaults to the second Workers AI model)
- `AI_FALLBACK_API_KEY`
- `AI_FALLBACK_MODEL`
- `AI_FALLBACK_BASE_URL` (defaults to the OpenAI API base URL)

The alternative provider is disabled unless its API key and model are configured. Do not commit credentials. The primary model order starts with the model used in the live provider connectivity test.

## Cost controls

Workers AI Free currently includes 10,000 Neurons/day; overage requires Workers Paid and is billed at $0.011 per 1,000 Neurons. Limits reset at 00:00 UTC. Workflow Free currently includes 3,000 steps/day, 100,000 requests/day shared with Workers, and 1 GB-month of storage. Monitor actual account usage in Cloudflare; token counts logged by the engine are not equivalent to billed Neurons.

## Verification gates

- [ ] Apply migration `0002_ai_engine.sql` remotely.
- [ ] Deploy API with AI binding and Workflow binding.
- [ ] Send a real task and receive non-empty model output.
- [ ] Verify request row in D1, including provider/model/status.
- [ ] Verify invalid input and provider failure create error rows.
- [ ] Verify two distinct agent IDs use the same endpoint and engine.
- [ ] Verify Workflow creation and completion.
- [ ] Configure and test an alternative provider only if its credentials are supplied.

Live Workers AI REST smoke tests succeeded with `@cf/qwen/qwen3.8-27b` (152 tokens, 26.97 Neurons) and `@cf/openai/gpt-oss-20b` (149 tokens, 3.30 Neurons). These are single-prompt connectivity/cost observations, not a quality benchmark and not a test of the deployed AI Engine endpoint. No completion is claimed until the remaining checks pass in the deployed environment.
