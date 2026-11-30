export interface Env {
  ASSETS: Fetcher;
  BACKEND_API_URL?: string;
  SUPABASE_URL?: string;
  [key: string]: any;
}

export default {
  // Cloudflare Worker Cron Trigger: Ping Render every 14 minutes to prevent cold sleep
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    if (env.BACKEND_API_URL) {
      const pingUrl = `${env.BACKEND_API_URL.replace(/\/+$/, "")}/api/v1/health`;
      ctx.waitUntil(
        fetch(pingUrl, {
          headers: { "User-Agent": "MID-Tech-KeepAlive/1.0" },
        })
          .then((r) => console.log(`[KeepAlive] Pinged Render backend: ${r.status}`))
          .catch((err) => console.error(`[KeepAlive] Ping failed:`, err))
      );
    }
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // 1. Static and uploaded assets handling (/uploads/*)
    if (url.pathname.startsWith("/uploads/")) {
      // Step A: Check static frontend assets first (fastest, zero-latency CDN)
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status === 200) {
        const uploadHeaders = new Headers(assetRes.headers);
        uploadHeaders.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
        return new Response(assetRes.body, {
          status: 200,
          statusText: "OK",
          headers: uploadHeaders,
        });
      }

      // Step B: Check Supabase Storage public uploads bucket (persistent storage)
      const supabaseBase = env.SUPABASE_URL || "https://jsqggdmkgzuczgkxhskb.supabase.co";
      const supabaseStorageUrl = `${supabaseBase.replace(/\/+$/, "")}/storage/v1/object/public${url.pathname}`;
      try {
        const sbRes = await fetch(supabaseStorageUrl, { method: request.method });
        if (sbRes.status === 200) {
          const uploadHeaders = new Headers(sbRes.headers);
          uploadHeaders.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
          return new Response(sbRes.body, {
            status: 200,
            statusText: "OK",
            headers: uploadHeaders,
          });
        }
      } catch {
        // Fall through to live backend proxy if Supabase lookup fails
      }
    }

    // 2. Proxy API requests (and any un-cached uploads) to live FastAPI backend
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

      let res: Response;
      try {
        res = await fetch(makeRequest());
      } catch {
        // Initial connection error (e.g. Render container waking up)
        res = new Response("Bad Gateway", { status: 502 });
      }

      // If Render backend is waking up from cold sleep (502/503/504), retry with backoff up to ~30s
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        for (const delay of [2000, 3000, 4000, 5000, 5000, 5000]) {
          await new Promise((r) => setTimeout(r, delay));
          try {
            res = await fetch(makeRequest());
            if (res.status !== 502 && res.status !== 503 && res.status !== 504) {
              break;
            }
          } catch {
            // Keep retrying while socket connects during container spin-up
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

      // Ensure uploaded assets are cached appropriately
      if (url.pathname.startsWith("/uploads/")) {
        const uploadHeaders = new Headers(res.headers);
        uploadHeaders.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers: uploadHeaders,
        });
      }

      return res;
    }

    // 3. Serve static frontend assets with SPA routing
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
