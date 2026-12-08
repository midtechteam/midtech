import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { ArrowLeft, MapPin, Clock, Briefcase, CheckCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import SEOHead from '../components/SEOHead';
import type { JobOpening } from '../types';
import { COUNTRY_CODE, LEGAL_NAME, LOGO_URL, ORG_ID, SITE_URL } from '../lib/seo';

const applicationSchema = z.object({
  applicant_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  cover_letter: z.string().optional(),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

export default function CareerDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['career', slug],
    queryFn: () => apiFetch<JobOpening>(`/careers/${slug}`),
    enabled: !!slug,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
  });

  const onSubmit = async (data: ApplicationFormData) => {
    if (!slug) return;
    setSubmitError(null);
    try {
      await apiFetch(`/careers/${slug}/applications`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit application');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-mid-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <SEOHead
          title="Position Not Found | Careers at MID Technology"
          description="The requested job opening could not be found or has expired."
          noindex={true}
        />
        <h1 className="text-2xl font-bold text-mid-navy mb-4">Position Not Found</h1>
        <p className="text-slate-500 mb-6">This job listing may no longer be available.</p>
        <Link to="/careers" className="btn-primary">
          View All Positions
        </Link>
      </div>
    );
  }

  const jobCanonical = `https://madeby-mid.com/careers/${slug || ''}`;
  const jobSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "JobPosting",
        "@id": `${jobCanonical}#job`,
        "title": job.title,
        "description": job.description,
        "datePosted": job.created_at || "2026-01-15T10:00:00Z",
        "employmentType": "FULL_TIME",
        "hiringOrganization": {
          "@type": "Corporation",
          "@id": ORG_ID,
          "name": LEGAL_NAME,
          "sameAs": `${SITE_URL}/`,
          "logo": LOGO_URL
        },
        "jobLocation": {
          "@type": "Place",
          "address": {
            "@type": "PostalAddress",
            // Derived from the job's own location field instead of a hard-coded city.
            "addressLocality": (job.location || '').split(',')[0]?.replace(/\(.*\)/, '').trim() || undefined,
            "addressCountry": COUNTRY_CODE
          }
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${jobCanonical}#breadcrumb`,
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
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": job.title,
            "item": jobCanonical
          }
        ]
      }
    ]
  };

  return (
    <div className="py-8 lg:py-12">
      <SEOHead
        title={`${job.title} | ${LEGAL_NAME}`}
        description={`${job.title} in ${job.department} at MID Technology Private Limited (${job.location}). ${job.description.slice(0, 140)}...`}
        canonicalUrl={jobCanonical}
        schema={jobSchema}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          to="/careers"
          className="inline-flex items-center gap-2 text-sm text-mid-blue hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          All Positions
        </Link>

        {/* Job Header */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-mid-navy mb-4">
            {job.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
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

        {/* Job Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-mid-navy mb-4">About the Role</h2>
              <div className="text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>

            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-mid-navy mb-4">Requirements</h2>
                <ul className="space-y-3">
                  {job.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600">
                      <CheckCircle className="w-5 h-5 text-mid-blue shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Application Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl border border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-mid-navy mb-6">Apply Now</h3>

              {submitted ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-mid-navy mb-2">
                    Application Submitted!
                  </h4>
                  <p className="text-sm text-slate-500">
                    Thank you for applying. We&apos;ll review your application and get back
                    to you soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label htmlFor="applicant_name" className="block text-sm font-medium text-mid-navy mb-1">
                      Full Name *
                    </label>
                    <input
                      id="applicant_name"
                      type="text"
                      {...register('applicant_name')}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                    />
                    {errors.applicant_name && (
                      <p className="mt-1 text-xs text-red-500" role="alert">{errors.applicant_name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-mid-navy mb-1">
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500" role="alert">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-mid-navy mb-1">
                      Phone *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      {...register('phone')}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-500" role="alert">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cover_letter" className="block text-sm font-medium text-mid-navy mb-1">
                      Cover Letter
                    </label>
                    <textarea
                      id="cover_letter"
                      rows={4}
                      {...register('cover_letter')}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm resize-none"
                    />
                  </div>

                  {submitError && (
                    <p className="text-xs text-red-500" role="alert">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full btn-primary justify-center disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
