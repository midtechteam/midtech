import { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Mail,
  MapPin,
  Compass,
} from 'lucide-react';
import type { ContactPageData } from '../../types';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const defaultContact: ContactPageData = {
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

export default function ContactPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<ContactPageData>(defaultContact);
  const [initialContent, setInitialContent] = useState<ContactPageData>(defaultContact);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/contact')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch Contact page content');
        return res.json();
      })
      .then((data: ContactPageData) => {
        if (isMounted && data && data.header) {
          setContent(data);
          setInitialContent(data);
        }
      })
      .catch((err) => {
        console.warn('Using default contact content:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async () => {
    if (!token) {
      setStatusMessage({ type: 'error', text: 'You must be authenticated as admin to save changes.' });
      return;
    }

    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/v1/admin/pages/contact', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(content),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update contact page' }));
        throw new Error(errorData.detail || 'Failed to save Contact page content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('page-contact', updated);
      queryClient.setQueryData(['page-contact'], updated);
      queryClient.invalidateQueries({ queryKey: ['page-contact'] });
      setStatusMessage({ type: 'success', text: 'Contact page content successfully saved and published!' });
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'An error occurred while saving.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Contact page content...</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-mid-navy">Contact Page Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage contact page copy, direct communication channels, and TripO referral links.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Page
          </a>
          <button
            onClick={handleSave}
            disabled={saving || !isDirty}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              isDirty
                ? 'bg-[#0153bf] hover:bg-[#0047a6] text-white shadow-sm'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Publishing...' : 'Save & Publish'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 1. Page Header */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3">Page Header</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Eyebrow
            </label>
            <input
              type="text"
              value={content.header.eyebrow}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  header: { ...prev.header, eyebrow: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={content.header.title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  header: { ...prev.header, title: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Introductory Description
          </label>
          <textarea
            rows={3}
            value={content.header.description}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                header: { ...prev.header, description: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
          />
        </div>
      </div>

      {/* 2. Contact Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email Card */}
        <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3 flex items-center gap-2">
            <Mail className="w-5 h-5 text-mid-blue" />
            Email Details
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Box Label
            </label>
            <input
              type="text"
              value={content.info.email_label}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, email_label: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Display Address
            </label>
            <input
              type="text"
              value={content.info.email_address}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, email_address: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Help Description
            </label>
            <textarea
              rows={2}
              value={content.info.email_description}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, email_description: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>

        {/* Location Card */}
        <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-mid-blue" />
            Location Details
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Location Box Label
            </label>
            <input
              type="text"
              value={content.info.location_label}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, location_label: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Location Value
            </label>
            <input
              type="text"
              value={content.info.location_value}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, location_value: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
      </div>

      {/* 3. TripO Referral Block */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3 flex items-center gap-2">
          <Compass className="w-5 h-5 text-mid-blue" />
          TripO Referral Card
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Card Title
            </label>
            <input
              type="text"
              value={content.info.tripo_title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, tripo_title: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Link URL
            </label>
            <input
              type="text"
              value={content.info.tripo_url}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, tripo_url: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Link Text
            </label>
            <input
              type="text"
              value={content.info.tripo_link_text}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  info: { ...prev.info, tripo_link_text: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Card Description
          </label>
          <textarea
            rows={2}
            value={content.info.tripo_description}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                info: { ...prev.info, tripo_description: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
          />
        </div>
      </div>
    </div>
  );
}
