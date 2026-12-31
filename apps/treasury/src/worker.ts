export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (!ctx.access) {
      return Response.json({ error: "Treasury authentication required" }, { status: 401 });
    }

    let identity: Awaited<ReturnType<typeof ctx.access.getIdentity>>;
    try {
      identity = await ctx.access.getIdentity();
    } catch {
      return Response.json({ error: "Treasury authentication required" }, { status: 401 });
    }

    if (!identity?.email) {
      return Response.json({ error: "Treasury identity unavailable" }, { status: 401 });
    }

    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/api/")) {
      const allowed = [
        "/api/treasury/session",
        "/api/ai/execute",
        "/api/ai/tasks"
      ];
      if (!allowed.includes(pathname)) {
        return Response.json({ error: "Not found" }, { status: 404 });
      }

      const headers = new Headers(request.headers);
      headers.set("x-genora-access-email", identity.email);
      return env.API.fetch(new Request(request, { headers }));
    }

    return env.ASSETS.fetch(request);
  }
} satisfies ExportedHandler<Env>;
