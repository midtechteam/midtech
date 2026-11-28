import { Code, Smartphone, Brain, Cog, Layers, Globe, Zap, Shield, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { ServicesPageData } from '../types';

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

  const servicesSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://madeby-mid.com/services#webpage",
        "url": "https://madeby-mid.com/services",
        "name": "Technology Services | MID Technology Private Limited",
        "description": "Explore technology services from MID Technology: software development, web & mobile applications, AI solutions, automation, and product engineering.",
        "isPartOf": {
          "@id": "https://madeby-mid.com/#website"
        }
      },
      ...publishedServices.map((srv, idx) => ({
        "@type": "Service",
        "@id": `https://madeby-mid.com/services#service-${idx + 1}`,
        "name": srv.title,
        "description": srv.description,
        "provider": {
          "@type": "Organization",
          "name": "MID TECHNOLOGY PRIVATE LIMITED",
          "url": "https://madeby-mid.com/"
        }
      })),
      {
        "@type": "BreadcrumbList",
        "@id": "https://madeby-mid.com/services#breadcrumb",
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
            "name": "Services",
            "item": "https://madeby-mid.com/services"
          }
        ]
      }
    ]
  };

  return (
    <>
      <SEOHead
        title="Technology Services | MID Technology Private Limited"
        description="Explore technology services from MID Technology: software development, web & mobile applications, AI solutions, automation, and product engineering."
        canonicalUrl="https://madeby-mid.com/services"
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
                service.id === 'srv-5' || service.title.toLowerCase().includes('engineering')
                  ? 'engineering'
                  : service.id === 'srv-3' || service.title.toLowerCase().includes('ai')
                  ? 'ai'
                  : service.id;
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
                        alt={`${service.title} - MID Technology Service`}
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
