import type { AIRequest } from "./ai/engine";

export interface Env {
  AI: Ai;
  DB: D1Database;
  AI_TASKS: Workflow<AIRequest & { actor: string }>;
  AI_MODEL_PRIMARY?: string;
  AI_MODEL_FALLBACK?: string;
  AI_FALLBACK_API_KEY?: string;
  AI_FALLBACK_BASE_URL?: string;
  AI_FALLBACK_MODEL?: string;
}
