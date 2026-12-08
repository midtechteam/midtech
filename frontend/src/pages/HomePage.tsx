import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import NotchedProjectCard from '../components/ui/notched-project-card';
import FeaturesSectionWithHoverEffects from '../components/ui/feature-section-with-hover-effects';
import Testimonial1 from '../components/ui/testimonial-1';
import { DEFAULT_HOMEPAGE_CONTENT } from '../lib/homepage-defaults';
import { useSectionStyles } from '../hooks/useSectionStyles';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import SEOHead from '../components/SEOHead';
import type { HomePageContent } from '../types';
import { HOME_FAQ } from '../lib/faq';
import { buildGraph, faqNode, SITE_URL, TRIPO_URL } from '../lib/seo';

const HOME_TITLE = 'MID Technology Private Limited | Software & App Development';
const HOME_DESCRIPTION =
  'MID Technology Private Limited is an Indian technology company building digital platforms, websites and mobile apps, and the creator of the TripO travel app.';

const homeSchema = buildGraph({
  path: '/',
  name: HOME_TITLE,
  description: HOME_DESCRIPTION,
  nodes: [faqNode(`${SITE_URL}/`, HOME_FAQ)],
});

export default function HomePage() {
  const { data: pageData, isLoading, isError, refetch } = useQuery<HomePageContent>({
    queryKey: ['homepage'],
    queryFn: async () => {
      const data = await apiFetch<HomePageContent>('/homepage');
      setCachedData('homepage', data);
      return data;
    },
    initialData: () => getCachedData<HomePageContent>('homepage'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
  });

  const { getSectionStyle, getSectionBgStyle, getTypographyStyle } = useSectionStyles();
  const [showcaseExpanded, setShowcaseExpanded] = useState(false);

  const heroStyle = getSectionStyle('home', 'hero');
  const content: HomePageContent = (pageData && pageData.hero && pageData.showcase && Array.isArray(pageData.showcase.cards)) ? pageData : DEFAULT_HOMEPAGE_CONTENT;
  const heroBgImage = heroStyle?.background?.image_url || content.hero.background_image || '/Smiling Woman with MID Laptop.png';

  // Preload latest hero background image
  React.useEffect(() => {
    if (heroBgImage) {
      const img = new Image();
      img.src = heroBgImage;
    }
  }, [heroBgImage]);

  if (isLoading && !pageData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#0153bf] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError && !pageData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0a1931] mb-2">Unable to load content</h2>
        <p className="text-slate-500 mb-6 max-w-md">We couldn't load the homepage content. Please check your connection and try again.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center justify-center px-6 py-2.5 bg-[#0153bf] hover:bg-[#0047a6] text-white text-sm font-medium rounded-full shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const renderSection = (sectionKey: string) => {
    switch (sectionKey) {
      case 'hero':
        if (!content.hero.is_visible) return null;
        const heroBgOverride: React.CSSProperties = heroStyle?.background?.is_transparent
          ? { backgroundColor: 'transparent' }
          : heroStyle?.background?.color
          ? { backgroundColor: heroStyle.background.color }
          : {};

        const heroBgStyle: React.CSSProperties = {
          backgroundImage: `url('${encodeURI(heroBgImage)}')`,
          ...heroBgOverride,
        };
        if (heroStyle?.background?.image_size) {
          heroBgStyle.backgroundSize = heroStyle.background.image_size;
        }
        if (heroStyle?.background?.image_position) {
          heroBgStyle.backgroundPosition = heroStyle.background.image_position;
        }
        if (heroStyle?.background?.image_repeat) {
          heroBgStyle.backgroundRepeat = heroStyle.background.image_repeat;
        }
        if (heroStyle?.background?.image_attachment && heroStyle.background.image_attachment !== 'scroll') {
          heroBgStyle.backgroundAttachment = heroStyle.background.image_attachment;
        }

        return (
          <React.Fragment key="hero">

            {/* Redesigned Full-Width Hero Section */}
            <section
              className="relative w-full overflow-hidden bg-[#061425] bg-no-repeat bg-cover bg-[80%_center] sm:bg-[80%_center] md:bg-right xl:bg-center"
              style={heroBgStyle}
              aria-label="Hero"
            >
              {/* Subtle dark gradient overlay ensuring accessible text contrast on the left while preserving the woman with laptop on the right */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#061425]/95 via-[#061425]/75 to-transparent md:from-[#061425]/90 md:via-[#061425]/50 md:to-transparent pointer-events-none md:w-3/5 lg:w-1/2"
                aria-hidden="true"
              />

              <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 sm:pt-16 md:pt-20 lg:pt-24 xl:pt-28 pb-20 sm:pb-24 md:pb-32 lg:pb-36 xl:pb-40">
                <div className="max-w-[640px] flex flex-col justify-center">
                  {/* Eyebrow */}
                  <p
                    className="text-[12px] sm:text-[13px] font-semibold tracking-[0.24em] uppercase text-blue-400 mb-4 sm:mb-6"
                    style={{
                      color: heroStyle?.typography?.subheading?.color,
                      fontSize: heroStyle?.typography?.subheading?.size,
                    }}
                  >
                    {content.hero.eyebrow}
                  </p>

                  {/* Headline */}
                  <h1 className="mb-6 tracking-tight">
                    <span className="sr-only">MID Technology Private Limited: software, web and app development. </span>
                    <span
                      className="block text-[32px] sm:text-[40px] md:text-[48px] lg:text-[54px] xl:text-[58px] font-extrabold text-white leading-[1.12]"
                      style={{
                        color: heroStyle?.typography?.heading?.color,
                        fontSize: heroStyle?.typography?.heading?.size,
                      }}
                    >
                      {content.hero.headline_line1}
                    </span>
                    {' '}
                    <span
                      className="block text-[32px] sm:text-[40px] md:text-[48px] lg:text-[54px] xl:text-[58px] font-extrabold text-blue-400 leading-[1.12]"
                      style={{
                        color: heroStyle?.typography?.heading?.color || undefined,
                        fontSize: heroStyle?.typography?.heading?.size,
                      }}
                    >
                      {content.hero.headline_line2}
                    </span>
                  </h1>

                  {/* Supporting Paragraph */}
                  <p
                    className="text-[16px] sm:text-[17px] text-slate-300 leading-[1.65] max-w-[520px] mb-8 sm:mb-10 font-normal"
                    style={{
                      color: heroStyle?.typography?.body?.color,
                      fontSize: heroStyle?.typography?.body?.size,
                    }}
                  >
                    {content.hero.description}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      to={content.hero.primary_cta_link}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#0153bf] hover:bg-[#0047a6] text-white text-[15px] font-medium rounded-full shadow-sm hover:shadow transition-all duration-200"
                      style={{
                        backgroundColor: heroStyle?.typography?.button?.color,
                        fontSize: heroStyle?.typography?.button?.size,
                      }}
                    >
                      {content.hero.primary_cta_text}
                      <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                    </Link>
                    <Link
                      to={content.hero.secondary_cta_link}
                      className="inline-flex items-center justify-center px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/30 hover:border-white/60 text-[15px] font-medium rounded-full transition-all duration-200 backdrop-blur-xs"
                      style={{
                        fontSize: heroStyle?.typography?.button?.size,
                      }}
                    >
                      {content.hero.secondary_cta_text}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Organic Wave Cut - Smooth Asymmetrical Bottom Edge */}
              <div
                className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none z-10"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 1440 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="relative block w-full h-12 sm:h-16 md:h-20 lg:h-24 xl:h-28"
                  preserveAspectRatio="none"
                >
                  {/* Base opaque layer to mask hero background image */}
                  <path
                    d="M 0 120 L 0 72 C 280 84, 520 76, 780 48 C 1040 20, 1260 12, 1440 28 L 1440 120 Z"
                    fill="#ffffff"
                  />
                  {/* Subtle slate tint to match the following showcase section background (bg-[#f8fafc]/50) */}
                  <path
                    d="M 0 120 L 0 72 C 280 84, 520 76, 780 48 C 1040 20, 1260 12, 1440 28 L 1440 120 Z"
                    fill="#f8fafc"
                    fillOpacity="0.5"
                  />
                  {/* Delicate corporate brand blue contour accentuating the organic wave curve */}
                  <path
                    d="M 0 72 C 280 84, 520 76, 780 48 C 1040 20, 1260 12, 1440 28"
                    stroke="#2563eb"
                    strokeWidth="1.25"
                    strokeOpacity="0.2"
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                  />
                </svg>
              </div>
            </section>

            {/* Entity summary written to be quoted verbatim by search and answer engines */}
            <section className="pt-12 sm:pt-14 bg-[#f8fafc]/50" aria-labelledby="what-is-mid">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                <div className="max-w-3xl mx-auto text-center">
                  <h2
                    id="what-is-mid"
                    className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0a1931] mb-5 tracking-tight"
                  >
                    What is MID Technology Private Limited?
                  </h2>
                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                    MID Technology Private Limited (also known as MID Technologies) is a technology company in India
                    that builds digital products and delivers software, web and mobile app development, AI and
                    automation services for businesses. It is the company behind{' '}
                    <a href={TRIPO_URL} target="_blank" rel="noopener" className="text-[#0153bf] font-medium hover:underline">
                      TripO
                    </a>
                    , a travel platform for discovering, planning and booking trips.
                  </p>
                </div>
              </div>
            </section>
          </React.Fragment>
        );

      case 'showcase':
        if (!content.showcase.is_visible) return null;
        const showcaseStyle = getSectionStyle('home', 'showcase');
        const visibleShowcaseCards = (content.showcase?.cards || []).filter(
          (card) => card.is_visible !== false
        );
        return (
          <section
            key="showcase"
            className="py-16 sm:py-20 lg:py-24 bg-[#f8fafc]/50"
            style={getSectionBgStyle(showcaseStyle)}
            aria-label="Company Overview"
          >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
              {/* Section Header */}
              <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0a1931] mb-5 tracking-tight"
                  style={getTypographyStyle(showcaseStyle?.typography?.heading)}
                >
                  {content.showcase.heading}
                </h2>
                <p
                  className="text-slate-600 text-base sm:text-lg leading-relaxed"
                  style={getTypographyStyle(showcaseStyle?.typography?.body)}
                >
                  {content.showcase.description}
                </p>
              </div>

              {/* Notched Project Cards - Single column on mobile, 3-col on desktop */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {visibleShowcaseCards.map((card, index) => {
                  const isHiddenOnMobile = !showcaseExpanded && index >= 3;
                  return (
                    <div
                      key={card.id}
                      className={cn(
                        "h-full",
                        isHiddenOnMobile ? "hidden md:block" : "block"
                      )}
                    >
                      <NotchedProjectCard
                        imageSrc={card.image}
                        imageAlt={card.image_alt}
                        title={card.title}
                        description={card.description}
                        badge={card.badge}
                        tags={card.tags}
                        href={card.link}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Mobile View More / Show Less Button */}
              {visibleShowcaseCards.length > 3 && (
                <div className="mt-8 flex justify-center md:hidden">
                  <button
                    type="button"
                    onClick={() => setShowcaseExpanded(!showcaseExpanded)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#0153bf] bg-white hover:bg-blue-50/80 border border-slate-200/80 shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] active:scale-95"
                    aria-expanded={showcaseExpanded}
                  >
                    <span>{showcaseExpanded ? "Show Less" : "View More"}</span>
                    {showcaseExpanded ? (
                      <ChevronUp className="w-4 h-4 stroke-[2.2]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 stroke-[2.2]" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </section>
        );

      case 'capabilities':
        const capabilitiesStyle = getSectionStyle('home', 'capabilities');
        return (
          <FeaturesSectionWithHoverEffects
            key="capabilities"
            content={content.capabilities}
            sectionStyle={capabilitiesStyle}
          />
        );

      case 'community':
        const communityStyle = getSectionStyle('home', 'community');
        return (
          <Testimonial1
            key="community"
            content={content.community}
            sectionStyle={communityStyle}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={HOME_TITLE}
        description={HOME_DESCRIPTION}
        canonicalUrl={`${SITE_URL}/`}
        schema={homeSchema}
        preloadImage={content.hero.is_visible ? heroBgImage : undefined}
      />
      {content.section_order.map((sectionKey) => renderSection(sectionKey))}

      {/* FAQ: always rendered (no accordion) so it is in the server HTML; mirrors the FAQPage schema */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white" aria-labelledby="home-faq">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <h2
              id="home-faq"
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0a1931] mb-5 tracking-tight"
            >
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Quick answers about MID Technology Private Limited, our services and TripO.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOME_FAQ.map((item) => (
              <div
                key={item.q}
                className="p-6 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all"
              >
                <h3 className="text-lg font-semibold text-[#0a1931] mb-2">{item.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
                {item.link && (
                  <Link
                    to={item.link.href}
                    className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-[#0153bf] hover:underline"
                  >
                    {item.link.label}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
