export default {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/health") {
      return Response.json({
        service: "genora-console",
        status: "ok"
      });
    }

    return new Response("Not Found", { status: 404 });
  }
};
