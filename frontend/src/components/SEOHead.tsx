import { useEffect } from 'react';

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
}

const DEFAULT_TITLE = 'MID Technology Private Limited | Building Technology for People, Travel & Beyond';
const DEFAULT_DESCRIPTION =
  'MID Technology Private Limited is a product-focused technology company building innovative digital platforms that connect people, places and possibilities. Creators of the TripO travel platform.';
const DEFAULT_CANONICAL = 'https://madeby-mid.com/';
const DEFAULT_IMAGE = 'https://madeby-mid.com/Modern_Navy_MiD_Logo_with_Arrow-removebg-preview.png';
const DEFAULT_IMAGE_ALT = 'MID Technology Private Limited Logo';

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

export function SEOHead({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalUrl = DEFAULT_CANONICAL,
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  ogImageAlt = DEFAULT_IMAGE_ALT,
  noindex = false,
  nofollow = false,
  schema,
}: SEOHeadProps): null {
  useEffect(() => {
    // 1. Update Title
    document.title = title;

    // 2. Update Primary Meta
    setMetaTag('name', 'description', description);

    // 3. Update Robots Directives
    if (noindex) {
      setMetaTag('name', 'robots', nofollow ? 'noindex, nofollow' : 'noindex, follow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    }

    // 4. Update Canonical
    setCanonical(canonicalUrl);

    // 5. Update Open Graph
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:image:alt', ogImageAlt);
    setMetaTag('property', 'og:site_name', 'MID Technology Private Limited');
    setMetaTag('property', 'og:locale', 'en_US');

    // 6. Update Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    setMetaTag('name', 'twitter:image:alt', ogImageAlt);

    // 7. Update Dynamic Schema.org JSON-LD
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

    return () => {
      // Clean up dynamic page schema when unmounting if replaced by next route
    };
  }, [title, description, canonicalUrl, ogType, ogImage, ogImageAlt, noindex, nofollow, schema]);

  return null;
}

export default SEOHead;
