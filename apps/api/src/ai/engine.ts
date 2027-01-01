import type { Env } from "../env";

export type AIRequest = {
  agentId: string;
  prompt: string;
  template?: "general" | "analysis" | "planner";
  context?: string;
  maxTokens?: number;
};

export class AIInputError extends Error {}
export class AIRateLimitError extends Error {}

type ProviderResult = {
  provider: string;
  model: string;
  text: string;
  inputTokens: number | null;
  outputTokens: number | null;
  neurons: number | null;
};

const MODELS = [
  "@cf/openai/gpt-oss-20b",
  "@cf/qwen/qwen3.8-27b"
] as const;

export type SharedTool = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (input: unknown, agentId: string) => Promise<unknown>;
};

const sharedTools = new Map<string, SharedTool>();

export function registerSharedTool(tool: SharedTool) {
  if (sharedTools.has(tool.name)) throw new Error(`Shared tool already registered: ${tool.name}`);
  sharedTools.set(tool.name, tool);
}

export function getSharedToolCatalog() {
  return [...sharedTools.values()].map(({ name, description, parameters }) => ({
    name, description, parameters
  }));
}

const PROMPTS = {
  general: "You are GENORA's shared AI engine. Give accurate, concise and useful answers. Do not invent facts.",
  analysis: "You are GENORA's analytical engine. Separate verified facts, assumptions and recommendations. State uncertainty clearly.",
  planner: "You are GENORA's planning engine. Break work into practical steps, identify dependencies and report risks."
} as const;

const MAX_PROMPT_CHARS = 12_000;
const MAX_CONTEXT_CHARS = 12_000;

function extractUsage(value: unknown) {
  if (!value || typeof value !== "object") return { inputTokens: null, outputTokens: null, neurons: null };
  const usage = (value as { usage?: Record<string, unknown> }).usage;
  const input = usage?.prompt_tokens ?? usage?.input_tokens;
  const output = usage?.completion_tokens ?? usage?.output_tokens;
  return {
    inputTokens: typeof input === "number" ? input : null,
    outputTokens: typeof output === "number" ? output : null,
    neurons: typeof usage?.neurons === "number" ? usage.neurons : null
  };
}

async function runWorkersAI(env: Env, prompt: string, context: string, template: keyof typeof PROMPTS, maxTokens: number): Promise<ProviderResult> {
  let lastError: unknown;
  const models = [...new Set([env.AI_MODEL_PRIMARY || MODELS[0], env.AI_MODEL_FALLBACK || MODELS[1]])];
  for (const model of models) {
    try {
      const raw = await env.AI.run(model, {
        messages: [
          { role: "system", content: PROMPTS[template] },
          { role: "user", content: context ? `Context:\n${context}\n\nTask:\n${prompt}` : prompt }
        ],
        max_tokens: maxTokens
      });
      const result = raw as {
        response?: string;
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const text = result.response ?? result.choices?.[0]?.message?.content;
      if (typeof text !== "string" || !text.trim()) throw new Error("Workers AI returned an empty response");
      return { provider: "cloudflare-workers-ai", model, text, ...extractUsage(raw) };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Workers AI providers failed");
}

async function runCompatibleProvider(env: Env, prompt: string, context: string, template: keyof typeof PROMPTS, maxTokens: number): Promise<ProviderResult> {
  if (!env.AI_FALLBACK_API_KEY || !env.AI_FALLBACK_MODEL) {
    throw new Error("No alternative AI provider is configured");
  }
  const base = (env.AI_FALLBACK_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.AI_FALLBACK_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.AI_FALLBACK_MODEL,
      messages: [
        { role: "system", content: PROMPTS[template] },
        { role: "user", content: context ? `Context:\n${context}\n\nTask:\n${prompt}` : prompt }
      ],
      max_tokens: maxTokens
    })
  });
  if (!response.ok) throw new Error(`Alternative provider returned HTTP ${response.status}`);
  const data = await response.json() as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: Record<string, unknown>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("Alternative provider returned an empty response");
  return { provider: "openai-compatible", model: env.AI_FALLBACK_MODEL, text, ...extractUsage(data) };
}

export async function executeAIRequest(env: Env, request: AIRequest, actor: string) {
  const started = Date.now();
  const id = crypto.randomUUID();
  const template = request?.template ?? "general";
  const maxTokens = request?.maxTokens ?? 1200;
  let result: ProviderResult | undefined;
  let errorMessage: string | undefined;

  try {
    if (!request || typeof request !== "object") throw new AIInputError("Invalid AI request");
    if (typeof request.agentId !== "string" || !request.agentId.trim() || request.agentId.length > 80) throw new AIInputError("Invalid agentId");
    if (typeof request.prompt !== "string" || !request.prompt.trim() || request.prompt.length > MAX_PROMPT_CHARS) throw new AIInputError("Prompt is empty or exceeds the 12000 character limit");
    if (request.context !== undefined && (typeof request.context !== "string" || request.context.length > MAX_CONTEXT_CHARS)) throw new AIInputError("Context must be text and cannot exceed 12000 characters");
    if (!Object.hasOwn(PROMPTS, template)) throw new AIInputError("Unknown prompt template");
    if (!Number.isInteger(maxTokens) || maxTokens < 16 || maxTokens > 2048) throw new AIInputError("maxTokens must be between 16 and 2048");

    const limit = await env.DB.prepare("SELECT COUNT(*) AS total FROM ai_requests WHERE agent_id = ? AND created_at >= datetime('now', '-1 minute')").bind(request.agentId).first<{ total: number }>();
    if ((limit?.total ?? 0) >= 20) throw new AIRateLimitError("Agent request limit reached: 20 requests per minute");

    try {
      result = await runWorkersAI(env, request.prompt, request.context ?? "", template, maxTokens);
    } catch (primaryError) {
      if (!env.AI_FALLBACK_API_KEY) throw primaryError;
      result = await runCompatibleProvider(env, request.prompt, request.context ?? "", template, maxTokens);
    }

    return {
      id,
      status: "success" as const,
      agentId: request.agentId,
      provider: result.provider,
      model: result.model,
      response: result.text,
      usage: {
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        totalTokens: result.inputTokens !== null && result.outputTokens !== null
          ? result.inputTokens + result.outputTokens
          : null,
        neurons: result.neurons
      },
      durationMs: Date.now() - started
    };
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Unknown AI engine error";
    throw error;
  } finally {
    const durationMs = Date.now() - started;
    await env.DB.prepare(`
      INSERT INTO ai_requests (
        id, agent_id, provider, model, status, input_tokens, output_tokens,
        total_tokens, duration_ms, error_code, error_message, result_json, neurons
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id,
      request?.agentId || "unknown",
      result?.provider ?? "none",
      result?.model ?? "none",
      result ? "success" : "error",
      result?.inputTokens ?? null,
      result?.outputTokens ?? null,
      result && result.inputTokens !== null && result.outputTokens !== null
        ? result.inputTokens + result.outputTokens
        : null,
      durationMs,
      errorMessage ? "AI_REQUEST_FAILED" : null,
      errorMessage ?? null,
      result ? JSON.stringify({ response: result.text }) : null,
      result?.neurons ?? null
    ).run();
    console.log(JSON.stringify({ event: "ai_request", id, actor, status: result ? "success" : "error", provider: result?.provider ?? "none", model: result?.model ?? "none", durationMs }));
  }
}
