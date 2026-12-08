import type { QueryClient } from '@tanstack/react-query';

/**
 * CMS data captured at build time and embedded in each prerendered page as
 * window.__PRERENDER_DATA__. Seeding React Query with it makes the first client
 * render match the server HTML (clean hydration); queries are marked stale so
 * they refetch the latest CMS content right after load, exactly as before.
 */
export interface PrerenderData {
  builtAt: number;
  queries: Array<[unknown[], unknown]>;
  settings?: { social_links?: Record<string, string> } | null;
}

declare global {
  interface Window {
    __PRERENDER_DATA__?: PrerenderData;
  }
}

let serverData: PrerenderData | undefined;

export function setServerPrerenderData(data: PrerenderData | undefined) {
  serverData = data;
}

export function getPrerenderData(): PrerenderData | undefined {
  if (typeof window === 'undefined') return serverData;
  return window.__PRERENDER_DATA__;
}

export function seedQueryClient(client: QueryClient, data: PrerenderData | undefined) {
  if (!data) return;
  for (const [key, value] of data.queries) {
    if (value !== undefined && value !== null) {
      client.setQueryData(key, value, { updatedAt: data.builtAt });
    }
  }
}
