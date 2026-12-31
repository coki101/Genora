import type { Env } from "./env";
import { executeAIRequest, type AIRequest } from "./ai/engine";
export { AIExecutionWorkflow } from "./workflows/ai-execution";

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function authorized(request: Request) {
  return request.headers.get("x-genora-access-email");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    try {
      if (request.method === "GET" && pathname === "/api/health") {
        const row = await env.DB.prepare("SELECT 1 AS connected").first<{ connected: number }>();
        if (row?.connected !== 1) return json({ status: "degraded", database: "unavailable" }, 503);
        return json({ status: "ok", service: "genora-api", database: "connected", ai: "configured" });
      }

      if (request.method === "GET" && pathname === "/api/public/bootstrap") {
        const setting = await env.DB.prepare(
          "SELECT value FROM app_settings WHERE key = ?"
        ).bind("app_name").first<{ value: string }>();
        return json({ application: setting?.value ?? "GENORA", status: "ready" });
      }

      if (request.method === "GET" && pathname === "/api/treasury/session") {
        const email = authorized(request);
        if (!email) return json({ error: "Treasury identity required" }, 401);
        const setting = await env.DB.prepare(
          "SELECT value FROM app_settings WHERE key = ?"
        ).bind("app_name").first<{ value: string }>();
        return json({ email, application: setting?.value ?? "GENORA", database: "connected" });
      }

      if (pathname === "/api/ai/execute" || pathname === "/api/ai/tasks") {
        if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
        const email = authorized(request);
        if (!email) return json({ error: "Treasury identity required" }, 401);

        const payload = await request.json() as AIRequest;
        if (pathname === "/api/ai/execute") {
          const result = await executeAIRequest(env, payload, email);
          return json(result);
        }

        const instance = await env.AI_TASKS.create({
          params: { ...payload, actor: email }
        });
        return json({ taskId: instance.id, status: "queued" }, 202);
      }

      return json({ error: "Not found" }, 404);
    } catch (error) {
      console.error(JSON.stringify({
        event: "api_request_failed",
        path: pathname,
        error: error instanceof Error ? error.message : "Unknown error"
      }));
      return json({ error: "Service unavailable" }, 503);
    }
  }
} satisfies ExportedHandler<Env>;
