export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith("/api/treasury/")) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    if (pathname === "/api/health" || pathname.startsWith("/api/public/")) {
      return env.API.fetch(request);
    }

    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
} satisfies ExportedHandler<Env>;
