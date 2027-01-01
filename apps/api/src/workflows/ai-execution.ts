import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep
} from "cloudflare:workers";
import type { Env } from "../env";
import { executeAIRequest, type AIRequest } from "../ai/engine";

type Payload = AIRequest & { actor: string };

export class AIExecutionWorkflow extends WorkflowEntrypoint<Env, Payload> {
  async run(event: WorkflowEvent<Payload>, step: WorkflowStep) {
    return step.do("execute-shared-ai-request", async () => {
      const { actor, ...request } = event.payload;
      return executeAIRequest(this.env, request, actor);
    });
  }
}
