/**
 * Build-time prerender for madeby-mid.com.
 *
 * 1. Fetches the live CMS content (falls back to the in-code defaults if the
 *    API is unreachable, so a build never fails because the backend is asleep).
 * 2. Renders every public route with React on the server and writes static HTML
 *    (dist/about.html, dist/careers/<slug>.html, ...) with per-page <head> tags,
 *    JSON-LD and the data needed for clean hydration.
 * 3. Writes dist/404.html, dist/spa.html (client-only shell for admin routes),
 *    dist/sitemap.xml and dist/llms-full.txt from the same content.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://madeby-mid.com';
const API = (process.env.PRERENDER_API_BASE || 'https://midtech-xe4j.onrender.com/api/v1').replace(/\/+$/, '');
const builtAt = Date.now();
const today = new Date(builtAt).toISOString().slice(0, 10);

const { render, HOME_FAQ, seo } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

async function getJson(endpoint, attempts = 3) {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(`${API}${endpoint}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'madeby-mid-prerender/1.0' },
        signal: AbortSignal.timeout(60000),
      });
      if (res.ok) return await res.json();
      console.warn(`[prerender] ${endpoint} -> HTTP ${res.status} (attempt ${i})`);
    } catch (err) {
      console.warn(`[prerender] ${endpoint} failed (attempt ${i}): ${err.message}`);
    }
  }
  console.warn(`[prerender] ${endpoint}: using in-code defaults`);
  return undefined;
}

// ---- 1. Content -----------------------------------------------------------
const [homepage, about, services, products, contact, careersPage, jobs, sectionStyles, settings] = await Promise.all([
  getJson('/homepage'),
  getJson('/pages/about'),
  getJson('/pages/services'),
  getJson('/pages/products'),
  getJson('/pages/contact'),
  getJson('/pages/careers'),
  getJson('/careers'),
  getJson('/pages/section-styles'),
  getJson('/pages/settings'),
]);

const publishedJobs = Array.isArray(jobs) ? jobs.filter((j) => j && j.slug && j.is_published !== false) : [];
const jobDetails = await Promise.all(publishedJobs.map((j) => getJson(`/careers/${encodeURIComponent(j.slug)}`, 2)));

const shared = [[['section-styles'], sectionStyles]];
const routes = [
  { path: '/', file: 'index.html', queries: [[['homepage'], homepage]], updated: homepage?.updated_at, priority: '1.0' },
  { path: '/about', file: 'about.html', queries: [[['page-about'], about]], updated: about?.updated_at, priority: '0.8' },
  { path: '/services', file: 'services.html', queries: [[['page-services'], services]], updated: services?.updated_at, priority: '0.9' },
  { path: '/products', file: 'products.html', queries: [[['page-products'], products]], updated: products?.updated_at, priority: '0.9' },
  { path: '/careers', file: 'careers.html', queries: [[['page-careers'], careersPage], [['careers'], jobs]], updated: careersPage?.updated_at, priority: '0.6' },
  { path: '/contact', file: 'contact.html', queries: [[['page-contact'], contact]], updated: contact?.updated_at, priority: '0.8' },
  ...publishedJobs.map((j, i) => ({
    path: `/careers/${j.slug}`,
    file: `careers/${j.slug}.html`,
    queries: [[['career', j.slug], jobDetails[i]]],
    updated: jobDetails[i]?.updated_at || j.updated_at || j.created_at,
    priority: '0.5',
    skip: !jobDetails[i],
  })),
];

// ---- 2. Render ------------------------------------------------------------
// The client build's index.html is the template; keep a copy so the script can be re-run.
const hasMarkers = (t) => t.includes('<!--seo-head-start-->') && t.includes('<!--app-html-->');
const templateCopy = path.join(root, 'dist-ssr', 'template.html');
let template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (hasMarkers(template)) fs.writeFileSync(templateCopy, template);
else if (fs.existsSync(templateCopy)) template = fs.readFileSync(templateCopy, 'utf8');
if (!hasMarkers(template)) throw new Error('index.html template is missing the prerender markers');

const LS = new RegExp(String.fromCharCode(0x2028), 'g');
const PS = new RegExp(String.fromCharCode(0x2029), 'g');
const safeJson = (v) =>
  JSON.stringify(v).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029');

function page({ head, html, data }) {
  return template
    .replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, head)
    .replace('<!--app-html-->', html)
    .replace('<!--app-data-->', data ? `<script>window.__PRERENDER_DATA__=${safeJson(data)}</script>` : '');
}

const written = [];
const textByPath = {};

function htmlToText(html) {
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, html])[1];
  return main
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '')
    .replace(/<h1[^>]*>/g, '\n# ')
    .replace(/<h2[^>]*>/g, '\n\n## ')
    .replace(/<h3[^>]*>/g, '\n\n### ')
    .replace(/<\/h[1-3]>/g, '\n')
    .replace(/<li[^>]*>/g, '\n- ')
    .replace(/<\/(p|div|section|dd|li)>/g, '\n')
    .replace(/<dt[^>]*>/g, '\n- ')
    .replace(/<\/dt>/g, ': ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n /g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

for (const r of routes) {
  if (r.skip) continue;
  const data = { builtAt, queries: [...shared, ...r.queries].filter(([, v]) => v !== undefined && v !== null), settings: settings || null };
  const out = await render(r.path, data);
  const h1Count = (out.html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) throw new Error(`${r.path}: expected exactly one <h1>, found ${h1Count}`);
  const target = path.join(dist, r.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, page({ head: out.head, html: out.html, data }));
  if (!out.noindex) written.push(r);
  textByPath[r.path] = htmlToText(out.html);
  console.log(`[prerender] ${r.path} -> dist/${r.file}${out.noindex ? ' (noindex)' : ''}`);
}

// 404 page (served by the worker with a real 404 status)
{
  const data = { builtAt, queries: shared.filter(([, v]) => v), settings: settings || null };
  const out = await render('/404', data);
  fs.writeFileSync(path.join(dist, '404.html'), page({ head: out.head, html: out.html, data }));
  console.log('[prerender] /404 -> dist/404.html');
}

// Client-only shell for /admin/* and job pages created after the last build.
fs.writeFileSync(
  path.join(dist, 'spa.html'),
  template.replace(/<!--seo-head-start-->|<!--seo-head-end-->/g, '').replace('<!--app-html-->', '').replace('<!--app-data-->', ''),
);

// ---- 3. Sitemap -----------------------------------------------------------
const lastmod = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : today;
};
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written
  .map((r) => `  <url>\n    <loc>${r.path === '/' ? `${SITE}/` : `${SITE}${r.path}`}</loc>\n    <lastmod>${lastmod(r.updated)}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`)
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
console.log(`[prerender] sitemap.xml with ${written.length} URLs`);

// ---- 4. llms-full.txt -----------------------------------------------------
const titles = { '/': 'Home', '/about': 'About', '/services': 'Services', '/products': 'Products (TripO)', '/careers': 'Careers', '/contact': 'Contact' };
const full = [
  `# ${seo.LEGAL_NAME} — full site content`,
  '',
  `> ${seo.ORG_DESCRIPTION}`,
  '',
  `Generated from the live pages of ${SITE}/ on ${today}. Summary: ${SITE}/llms.txt`,
  '',
  '## Company facts',
  `- Legal name: ${seo.LEGAL_NAME}`,
  `- Also known as: ${seo.ALT_NAMES.join(', ')}`,
  `- Location: ${seo.locationLine()}`,
  `- Email: ${seo.CONTACT_EMAIL}`,
  `- Website: ${SITE}/`,
  `- Product: TripO (${seo.TRIPO_URL})`,
  `- Not related to: 3D-MID (molded interconnect devices), MediaTek, or "mid-tech" assistive technology`,
  '',
  '## Frequently asked questions',
  ...HOME_FAQ.flatMap((f) => [`### ${f.q}`, f.a, '']),
  ...written.flatMap((r) => [
    `---`,
    '',
    `## Page: ${titles[r.path] || r.path} (${r.path === '/' ? `${SITE}/` : `${SITE}${r.path}`})`,
    '',
    // Demote page headings one level so they nest under the page title.
    textByPath[r.path].replace(/^(#{1,5}) /gm, '#$1 ').replace(/^### Frequently Asked Questions[\s\S]*$/m, '').trim(),
    '',
  ]),
].join('\n');
fs.writeFileSync(path.join(dist, 'llms-full.txt'), full);
console.log('[prerender] llms-full.txt written');
