export interface Env {
  ASSETS: Fetcher;
  BACKEND_API_URL?: string;
  [key: string]: any;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // 1. Proxy API requests to live FastAPI backend when BACKEND_API_URL is set
    if (url.pathname.startsWith("/api/") && env.BACKEND_API_URL) {
      const backendBase = env.BACKEND_API_URL.replace(/\/+$/, "");
      const targetUrl = new URL(url.pathname + url.search, backendBase);

      const modifiedRequest = new Request(targetUrl.toString(), {
        method: request.method,
        headers: request.headers,
        body: request.body,
        redirect: "follow",
      });

      return fetch(modifiedRequest);
    }

    // 2. Serve static frontend assets with SPA routing
    return env.ASSETS.fetch(request);
  },
};
