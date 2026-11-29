import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Send, CheckCircle, Mail, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import { useSectionStyles } from '../hooks/useSectionStyles';
import SEOHead from '../components/SEOHead';
import type { ContactPageData } from '../types';

const defaultContactData: ContactPageData = {
  header: {
    eyebrow: 'Contact',
    title: 'Get in Touch',
    description:
      "Have a question, want to partner with us, or interested in our products? We'd love to hear from you.",
  },
  info: {
    email_label: 'Email',
    email_description: "Reach out to us via our contact form and we'll respond promptly.",
    email_address: 'contact@midtechnology.com',
    location_label: 'Location',
    location_value: 'India',
    tripo_title: 'Looking for TripO?',
    tripo_description: 'For TripO-related inquiries, visit the TripO website directly.',
    tripo_url: 'https://tripoapp.in/',
    tripo_link_text: 'Visit tripoapp.in →',
  },
};

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  company: z.string().optional(),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: pageData, isLoading, isError, refetch } = useQuery<ContactPageData>({
    queryKey: ['page-contact'],
    queryFn: async () => {
      const data = await apiFetch<ContactPageData>('/pages/contact');
      setCachedData('page-contact', data);
      return data;
    },
    initialData: () => getCachedData<ContactPageData>('page-contact'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
  });

  const { getSectionStyle, getSectionBgStyle, getTypographyStyle } = useSectionStyles();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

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
        <p className="text-slate-500 mb-6 max-w-md">We couldn't load the contact page. Please check your connection and try again.</p>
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

  const content = (pageData && pageData.header && pageData.info) ? pageData : defaultContactData;

  const headerStyle = getSectionStyle('contact', 'header');
  const contactFormStyle = getSectionStyle('contact', 'contact-form');

  const contactSchemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": "https://madeby-mid.com/contact#webpage",
        "url": "https://madeby-mid.com/contact",
        "name": "Contact Us | MID Technology Private Limited",
        "description": "Get in touch with MID Technology Private Limited for partnerships, product inquiries, technology collaboration, or support.",
        "isPartOf": {
          "@id": "https://madeby-mid.com/#website"
        },
        "mainEntity": {
          "@type": "Organization",
          "name": "MID TECHNOLOGY PRIVATE LIMITED",
          "url": "https://madeby-mid.com/",
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "customer service",
            "email": content.info.email_address || "contact@midtechnology.com",
            "availableLanguage": ["en"]
          }
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://madeby-mid.com/contact#breadcrumb",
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
            "name": "Contact",
            "item": "https://madeby-mid.com/contact"
          }
        ]
      }
    ]
  };

  const onSubmit = async (data: ContactFormData) => {
    setSubmitError(null);
    try {
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit. Please try again.');
    }
  };

  return (
    <>
      <SEOHead
        title="Contact Us | MID Technology Private Limited"
        description="Get in touch with MID Technology Private Limited for partnerships, product inquiries, technology collaboration, or support."
        canonicalUrl="https://madeby-mid.com/contact"
        schema={contactSchemaJsonLd}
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

      {/* Contact Form + Info */}
      <section
        className="py-16 lg:py-20"
        style={getSectionBgStyle(contactFormStyle)}
        aria-label="Contact form"
        id="partner"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Form */}
            <div className="lg:col-span-2">
              {submitted ? (
                <div className="text-center py-16 rounded-2xl border border-green-200 bg-green-50/50">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                  <h2 className="text-2xl font-bold text-mid-navy mb-3">
                    Message Sent!
                  </h2>
                  <p className="text-slate-600 max-w-md mx-auto mb-6">
                    Thank you for reaching out. We&apos;ll get back to you as soon as possible.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-primary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-mid-navy mb-2">
                        Name *
                      </label>
                      <input
                        id="name"
                        type="text"
                        {...register('name')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                        placeholder="Your name"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-mid-navy mb-2">
                        Email *
                      </label>
                      <input
                        id="email"
                        type="email"
                        {...register('email')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                        placeholder="you@example.com"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="company" className="block text-sm font-medium text-mid-navy mb-2">
                        Company
                      </label>
                      <input
                        id="company"
                        type="text"
                        {...register('company')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                        placeholder="Your company (optional)"
                      />
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-mid-navy mb-2">
                        Subject *
                      </label>
                      <input
                        id="subject"
                        type="text"
                        {...register('subject')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm"
                        placeholder="What is this about?"
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.subject.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-mid-navy mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      rows={6}
                      {...register('message')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-mid-blue focus:ring-1 focus:ring-mid-blue text-sm resize-none"
                      placeholder="Your message..."
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.message.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200">
                      <p className="text-sm text-red-600" role="alert">{submitError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary disabled:opacity-50"
                    style={{
                      backgroundColor: contactFormStyle?.typography?.button?.color,
                      fontSize: contactFormStyle?.typography?.button?.size,
                    }}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                <Mail className="w-6 h-6 text-mid-blue mb-3" />
                <h3 className="font-semibold text-mid-navy mb-1">{content.info.email_label}</h3>
                <p className="text-sm text-slate-600 mb-2">
                  {content.info.email_description}
                </p>
                {content.info.email_address && (
                  <p className="text-sm font-medium text-mid-blue">
                    {content.info.email_address}
                  </p>
                )}
              </div>

              <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                <MapPin className="w-6 h-6 text-mid-blue mb-3" />
                <h3 className="font-semibold text-mid-navy mb-1">{content.info.location_label}</h3>
                <p className="text-sm text-slate-600">{content.info.location_value}</p>
              </div>

              <div className="p-6 rounded-2xl border border-gray-100">
                <h3 className="font-semibold text-mid-navy mb-3">{content.info.tripo_title}</h3>
                <p className="text-sm text-slate-600 mb-4">
                  {content.info.tripo_description}
                </p>
                <a
                  href={content.info.tripo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-mid-blue hover:underline font-medium"
                >
                  {content.info.tripo_link_text}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
