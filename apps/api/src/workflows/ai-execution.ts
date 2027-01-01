import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep
} from "cloudflare:workers";
import type { Env } from "../env";
import { executeAIRequest, type AIRequest } from "../ai/engine";

type Payload = AIRequest & { actor: string };

function normalizePayload(value: unknown): Payload {
  const payload = typeof value === "string" ? JSON.parse(value) as unknown : value;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid AI workflow payload");
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.actor !== "string" || !record.actor.trim()) {
    throw new Error("Invalid AI workflow actor");
  }
  if (typeof record.agentId !== "string" || !record.agentId.trim()) {
    throw new Error("Invalid agentId");
  }

  return record as unknown as Payload;
}

export class AIExecutionWorkflow extends WorkflowEntrypoint<Env, Payload> {
  async run(event: WorkflowEvent<Payload>, step: WorkflowStep) {
    const { actor, ...request } = normalizePayload(event.payload);
    return step.do("execute-shared-ai-request", async () =>
      executeAIRequest(this.env, request, actor)
    );
  }
}
