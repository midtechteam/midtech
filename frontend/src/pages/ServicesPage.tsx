import { Code, Smartphone, Brain, Cog, Layers, Globe, Zap, Shield, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { ServicesPageData } from '../types';
import { SITE_URL, TRIPO_URL, buildGraph, serviceNodes } from '../lib/seo';

const SERVICES_TITLE = 'Web & App Development | MID Technology Private Limited';
const SERVICES_DESCRIPTION =
  'Software, web and mobile app development, AI solutions, automation, product engineering and digital platforms by MID Technology Private Limited, India.';

// Stable, descriptive anchors (footer links use #engineering and #ai).
const SERVICE_ANCHORS: Record<string, string> = {
  'srv-1': 'software-development',
  'srv-2': 'web-mobile-apps',
  'srv-3': 'ai',
  'srv-4': 'automation',
  'srv-5': 'engineering',
  'srv-6': 'digital-platforms',
};

// TODO(seo): review the process wording below with the team before launch.
const PROCESS_STEPS = [
  { title: 'Discuss requirements', desc: 'You share your goals, users and timeline through our contact form, and we clarify the scope together.' },
  { title: 'Plan and design', desc: 'We propose an approach, architecture and user experience suited to your business needs.' },
  { title: 'Build and test', desc: 'We develop the website, app or platform with modern technologies and test it for reliability and performance.' },
  { title: 'Launch and iterate', desc: 'We launch, then improve the product through iterative development as your requirements evolve.' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Code,
  Smartphone,
  Brain,
  Cog,
  Layers,
  Globe,
  Zap,
  Shield,
  Sparkles,
};

const defaultServicesData: ServicesPageData = {
  header: {
    eyebrow: 'Our Services',
    title: 'Technology Services',
    description:
      'We offer a range of technology services to help businesses build, scale, and innovate. Our expertise spans modern software development, AI, and digital transformation.',
  },
  cta: {
    title: 'Have a Project in Mind?',
    description: "Let's discuss how MID Technology can help build and scale your next digital product.",
    button_text: 'Get in Touch',
    button_url: '/contact',
  },
  services: [
    {
      id: 'srv-1',
      icon: 'Code',
      title: 'Software Development',
      description: 'Custom software solutions built with modern technologies, designed for scalability and performance.',
      capabilities: ['Full-stack development', 'API design & development', 'Cloud-native applications', 'Microservices architecture'],
      is_published: true,
    },
    {
      id: 'srv-2',
      icon: 'Smartphone',
      title: 'Web & Mobile Applications',
      description: 'Responsive web and native mobile applications that deliver exceptional user experiences across all devices.',
      capabilities: ['Progressive Web Apps', 'iOS & Android development', 'Cross-platform solutions', 'UI/UX design'],
      is_published: true,
    },
    {
      id: 'srv-3',
      icon: 'Brain',
      title: 'AI Solutions',
      description: 'Intelligent solutions powered by artificial intelligence and machine learning to automate processes and drive insights.',
      capabilities: ['Machine learning models', 'Natural language processing', 'Predictive analytics', 'AI-powered automation'],
      is_published: true,
    },
    {
      id: 'srv-4',
      icon: 'Cog',
      title: 'Automation',
      description: 'Streamline operations with intelligent automation solutions that reduce manual work and increase efficiency.',
      capabilities: ['Process automation', 'Workflow optimization', 'Integration services', 'DevOps & CI/CD'],
      is_published: true,
    },
    {
      id: 'srv-5',
      icon: 'Layers',
      title: 'Product Engineering',
      description: 'End-to-end product development from concept to launch, with a focus on user-centered design and agile delivery.',
      capabilities: ['Product strategy', 'MVP development', 'Iterative development', 'Product scaling'],
      is_published: true,
    },
    {
      id: 'srv-6',
      icon: 'Globe',
      title: 'Digital Platforms',
      description: 'Build and scale digital platforms that connect users, enable transactions, and create network effects.',
      capabilities: ['Platform architecture', 'Marketplace development', 'SaaS platforms', 'Real-time systems'],
      is_published: true,
    },
  ],
};

export default function ServicesPage() {
  const { data: pageData, isLoading } = useQuery<ServicesPageData>({
    queryKey: ['page-services'],
    queryFn: async () => {
      const data = await apiFetch<ServicesPageData>('/pages/services');
      setCachedData('page-services', data);
      return data;
    },
    initialData: () => getCachedData<ServicesPageData>('page-services'),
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

  const content = (pageData && Array.isArray(pageData.services)) ? pageData : defaultServicesData;
  const publishedServices = (content.services || []).filter((s) => s.is_published !== false);

  const headerStyle = getSectionStyle('services', 'header');
  const servicesGridStyle = getSectionStyle('services', 'services-grid');
  const ctaStyle = getSectionStyle('services', 'cta');

  const servicesSchema = buildGraph({
    path: '/services',
    type: 'CollectionPage',
    name: SERVICES_TITLE,
    description: SERVICES_DESCRIPTION,
    breadcrumb: 'Services',
    nodes: serviceNodes(
      publishedServices.map((srv) => ({
        id: SERVICE_ANCHORS[srv.id] || srv.id,
        name: srv.title,
        description: srv.description,
      })),
    ),
  });

  return (
    <>
      <SEOHead
        title={SERVICES_TITLE}
        description={SERVICES_DESCRIPTION}
        canonicalUrl={`${SITE_URL}/services`}
        schema={servicesSchema}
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

      {/* Services Grid */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(servicesGridStyle)}
        aria-label="Services"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedServices.map((service) => {
              const IconComp = iconMap[service.icon] || Code;
              const serviceAnchor =
                SERVICE_ANCHORS[service.id] ||
                (service.title.toLowerCase().includes('engineering')
                  ? 'engineering'
                  : service.title.toLowerCase().includes('ai')
                  ? 'ai'
                  : service.id);
              return (
                <div
                  key={service.id || service.title}
                  id={serviceAnchor}
                  className="group p-6 lg:p-8 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {service.image_url ? (
                      <img
                        src={service.image_url}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 object-contain mb-5 rounded-lg"
                      />
                    ) : (
                      <IconComp className="w-10 h-10 text-mid-blue mb-5" />
                    )}
                    <h3
                      className="text-xl font-bold text-mid-navy mb-3"
                      style={getTypographyStyle(servicesGridStyle?.typography?.heading)}
                    >
                      {service.title}
                    </h3>
                    <p
                      className="text-slate-600 text-sm leading-relaxed mb-5"
                      style={getTypographyStyle(servicesGridStyle?.typography?.body)}
                    >
                      {service.description}
                    </p>
                  </div>
                  {service.capabilities && service.capabilities.length > 0 && (
                    <ul className="space-y-2 pt-2 border-t border-gray-50">
                      {service.capabilities.map((cap, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-sm text-slate-500"
                          style={getTypographyStyle(servicesGridStyle?.typography?.supporting)}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-mid-blue shrink-0" />
                          {cap}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-white to-blue-50/30" aria-labelledby="how-we-work">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 id="how-we-work" className="text-2xl sm:text-3xl font-bold text-mid-navy mb-4">
              How does a project with MID Technology work?
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Our services are for startups, businesses and organisations that need a website, mobile app, software
              platform or automation built and scaled. A typical project follows four steps.
            </p>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, idx) => (
              <li key={step.title} className="p-6 rounded-2xl border border-gray-100 bg-white">
                <span className="text-sm font-semibold text-mid-blue">Step {idx + 1}</span>
                <h3 className="text-lg font-semibold text-mid-navy mt-1 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Selected work */}
      <section className="py-16 lg:py-20" aria-labelledby="selected-work">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 id="selected-work" className="text-2xl sm:text-3xl font-bold text-mid-navy mb-4">
              Selected work
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Products we build and websites we have developed for clients.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 lg:p-8 rounded-2xl border border-gray-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-mid-blue mb-2">Our product</p>
              <h3 className="text-xl font-bold text-mid-navy mb-3">TripO travel platform</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">
                TripO is the flagship travel platform built by MID Technology Private Limited for discovering
                destinations, planning trips and booking travel.
              </p>
              <a href={TRIPO_URL} target="_blank" rel="noopener" className="text-sm font-medium text-mid-blue hover:underline">
                Visit the TripO website
              </a>
            </div>
            <div className="p-6 lg:p-8 rounded-2xl border border-gray-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-mid-blue mb-2">Client website</p>
              <h3 className="text-xl font-bold text-mid-navy mb-3">Kumaran Elite Travels</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Website development for Kumaran Elite Travels, a travel business, by MID Technology Private Limited.
              </p>
              {/* TODO(seo): add a link to the Kumaran Elite Travels website once its URL is confirmed. */}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-16 lg:py-20 bg-gradient-to-b from-white to-blue-50/30"
        style={getSectionBgStyle(ctaStyle)}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-2xl sm:text-3xl font-bold text-mid-navy mb-4"
            style={getTypographyStyle(ctaStyle?.typography?.heading)}
          >
            {content.cta.title}
          </h2>
          <p
            className="text-slate-600 leading-relaxed mb-8 max-w-xl mx-auto"
            style={getTypographyStyle(ctaStyle?.typography?.body)}
          >
            {content.cta.description}
          </p>
          <Link
            to={content.cta.button_url}
            className="btn-primary"
            style={{
              backgroundColor: ctaStyle?.typography?.button?.color,
              fontSize: ctaStyle?.typography?.button?.size,
            }}
          >
            {content.cta.button_text}
          </Link>
        </div>
      </section>
    </>
  );
}
