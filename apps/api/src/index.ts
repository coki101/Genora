const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);

    try {
      if (pathname === "/api/health") {
        const row = await env.DB.prepare("SELECT 1 AS connected").first<{ connected: number }>();
        if (row?.connected !== 1) return json({ status: "degraded", database: "unavailable" }, 503);
        return json({ status: "ok", service: "genora-api", database: "connected" });
      }

      if (pathname === "/api/public/bootstrap") {
        const setting = await env.DB.prepare(
          "SELECT value FROM app_settings WHERE key = ?"
        ).bind("app_name").first<{ value: string }>();
        return json({ application: setting?.value ?? "GENORA", status: "ready" });
      }

      if (pathname === "/api/treasury/session") {
        const email = request.headers.get("x-genora-access-email");
        if (!email) return json({ error: "Treasury identity required" }, 401);

        const setting = await env.DB.prepare(
          "SELECT value FROM app_settings WHERE key = ?"
        ).bind("app_name").first<{ value: string }>();

        return json({
          email,
          application: setting?.value ?? "GENORA",
          database: "connected"
        });
      }

      return json({ error: "Not found" }, 404);
    } catch (error) {
      console.error(JSON.stringify({
        message: "API request failed",
        path: pathname,
        error: error instanceof Error ? error.message : "Unknown error"
      }));
      return json({ error: "Service unavailable" }, 503);
    }
  }
} satisfies ExportedHandler<Env>;
