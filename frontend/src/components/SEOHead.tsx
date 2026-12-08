import { createContext, useContext, useEffect } from 'react';
import { LEGAL_NAME, OG_IMAGE_ALT, OG_IMAGE_URL, SITE_URL } from '../lib/seo';

export interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  ogImageAlt?: string;
  noindex?: boolean;
  nofollow?: boolean;
  schema?: Record<string, any> | Array<Record<string, any>>;
  /** LCP image to preload in the server HTML (only one per page). */
  preloadImage?: string;
}

const DEFAULT_TITLE = 'MID Technology Private Limited | Software & App Development';
const DEFAULT_DESCRIPTION =
  'MID Technology Private Limited is an Indian technology company building digital platforms, websites and mobile apps, and the creator of the TripO travel app.';
const DEFAULT_CANONICAL = `${SITE_URL}/`;
const INDEX_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

/** Collects the active page's head props during server prerendering. */
export interface HeadCollector {
  props?: SEOHeadProps;
}
export const HeadCollectorContext = createContext<HeadCollector | null>(null);

function resolve(props: SEOHeadProps) {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    canonicalUrl = DEFAULT_CANONICAL,
    ogType = 'website',
    ogImage = OG_IMAGE_URL,
    ogImageAlt = OG_IMAGE_ALT,
    noindex = false,
    nofollow = false,
  } = props;
  const robots = noindex ? (nofollow ? 'noindex, nofollow' : 'noindex, follow') : INDEX_ROBOTS;
  return { title, description, canonicalUrl, ogType, ogImage, ogImageAlt, robots };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Serialises head tags for the prerendered HTML (used by the build-time prerender). */
export function renderHeadTags(props: SEOHeadProps = {}): string {
  const r = resolve(props);
  const isDefaultOg = r.ogImage === OG_IMAGE_URL;
  const tags = [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<meta name="robots" content="${r.robots}" />`,
    // A noindex page without its own URL (the 404) gets no canonical.
    ...(props.noindex && !props.canonicalUrl ? [] : [`<link rel="canonical" href="${esc(r.canonicalUrl)}" />`]),
    `<meta property="og:type" content="${r.ogType}" />`,
    `<meta property="og:site_name" content="${LEGAL_NAME}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:url" content="${esc(r.canonicalUrl)}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:image" content="${esc(r.ogImage)}" />`,
    ...(isDefaultOg
      ? ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />', '<meta property="og:image:type" content="image/png" />']
      : []),
    `<meta property="og:image:alt" content="${esc(r.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
    `<meta name="twitter:image" content="${esc(r.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${esc(r.ogImageAlt)}" />`,
  ];
  if (props.preloadImage) {
    tags.push(`<link rel="preload" as="image" href="${esc(encodeURI(props.preloadImage))}" fetchpriority="high" />`);
  }
  if (props.schema) {
    // Escape "<" so the JSON can never close the script element.
    const json = JSON.stringify(props.schema).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" id="dynamic-page-jsonld">${json}</script>`);
  }
  return tags.join('\n    ');
}

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string | undefined) {
  if (!content) return;
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(url: string | undefined) {
  if (!url) return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function SEOHead(props: SEOHeadProps): null {
  const collector = useContext(HeadCollectorContext);
  if (collector) {
    // Server prerender: the last SEOHead rendered for the route wins.
    collector.props = props;
  }

  const { title, description, canonicalUrl, ogType, ogImage, ogImageAlt, robots } = resolve(props);
  const { schema } = props;

  useEffect(() => {
    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);
    setCanonical(canonicalUrl);

    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:image:alt', ogImageAlt);
    setMetaTag('property', 'og:site_name', LEGAL_NAME);
    setMetaTag('property', 'og:locale', 'en_IN');

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    setMetaTag('name', 'twitter:image:alt', ogImageAlt);

    const SCRIPT_ID = 'dynamic-page-jsonld';
    let scriptElement = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (schema) {
      if (!scriptElement) {
        scriptElement = document.createElement('script');
        scriptElement.id = SCRIPT_ID;
        scriptElement.type = 'application/ld+json';
        document.head.appendChild(scriptElement);
      }
      scriptElement.textContent = JSON.stringify(schema);
    } else if (scriptElement) {
      scriptElement.remove();
    }
  }, [title, description, canonicalUrl, ogType, ogImage, ogImageAlt, robots, schema]);

  return null;
}

export default SEOHead;
