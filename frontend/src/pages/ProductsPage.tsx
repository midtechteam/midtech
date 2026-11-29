import { ExternalLink, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { ProductsPageData } from '../types';

const defaultProductsData: ProductsPageData = {
  header: {
    eyebrow: 'Our Products',
    title: 'Products Built for People',
    description:
      'At MID Technology, we build digital platforms that make a real difference. Our product ecosystem is centered around connecting people, places and possibilities.',
  },
  products: [
    {
      id: 'tripo-001',
      name: 'TripO',
      slug: 'tripo',
      tagline: 'Travel, Redefined.',
      description:
        'TripO is a product of MID Technology Private Limited — an innovative travel platform designed to connect people with extraordinary travel experiences. TripO makes discovering, planning, and booking travel seamless and enjoyable.',
      features: [
        'Discover unique travel destinations',
        'Seamless trip planning and booking',
        'Personalized recommendations',
        'Community-driven travel insights',
        'Real-time travel information',
      ],
      url: 'https://tripoapp.in/',
      image_url: undefined,
      image_fit: 'contain',
      badge: 'A MID Technology Product',
      is_published: true,
    },
  ],
};

export default function ProductsPage() {
  const { data: pageData, isLoading } = useQuery<ProductsPageData>({
    queryKey: ['page-products'],
    queryFn: async () => {
      const data = await apiFetch<ProductsPageData>('/pages/products');
      setCachedData('page-products', data);
      return data;
    },
    initialData: () => getCachedData<ProductsPageData>('page-products'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
  });

  const { getSectionStyle, getSectionBgStyle, getTypographyStyle } = useSectionStyles();

  if (isLoading && !pageData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#0153bf] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const content = (pageData && Array.isArray(pageData.products)) ? pageData : defaultProductsData;
  const publishedProducts = (content.products || []).filter((p) => p.is_published !== false);

  const headerStyle = getSectionStyle('products', 'header');
  const productsListStyle = getSectionStyle('products', 'products-list');

  const productsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://madeby-mid.com/products#webpage",
        "url": "https://madeby-mid.com/products",
        "name": "Our Products | MID Technology Private Limited",
        "description": "Explore digital platforms engineered by MID Technology, including TripO, an innovative travel app platform redefining travel discovery and planning.",
        "isPartOf": {
          "@id": "https://madeby-mid.com/#website"
        }
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://tripoapp.in/#app",
        "name": "TripO",
        "applicationCategory": "TravelApplication",
        "operatingSystem": "Web, iOS, Android",
        "url": "https://tripoapp.in/",
        "description": "TripO is a product of MID Technology Private Limited — an innovative travel platform designed to connect people with extraordinary travel experiences. TripO makes discovering, planning, and booking travel seamless and enjoyable.",
        "creator": {
          "@type": "Organization",
          "name": "MID TECHNOLOGY PRIVATE LIMITED",
          "url": "https://madeby-mid.com/"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://madeby-mid.com/products#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://madeby-mid.com/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Products",
            "item": "https://madeby-mid.com/products"
          }
        ]
      }
    ]
  };

  return (
    <>
      <SEOHead
        title="Our Products | MID Technology Private Limited"
        description="Explore digital platforms engineered by MID Technology, including TripO, an innovative travel app platform redefining travel discovery and planning."
        canonicalUrl="https://madeby-mid.com/products"
        schema={productsSchema}
      />
      {/* Page Header */}
      <section
        className="bg-gradient-to-b from-blue-50/50 to-white py-16 lg:py-24"
        style={getSectionBgStyle(headerStyle)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p
              className="text-sm font-semibold tracking-[0.2em] uppercase text-mid-blue mb-4"
              style={getTypographyStyle(headerStyle?.typography?.subheading)}
            >
              {content.header.eyebrow}
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-mid-navy mb-6"
              style={getTypographyStyle(headerStyle?.typography?.heading)}
            >
              {content.header.title}
            </h1>
            <p
              className="text-lg text-slate-600 leading-relaxed"
              style={getTypographyStyle(headerStyle?.typography?.body)}
            >
              {content.header.description}
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(productsListStyle)}
        aria-label="Product listings"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {publishedProducts.map((product) => (
            <div
              key={product.id || product.name}
              className="rounded-3xl border border-gray-100 overflow-hidden bg-white shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Product info */}
                <div className="p-8 lg:p-12">
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-mid-blue text-xs font-semibold mb-6"
                    style={getTypographyStyle(productsListStyle?.typography?.supporting)}
                  >
                    {product.badge || 'A MID Technology Product'}
                  </div>
                  <h2
                    className="text-3xl sm:text-4xl font-extrabold text-mid-navy mb-3"
                    style={getTypographyStyle(productsListStyle?.typography?.heading)}
                  >
                    {product.name}
                  </h2>
                  <p
                    className="text-lg text-mid-blue font-medium mb-6"
                    style={getTypographyStyle(productsListStyle?.typography?.subheading)}
                  >
                    {product.tagline}
                  </p>
                  <p
                    className="text-slate-600 leading-relaxed mb-8"
                    style={getTypographyStyle(productsListStyle?.typography?.body)}
                  >
                    {product.description}
                  </p>

                  {product.features && product.features.length > 0 && (
                    <>
                      <h3
                        className="text-sm font-semibold text-mid-navy uppercase tracking-wider mb-4"
                        style={getTypographyStyle(productsListStyle?.typography?.subheading)}
                      >
                        Key Features
                      </h3>
                      <ul className="space-y-3 mb-8">
                        {product.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <ArrowRight className="w-4 h-4 text-mid-blue shrink-0 mt-0.5" />
                            <span
                              className="text-sm text-slate-600"
                              style={getTypographyStyle(productsListStyle?.typography?.supporting)}
                            >
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {product.url && (
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                      style={{
                        backgroundColor: productsListStyle?.typography?.button?.color,
                        fontSize: productsListStyle?.typography?.button?.size,
                      }}
                    >
                      Visit {product.name}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {/* Product visual */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 flex items-center justify-center p-12">
                  {product.image_url ? (
                    <div
                      className={`max-w-md w-full h-72 sm:h-80 rounded-2xl overflow-hidden shadow-lg bg-white flex items-center justify-center relative ${
                        (product.image_fit || 'contain') === 'cover' || (product.image_fit || 'contain') === 'fill'
                          ? ''
                          : 'p-4'
                      }`}
                    >
                      <img
                        src={product.image_url}
                        alt={`${product.name} - Product by MID Technology`}
                        className={
                          (product.image_fit || 'contain') === 'cover'
                            ? 'w-full h-full object-cover'
                            : (product.image_fit || 'contain') === 'fill'
                            ? 'w-full h-full object-fill'
                            : (product.image_fit || 'contain') === 'original'
                            ? 'max-w-full max-h-full w-auto h-auto object-scale-down'
                            : 'w-full h-full object-contain'
                        }
                      />
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                        <span className="text-3xl font-black text-mid-blue">
                          {product.name.charAt(0)}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-mid-navy">{product.name}</p>
                      <p className="text-sm text-slate-500 mt-1">by MID Technology</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
