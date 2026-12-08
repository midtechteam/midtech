import { Target, Eye, Heart, Lightbulb, Users, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { AboutPageData } from '../types';
import { Link } from 'react-router-dom';
import {
  ALT_NAMES, CONTACT_EMAIL, FOUNDING_DATE, LEGAL_NAME, ORG_ID, SERVICES, SITE_URL, TRIPO_URL,
  buildGraph, locationLine, tripoNode,
} from '../lib/seo';

const ABOUT_TITLE = 'About Us | MID Technology Private Limited';
const ABOUT_DESCRIPTION =
  'About MID Technology Private Limited (MID Technologies), an Indian software company building digital products, web and mobile apps, and the TripO travel app.';

const aboutSchema = buildGraph({
  path: '/about',
  type: 'AboutPage',
  name: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  breadcrumb: 'About Us',
  mainEntity: { '@id': ORG_ID },
  nodes: [tripoNode()],
});

// "At a glance" facts. Only verified facts; founding date / HQ city are added in lib/seo.ts when confirmed.
const atAGlance: { label: string; value: React.ReactNode }[] = [
  { label: 'Legal name', value: LEGAL_NAME },
  { label: 'Also known as', value: ALT_NAMES.slice(0, 2).join(', ') },
  { label: 'Company type', value: 'Private limited company (technology products and services)' },
  { label: 'Headquarters', value: locationLine() },
  ...(FOUNDING_DATE ? [{ label: 'Founded', value: FOUNDING_DATE.slice(0, 4) }] : []),
  {
    label: 'Products',
    value: (
      <a href={TRIPO_URL} target="_blank" rel="noopener" className="text-mid-blue hover:underline">
        TripO travel platform
      </a>
    ),
  },
  {
    label: 'Services',
    value: (
      <Link to="/services" className="text-mid-blue hover:underline">
        {SERVICES.map((sv) => sv.name).join(', ')}
      </Link>
    ),
  },
  {
    label: 'Contact',
    value: (
      <a href={`mailto:${CONTACT_EMAIL}`} className="text-mid-blue hover:underline">
        {CONTACT_EMAIL}
      </a>
    ),
  },
  { label: 'Website', value: SITE_URL.replace('https://', '') },
];

const defaultAboutData: AboutPageData = {
  header: {
    eyebrow: 'About Us',
    title: 'Building the Future of Digital Experiences',
    description:
      'MID Technology Private Limited (MID) is a product-focused technology company dedicated to building innovative digital platforms that connect people, places and possibilities.',
  },
  story: {
    title: 'Our Story',
    paragraphs: [
      "MID Technology Private Limited was founded with a clear mission: to build technology products that genuinely improve people's lives. As a product-focused company, we channel our energy into creating digital platforms that solve real problems.",
      "Our flagship product, TripO, represents our commitment to innovation in the travel space. Through TripO, we're redefining how people discover, plan, and experience travel — making it more accessible, connected, and enjoyable.",
      "As MID Technology, we continue to explore new opportunities to apply technology across different domains, always keeping our users at the center of everything we build.",
    ],
  },
  mission: {
    title: 'Our Mission',
    description:
      'To build innovative digital products that connect people, places and possibilities — creating technology that makes a meaningful difference in how people live, work, and travel.',
  },
  vision: {
    title: 'Our Vision',
    description:
      'To become a leading product technology company known for building platforms that redefine industries and empower users through thoughtful, user-centric innovation.',
  },
  relationship: {
    title: 'MID & TripO',
    description:
      'TripO is the flagship product of MID Technology Private Limited. While MID focuses on building the technology foundation and exploring new product opportunities, TripO delivers an innovative travel experience platform directly to users.',
    button_text: 'Visit TripO',
    button_url: 'https://tripoapp.in/',
  },
  values: [
    { id: 'val-1', icon: 'Lightbulb', title: 'Innovation', desc: 'We embrace new ideas and technologies to build products that push boundaries.' },
    { id: 'val-2', icon: 'Users', title: 'People First', desc: 'Everything we build starts with understanding the needs of real people.' },
    { id: 'val-3', icon: 'Target', title: 'Focus', desc: 'We stay focused on our core mission — building great products that matter.' },
    { id: 'val-4', icon: 'Zap', title: 'Excellence', desc: 'We hold ourselves to the highest standards of quality in every product we ship.' },
    { id: 'val-5', icon: 'Heart', title: 'Integrity', desc: 'We operate with transparency and honesty in everything we do.' },
    { id: 'val-6', icon: 'Eye', title: 'Vision', desc: 'We think long-term and build with the future in mind.' },
  ],
};

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Lightbulb,
  Users,
  Target,
  Zap,
  Heart,
  Eye,
};

