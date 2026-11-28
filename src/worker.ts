export interface Env {
  ASSETS: Fetcher;
  BACKEND_API_URL?: string;
  [key: string]: any;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // 1. Proxy API and uploaded asset requests to live FastAPI backend when BACKEND_API_URL is set
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/uploads/")) {
      if (!env.BACKEND_API_URL) {
        return new Response(
          JSON.stringify({ error: "Backend API not configured", message: "BACKEND_API_URL is not set" }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        );
      }

      const backendBase = env.BACKEND_API_URL.replace(/\/+$/, "");
      const targetUrl = new URL(url.pathname + url.search, backendBase);

      const headers = new Headers(request.headers);
      headers.set("host", targetUrl.host);

      const hasBody = request.method !== "GET" && request.method !== "HEAD";
      const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

      const makeRequest = () =>
        new Request(targetUrl.toString(), {
          method: request.method,
          headers,
          body: bodyBuffer,
          redirect: "follow",
        });

      let res = await fetch(makeRequest());

      // If Render backend is waking up from cold sleep (returns 502), retry after 2.5s
      if (res.status === 502) {
        await new Promise((r) => setTimeout(r, 2500));
        res = await fetch(makeRequest());
      }

      return res;
    }

    // 2. Serve static frontend assets with SPA routing
    return env.ASSETS.fetch(request);
  },
};
