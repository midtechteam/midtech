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

      // If Render backend is waking up from cold sleep (returns 502/503/504), retry with backoff
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        for (const delay of [2500, 4000, 6000, 8000, 10000]) {
          await new Promise((r) => setTimeout(r, delay));
          res = await fetch(makeRequest());
          if (res.status !== 502 && res.status !== 503 && res.status !== 504) {
            break;
          }
        }
      }

      // Ensure dynamic API responses are never served from browser or CDN cache
      if (url.pathname.startsWith("/api/")) {
        const responseHeaders = new Headers(res.headers);
        responseHeaders.set("Cache-Control", "no-cache, no-store, must-revalidate");
        responseHeaders.set("Pragma", "no-cache");
        responseHeaders.set("Expires", "0");
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers: responseHeaders,
        });
      }

      // Ensure uploaded assets are revalidated so updated images are not cached stale
      if (url.pathname.startsWith("/uploads/")) {
        const uploadHeaders = new Headers(res.headers);
        uploadHeaders.set("Cache-Control", "public, max-age=0, must-revalidate");
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers: uploadHeaders,
        });
      }

      return res;
    }

    // 2. Serve static frontend assets with SPA routing
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("content-type") || "";
    // Revalidate HTML so browsers always get the latest bundle and meta tags
    if (contentType.includes("text/html")) {
      const htmlHeaders = new Headers(assetResponse.headers);
      htmlHeaders.set("Cache-Control", "no-cache, must-revalidate");
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: htmlHeaders,
      });
    }

    return assetResponse;
  },
};
