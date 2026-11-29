import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase } from 'lucide-react';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { JobOpening, CareersPageData } from '../types';

const defaultCareersPageData: CareersPageData = {
  header: {
    eyebrow: 'Careers',
    title: 'Join Our Team',
    description:
      "We're looking for passionate people who want to build technology that makes a difference. Join MID Technology and help us shape the future.",
  },
  why_join: {
    title: 'Why Join MID?',
    items: [
      { id: 'wj-1', title: 'Build Products', desc: 'Work on products used by real people, not just client projects.' },
      { id: 'wj-2', title: 'Modern Stack', desc: 'Use cutting-edge technologies and best practices daily.' },
      { id: 'wj-3', title: 'Growth', desc: 'Continuous learning opportunities and career development.' },
      { id: 'wj-4', title: 'Impact', desc: 'Your work directly shapes products that connect people and places.' },
    ],
  },
  job_openings: [],
};

export default function CareersPage() {
  const { data: pageData, isLoading: pageLoading } = useQuery<CareersPageData>({
    queryKey: ['page-careers'],
    queryFn: async () => {
      const data = await apiFetch<CareersPageData>('/pages/careers');
      setCachedData('page-careers', data);
      return data;
    },
    initialData: () => getCachedData<CareersPageData>('page-careers'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
  });

  const { data: jobs, isLoading, error } = useQuery<JobOpening[]>({
    queryKey: ['careers'],
    queryFn: async () => {
      const data = await apiFetch<JobOpening[]>('/careers');
      setCachedData('careers', data);
      return data;
    },
    initialData: () => getCachedData<JobOpening[]>('careers'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
    retry: 1,
  });

  const { getSectionStyle, getSectionBgStyle, getTypographyStyle } = useSectionStyles();

  if (pageLoading && !pageData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#0153bf] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const content = (pageData && pageData.header) ? pageData : defaultCareersPageData;
  const displayJobs = (jobs !== undefined)
    ? jobs.filter((j) => j.is_published !== false)
    : (content.job_openings && content.job_openings.length > 0
        ? content.job_openings.filter((j) => j.is_published !== false)
        : []);

  const headerStyle = getSectionStyle('careers', 'header');
  const whyJoinStyle = getSectionStyle('careers', 'why-join');
  const jobListingsStyle = getSectionStyle('careers', 'job-listings');

  const careersSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://madeby-mid.com/careers#webpage",
        "url": "https://madeby-mid.com/careers",
        "name": "Careers | Join MID Technology Private Limited",
        "description": "Explore career opportunities at MID Technology Private Limited in Bengaluru, India. Join our engineering, design, and product teams building technology for people and travel.",
        "isPartOf": {
          "@id": "https://madeby-mid.com/#website"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://madeby-mid.com/careers#breadcrumb",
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
            "name": "Careers",
            "item": "https://madeby-mid.com/careers"
          }
        ]
      }
    ]
  };

  return (
    <>
      <SEOHead
        title="Careers | Join MID Technology Private Limited"
        description="Explore career opportunities at MID Technology Private Limited in Bengaluru, India. Join our engineering, design, and product teams building technology for people and travel."
        canonicalUrl="https://madeby-mid.com/careers"
        schema={careersSchema}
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

      {/* Why Join */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(whyJoinStyle)}
        aria-label="Why join MID"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-2xl sm:text-3xl font-bold text-mid-navy mb-10 text-center"
            style={getTypographyStyle(whyJoinStyle?.typography?.heading)}
          >
            {content.why_join.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.why_join.items.map((item) => (
              <div key={item.id || item.title} className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                <h3
                  className="text-lg font-semibold text-mid-navy mb-2"
                  style={getTypographyStyle(whyJoinStyle?.typography?.subheading)}
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm text-slate-600 leading-relaxed"
                  style={getTypographyStyle(whyJoinStyle?.typography?.body)}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section
        className="py-16 lg:py-20 bg-gray-50/50"
        style={getSectionBgStyle(jobListingsStyle)}
        aria-label="Open positions"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-2xl sm:text-3xl font-bold text-mid-navy mb-10"
            style={getTypographyStyle(jobListingsStyle?.typography?.heading)}
          >
            Open Positions
          </h2>

          {isLoading && (
            <div className="text-center py-12">
              <div className="w-8 h-8 mx-auto border-4 border-mid-blue border-t-transparent rounded-full animate-spin" />
              <p className="mt-4 text-slate-500">Loading positions...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-12 rounded-2xl border border-gray-200 bg-white">
              <p className="text-slate-500">
                No open positions available at this time. Check back later or send us
                your resume through our{' '}
                <Link to="/contact" className="text-mid-blue hover:underline">
                  contact page
                </Link>
                .
              </p>
            </div>
          )}

          {displayJobs && displayJobs.length > 0 ? (
            <div className="space-y-4">
              {displayJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/careers/${job.slug}`}
                  className="block p-6 rounded-2xl bg-white border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-mid-navy">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4" />
                          {job.department}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {job.employment_type}
                        </span>
                      </div>
                    </div>
                    <span
                      className="text-sm font-semibold text-mid-blue"
                      style={{
                        color: jobListingsStyle?.typography?.button?.color,
                        fontSize: jobListingsStyle?.typography?.button?.size,
                      }}
                    >
                      View Position →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            !isLoading && (
              <div className="text-center py-12 rounded-2xl border border-gray-200 bg-white">
                <p className="text-slate-500">
                  No open positions available at this time. Check back later or send us
                  your resume through our{' '}
                  <Link to="/contact" className="text-mid-blue hover:underline">
                    contact page
                  </Link>
                  .
                </p>
              </div>
            )
          )}
        </div>
      </section>
    </>
  );
}
