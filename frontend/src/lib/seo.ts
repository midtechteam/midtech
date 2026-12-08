/**
 * Single source of truth for brand/entity facts used in meta tags, JSON-LD,
 * the footer NAP line, llms.txt and the FAQ. Every value here must come from
 * the live site or from the company. Do not add unverified facts.
 */

export const SITE_URL = 'https://madeby-mid.com';
export const LEGAL_NAME = 'MID Technology Private Limited';
export const ALT_NAMES = ['MID Technologies', 'MID Tech', 'MID Technology'];
export const CONTACT_EMAIL = 'contact@midtechnology.com';
export const COUNTRY_NAME = 'India';
export const COUNTRY_CODE = 'IN';
export const TRIPO_URL = 'https://tripoapp.in/';

// TODO(seo): add the registered office (street, city, state, PIN) once confirmed.
// When set, it is rendered in the footer, the contact page and the schema below.
export const ADDRESS: {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
} = {};

// TODO(seo): add the public phone number in E.164 format (e.g. "+91-XXXXXXXXXX").
export const PHONE: string | undefined = undefined;

// TODO(seo): add the incorporation date (YYYY-MM-DD) from the MCA record.
export const FOUNDING_DATE: string | undefined = undefined;

// TODO(seo): add CIN / GSTIN for the footer when you want them shown.
export const CIN: string | undefined = undefined;

// TODO(seo): list only real, live profile URLs (LinkedIn company page,
// Instagram, X, Facebook, GitHub org, YouTube, Google Business Profile).
// Never add a generic domain like https://linkedin.com.
export const SAME_AS: string[] = [];

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const TRIPO_ID = `${SITE_URL}/products#tripo`;
export const LOGO_URL = `${SITE_URL}/web-app-manifest-512x512.png`;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT = 'MID Technology Private Limited logo';

export const ORG_DESCRIPTION =
  'MID Technology Private Limited is an Indian technology company that builds digital products and delivers software, web and mobile app development, AI and automation services for businesses. It is the company behind the TripO travel platform.';

export const SERVICES = [
  { id: 'software-development', name: 'Software Development', description: 'Custom software solutions built with modern technologies, designed for scalability and performance.' },
  { id: 'web-mobile-apps', name: 'Web & Mobile Application Development', description: 'Responsive web and native mobile applications that deliver exceptional user experiences across all devices.' },
  { id: 'ai-solutions', name: 'AI Solutions', description: 'Intelligent solutions powered by artificial intelligence and machine learning to automate processes and drive insights.' },
  { id: 'automation', name: 'Automation', description: 'Intelligent automation solutions that reduce manual work and increase efficiency.' },
  { id: 'product-engineering', name: 'Product Engineering', description: 'End-to-end product development from concept to launch, with a focus on user-centered design and agile delivery.' },
  { id: 'digital-platforms', name: 'Digital Platforms', description: 'Digital platforms that connect users, enable transactions, and create network effects.' },
];

export function hasAddress(): boolean {
  return Boolean(ADDRESS.streetAddress || ADDRESS.addressLocality);
}

/** Human-readable location line, e.g. "Chennai, Tamil Nadu, India" or "India". */
export function locationLine(): string {
  return [ADDRESS.streetAddress, ADDRESS.addressLocality, ADDRESS.addressRegion, ADDRESS.postalCode, COUNTRY_NAME]
    .filter(Boolean)
    .join(', ');
}

export function mapsUrl(): string | undefined {
  if (!hasAddress()) return undefined;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${LEGAL_NAME}, ${locationLine()}`)}`;
}

type Node = Record<string, unknown>;

function organizationNode(): Node {
  const node: Node = {
    '@type': 'Corporation',
    '@id': ORG_ID,
    name: LEGAL_NAME,
    legalName: LEGAL_NAME,
    alternateName: ALT_NAMES,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: LOGO_URL,
      width: 512,
      height: 512,
      caption: `${LEGAL_NAME} logo`,
    },
    image: { '@id': `${SITE_URL}/#logo` },
    description: ORG_DESCRIPTION,
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      ...ADDRESS,
      addressCountry: COUNTRY_CODE,
    },
    areaServed: { '@type': 'Country', name: COUNTRY_NAME },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      ...(PHONE ? { telephone: PHONE } : {}),
      areaServed: COUNTRY_CODE,
      availableLanguage: ['en'],
    },
    knowsAbout: [
      'Software development',
      'Web application development',
      'Mobile app development',
      'Digital platforms',
      'AI solutions',
      'Automation',
      'Product engineering',
      'Travel technology',
    ],
    owns: { '@id': TRIPO_ID },
  };
  if (FOUNDING_DATE) node.foundingDate = FOUNDING_DATE;
  if (CIN) node.identifier = { '@type': 'PropertyValue', propertyID: 'CIN', value: CIN };
  if (SAME_AS.length) node.sameAs = SAME_AS;
  return node;
}

function websiteNode(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: LEGAL_NAME,
    alternateName: 'MID Technologies',
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-IN',
  };
}

export function tripoNode(description?: string): Node {
  return {
    '@type': 'SoftwareApplication',
    '@id': TRIPO_ID,
    name: 'TripO',
    applicationCategory: 'TravelApplication',
    // TODO(seo): add "Android, iOS" once TripO's store listings are live, and an
    // `offers` block (Google needs offers or ratings for the app rich result).
    operatingSystem: 'Web',
    url: TRIPO_URL,
    description:
      description ||
      'TripO is a travel platform by MID Technology Private Limited for discovering destinations, planning trips and booking travel.',
    publisher: { '@id': ORG_ID },
    creator: { '@id': ORG_ID },
  };
}

export function serviceNodes(services: { name: string; description: string; id?: string }[]): Node[] {
  return services.map((s, i) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/services#${s.id || `service-${i + 1}`}`,
    name: s.name,
    serviceType: s.name,
    description: s.description,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: COUNTRY_NAME },
    url: `${SITE_URL}/services`,
  }));
}

export interface PageSchemaInput {
  path: string; // "/" or "/about"
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'FAQPage';
  breadcrumb?: string; // label for the last crumb; omitted on the home page
  extraTypes?: string[];
  nodes?: Node[];
  mainEntity?: Node | Node[];
}

export function canonical(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path.replace(/\/+$/, '')}`;
}

/** Builds one connected @graph: Organization + WebSite + WebPage (+ breadcrumb, extra nodes). */
export function buildGraph(input: PageSchemaInput): Record<string, unknown> {
  const url = canonical(input.path);
  const pageType = input.type || 'WebPage';
  const page: Node = {
    '@type': input.extraTypes ? [pageType, ...input.extraTypes] : pageType,
    '@id': `${url}#webpage`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    primaryImageOfPage: { '@id': `${SITE_URL}/#logo` },
  };
  const graph: Node[] = [organizationNode(), websiteNode(), page];
  if (input.breadcrumb && input.path !== '/') {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    const segments = input.path.split('/').filter(Boolean);
    const items: Node[] = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }];
    if (segments.length > 1 && segments[0] === 'careers') {
      items.push({ '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE_URL}/careers` });
    }
    items.push({ '@type': 'ListItem', position: items.length + 1, name: input.breadcrumb, item: url });
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: items });
  }
  if (input.mainEntity) page.mainEntity = input.mainEntity;
  if (input.nodes) graph.push(...input.nodes);
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function faqNode(url: string, faqs: { q: string; a: string }[]): Node {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
