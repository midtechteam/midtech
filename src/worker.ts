export interface Env {
  ASSETS: Fetcher;
  BACKEND_API_URL?: string;
  SUPABASE_URL?: string;
  [key: string]: any;
}

const CANONICAL_HOST = "madeby-mid.com";

/** Response headers that help security and caching without changing page behaviour. */
function withSiteHeaders(res: Response, url: URL, opts: { status?: number; noindex?: boolean } = {}): Response {
  const headers = new Headers(res.headers);
  const path = url.pathname;
  const type = headers.get("content-type") || "";

  if (url.hostname === CANONICAL_HOST) {
    headers.set("Strict-Transport-Security", "max-age=31536000");
  }
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");

  if (type.includes("text/html")) {
    // Revalidate HTML so browsers always get the latest bundle and meta tags
    headers.set("Cache-Control", "no-cache, must-revalidate");
  } else if (path.startsWith("/assets/")) {
    // Vite emits content-hashed file names here, so they can be cached forever.
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (/\.(txt|xml|webmanifest)$/.test(path)) {
    headers.set("Cache-Control", "public, max-age=3600");
  } else if (res.status === 200) {
    headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
  }

  // Keep preview hosts (workers.dev, pages.dev) and private routes out of the index.
  if (opts.noindex || /\.(workers|pages)\.dev$/.test(url.hostname)) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return new Response(res.body, {
    status: opts.status ?? res.status,
    statusText: opts.status === 404 ? "Not Found" : res.statusText,
    headers,
  });
}

/** Fetch a built file by its clean path (e.g. "/spa" -> spa.html) without conditional headers. */
function fetchAsset(env: Env, url: URL, cleanPath: string): Promise<Response> {
  return env.ASSETS.fetch(new Request(new URL(cleanPath, url.origin).toString(), { method: "GET" }));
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

    // 0. One canonical origin: https://madeby-mid.com (single 301 from http / www)
    if (url.hostname === `www.${CANONICAL_HOST}` || (url.hostname === CANONICAL_HOST && url.protocol === "http:")) {
      url.hostname = CANONICAL_HOST;
      url.protocol = "https:";
      url.port = "";
      if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "") || "/";
      return Response.redirect(url.toString(), 301);
    }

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

    // 3. Pages and static assets
    const path = url.pathname;

    // 3a. Trailing-slash and *.html duplicates -> one 301 to the clean URL
    if (path.length > 1 && path.endsWith("/")) {
      url.pathname = path.replace(/\/+$/, "") || "/";
      return Response.redirect(url.toString(), 301);
    }
    if (path.endsWith(".html")) {
      url.pathname = path === "/index.html" ? "/" : path.slice(0, -5);
      return Response.redirect(url.toString(), 301);
    }

    // 3b. Admin is a client-only app: serve the SPA shell, never index it
    if (path === "/admin" || path.startsWith("/admin/")) {
      return withSiteHeaders(await fetchAsset(env, url, "/spa"), url, { status: 200, noindex: true });
    }

    // 3c. Prerendered pages (about.html, careers/<slug>.html, ...) and static files
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return withSiteHeaders(assetResponse, url);
    }

    // 3d. Job pages published after the last build: let the client app render them
    if (/^\/careers\/[^/]+$/.test(path)) {
      return withSiteHeaders(await fetchAsset(env, url, "/spa"), url, { status: 200 });
    }

    // 3e. Everything else is a real 404 (no soft 404s)
    return withSiteHeaders(await fetchAsset(env, url, "/404"), url, { status: 404 });
  },
};