export default function AboutPage() {
  const { data: pageData, isLoading } = useQuery<AboutPageData>({
    queryKey: ['page-about'],
    queryFn: async () => {
      const data = await apiFetch<AboutPageData>('/pages/about');
      setCachedData('page-about', data);
      return data;
    },
    initialData: () => getCachedData<AboutPageData>('page-about'),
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

  const content = (pageData && pageData.header && Array.isArray(pageData.values)) ? pageData : defaultAboutData;

  const headerStyle = getSectionStyle('about', 'header');
  const storyStyle = getSectionStyle('about', 'story');
  const missionVisionStyle = getSectionStyle('about', 'mission-vision');
  const relationshipStyle = getSectionStyle('about', 'relationship');
  const valuesStyle = getSectionStyle('about', 'values');

  return (
    <>
      <SEOHead
        title={ABOUT_TITLE}
        description={ABOUT_DESCRIPTION}
        canonicalUrl={`${SITE_URL}/about`}
        schema={aboutSchema}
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

      {/* Entity summary + At a glance */}
      <section className="py-16 lg:py-20" aria-labelledby="who-we-are">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 id="who-we-are" className="text-2xl sm:text-3xl font-bold text-mid-navy mb-6">
                Who is MID Technology Private Limited?
              </h2>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  MID Technology Private Limited, also known as MID Technologies, is a technology company in India.
                  It builds its own digital products and delivers software development, web and mobile app
                  development, AI solutions and automation for businesses.
                </p>
                <p>
                  The company's flagship product is TripO, a travel platform for discovering destinations,
                  planning trips and booking travel. MID Technology Private Limited is a software company and is not
                  related to 3D-MID (molded interconnect devices) or MediaTek.
                </p>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
              <h3 className="text-lg font-bold text-mid-navy mb-4">At a glance</h3>
              <dl className="divide-y divide-blue-100/80">
                {atAGlance.map((row) => (
                  <div key={row.label} className="grid grid-cols-3 gap-4 py-2.5 text-sm">
                    <dt className="font-semibold text-mid-navy">{row.label}</dt>
                    <dd className="col-span-2 text-slate-600">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Company Overview */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(storyStyle)}
        aria-label="Company overview"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-mid-navy mb-6"
                style={getTypographyStyle(storyStyle?.typography?.heading)}
              >
                {content.story.title}
              </h2>
              <div
                className="space-y-4 text-slate-600 leading-relaxed"
                style={getTypographyStyle(storyStyle?.typography?.body)}
              >
                {content.story.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            <div
              className="space-y-8"
              style={getSectionBgStyle(missionVisionStyle)}
            >
              {/* Mission */}
              <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                <h3
                  className="text-lg font-bold text-mid-navy mb-3 flex items-center gap-2"
                  style={getTypographyStyle(missionVisionStyle?.typography?.heading)}
                >
                  <Target className="w-5 h-5 text-mid-blue" />
                  {content.mission.title}
                </h3>
                <p
                  className="text-slate-600 leading-relaxed"
                  style={getTypographyStyle(missionVisionStyle?.typography?.body)}
                >
                  {content.mission.description}
                </p>
              </div>

              {/* Vision */}
              <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                <h3
                  className="text-lg font-bold text-mid-navy mb-3 flex items-center gap-2"
                  style={getTypographyStyle(missionVisionStyle?.typography?.heading)}
                >
                  <Eye className="w-5 h-5 text-mid-blue" />
                  {content.vision.title}
                </h3>
                <p
                  className="text-slate-600 leading-relaxed"
                  style={getTypographyStyle(missionVisionStyle?.typography?.body)}
                >
                  {content.vision.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MID + TripO Relationship */}
      <section
        className="py-16 lg:py-20 bg-gradient-to-b from-white to-blue-50/30"
        style={getSectionBgStyle(relationshipStyle)}
        aria-label="MID and TripO"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2
              className="text-2xl sm:text-3xl font-bold text-mid-navy mb-4"
              style={getTypographyStyle(relationshipStyle?.typography?.heading)}
            >
              {content.relationship.title}
            </h2>
            <p
              className="text-slate-600 leading-relaxed"
              style={getTypographyStyle(relationshipStyle?.typography?.body)}
            >
              {content.relationship.description}
            </p>
          </div>
          <div className="flex justify-center">
            <a
              href={content.relationship.button_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{
                backgroundColor: relationshipStyle?.typography?.button?.color,
                fontSize: relationshipStyle?.typography?.button?.size,
              }}
            >
              {content.relationship.button_text}
            </a>
          </div>
        </div>
      </section>

      {/* Values */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(valuesStyle)}
        aria-label="Company values"
        id="privacy"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="text-2xl sm:text-3xl font-bold text-mid-navy mb-4"
              style={getTypographyStyle(valuesStyle?.typography?.heading)}
            >
              Our Values
            </h2>
            <p
              className="text-slate-600 max-w-2xl mx-auto"
              style={getTypographyStyle(valuesStyle?.typography?.body)}
            >
              The principles that guide everything we build and every decision we make.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.values.map((v) => {
              const IconComp = iconMap[v.icon] || Lightbulb;
              return (
                <div
                  key={v.id || v.title}
                  className="p-6 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all"
                >
                  <IconComp className="w-8 h-8 text-mid-blue mb-4" />
                  <h3
                    className="text-lg font-semibold text-mid-navy mb-2"
                    style={getTypographyStyle(valuesStyle?.typography?.subheading)}
                  >
                    {v.title}
                  </h3>
                  <p
                    className="text-sm text-slate-500 leading-relaxed"
                    style={getTypographyStyle(valuesStyle?.typography?.supporting)}
                  >
                    {v.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
