/**
 * Build-time prerender entry (not shipped to browsers). scripts/prerender.mjs
 * renders every public route to static HTML so crawlers and answer engines get
 * full headings, text, links and JSON-LD without running JavaScript.
 */
import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Writable } from 'node:stream';
import App from './App';
import { HeadCollectorContext, renderHeadTags, type HeadCollector } from './components/SEOHead';
import { seedQueryClient, setServerPrerenderData, type PrerenderData } from './lib/prerender-data';

export { HOME_FAQ } from './lib/faq';
export * as seo from './lib/seo';

export interface RenderResult {
  html: string;
  head: string;
  noindex: boolean;
}

export function render(url: string, data: PrerenderData): Promise<RenderResult> {
  setServerPrerenderData(data);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false, enabled: false } },
  });
  seedQueryClient(queryClient, data);
  const collector: HeadCollector = {};

  const tree = (
    <React.StrictMode>
      <HeadCollectorContext.Provider value={collector}>
        <QueryClientProvider client={queryClient}>
          <StaticRouter location={url}>
            <App />
          </StaticRouter>
        </QueryClientProvider>
      </HeadCollectorContext.Provider>
    </React.StrictMode>
  );

  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, cb) {
        html += chunk.toString();
        cb();
      },
      final(cb) {
        resolve({ html, head: renderHeadTags(collector.props), noindex: Boolean(collector.props?.noindex) });
        cb();
      },
    });
    const stream = renderToPipeableStream(tree, {
      // Wait for lazy routes and Suspense so the output is complete HTML.
      onAllReady() {
        stream.pipe(sink);
      },
      onShellError: reject,
      onError(err) {
        reject(err);
      },
    });
  });
}
