import React, { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Instagram,
  Youtube,
  Linkedin,
  Github,
  Twitter,
  Sliders,
  HelpCircle,
} from 'lucide-react';
import type { WebsiteSettingsData, SocialMediaLinks } from '../../types';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const defaultSettings: WebsiteSettingsData = {
  social_links: {
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
    twitter: 'https://twitter.com',
    instagram: '',
    youtube: '',
  },
};

function isValidInstagramUrl(url: string): boolean {
  if (!url || !url.trim()) return true;
  const pattern = /^https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/[a-zA-Z0-9_\.\-\/]+.*$/i;
  return pattern.test(url.trim());
}

function isValidYoutubeUrl(url: string): boolean {
  if (!url || !url.trim()) return true;
  const pattern = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/[a-zA-Z0-9_\.\-\/\@\?\&=\+]+.*$/i;
  return pattern.test(url.trim());
}

export default function SettingsPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [socialLinks, setSocialLinks] = useState<SocialMediaLinks>(defaultSettings.social_links);
  const [initialLinks, setInitialLinks] = useState<SocialMediaLinks>(defaultSettings.social_links);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [instagramError, setInstagramError] = useState<string | null>(null);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  const isDirty = JSON.stringify(socialLinks) !== JSON.stringify(initialLinks);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/settings')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch settings');
        return res.json();
      })
      .then((data: WebsiteSettingsData) => {
        if (isMounted && data && data.social_links) {
          setSocialLinks(data.social_links);
          setInitialLinks(data.social_links);
        }
      })
      .catch((err) => {
        console.warn('Using default settings:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleInstagramChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSocialLinks((prev) => ({ ...prev, instagram: val }));
    if (val.trim() && !isValidInstagramUrl(val)) {
      setInstagramError('Enter a valid Instagram URL (e.g. https://instagram.com/midtechnology)');
    } else {
      setInstagramError(null);
    }
  };

  const handleYoutubeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSocialLinks((prev) => ({ ...prev, youtube: val }));
    if (val.trim() && !isValidYoutubeUrl(val)) {
      setYoutubeError('Enter a valid YouTube URL (e.g. https://youtube.com/@midtechnology)');
    } else {
      setYoutubeError(null);
    }
  };

  const handleSave = async () => {
    if (!token) {
      setStatusMessage({ type: 'error', text: 'You must be authenticated as admin to save settings.' });
      return;
    }

    // Validate Instagram
    if (socialLinks.instagram?.trim() && !isValidInstagramUrl(socialLinks.instagram)) {
      setInstagramError('Enter a valid Instagram URL (e.g. https://instagram.com/midtechnology)');
      setStatusMessage({ type: 'error', text: 'Please fix the URL errors before saving.' });
      return;
    }

    // Validate YouTube
    if (socialLinks.youtube?.trim() && !isValidYoutubeUrl(socialLinks.youtube)) {
      setYoutubeError('Enter a valid YouTube URL (e.g. https://youtube.com/@midtechnology)');
      setStatusMessage({ type: 'error', text: 'Please fix the URL errors before saving.' });
      return;
    }

    setSaving(true);
    setStatusMessage(null);

    try {
      const payload: WebsiteSettingsData = {
        social_links: {
          linkedin: socialLinks.linkedin?.trim() || '',
          github: socialLinks.github?.trim() || '',
          twitter: socialLinks.twitter?.trim() || '',
          instagram: socialLinks.instagram?.trim() || '',
          youtube: socialLinks.youtube?.trim() || '',
        },
      };

      const res = await fetch('/api/v1/admin/pages/settings', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update website settings' }));
        throw new Error(errorData.detail || 'Failed to save settings');
      }

      const updated: WebsiteSettingsData = await res.json();
      setSocialLinks(updated.social_links);
      setInitialLinks(updated.social_links);
      setCachedData('settings_social', updated.social_links);
      queryClient.setQueryData(['settings'], updated);
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setStatusMessage({ type: 'success', text: 'Website settings and social media links successfully saved and published!' });
      
      // Dispatch event for any active page listeners
      window.dispatchEvent(new Event('website-settings-updated'));
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'An error occurred while saving settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading website settings...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0153bf] mb-2">
            <Sliders className="w-3.5 h-3.5" />
            Website &amp; Footer Configuration
          </div>
          <h2 className="text-2xl font-bold text-mid-navy">Website &amp; Social Media Settings</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage corporate social media profiles, public footer links, and external channel URLs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 text-slate-700 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Website
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !isDirty || !!instagramError || !!youtubeError}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm transition-all ${
              saving || !isDirty || !!instagramError || !!youtubeError
                ? 'bg-slate-300 cursor-not-allowed text-slate-500 shadow-none'
                : 'bg-[#0153bf] hover:bg-[#0047a6] hover:shadow'
            }`}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Publishing...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Status Alert Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
          role="alert"
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Social Media Link Management Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h3 className="text-lg font-bold text-mid-navy">Footer Social Media Profiles</h3>
          <p className="text-xs text-slate-500 mt-1">
            Configure the links displayed in the footer left panel. To remove a link from the footer, clear its field and save.
          </p>
        </div>

        <div className="space-y-5">
          {/* Instagram Field */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="instagram-url" className="flex items-center gap-2 text-xs font-bold text-mid-navy">
                <div className="w-6 h-6 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center">
                  <Instagram className="w-3.5 h-3.5" />
                </div>
                Instagram URL
              </label>
              <span className="text-[11px] text-slate-400">Optional · Leave empty to remove</span>
            </div>
            <input
              id="instagram-url"
              type="url"
              value={socialLinks.instagram || ''}
              onChange={handleInstagramChange}
              placeholder="https://instagram.com/midtechnology"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all bg-white ${
                instagramError
                  ? 'border-red-400 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-[#0153bf]'
              }`}
            />
            {instagramError ? (
              <p className="text-xs text-red-600 font-medium">{instagramError}</p>
            ) : (
              <p className="text-[11px] text-slate-500">
                Format: <code className="text-slate-600 font-mono">https://instagram.com/yourhandle</code>
              </p>
            )}
          </div>

          {/* YouTube Field */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="youtube-url" className="flex items-center gap-2 text-xs font-bold text-mid-navy">
                <div className="w-6 h-6 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                  <Youtube className="w-3.5 h-3.5" />
                </div>
                YouTube URL
              </label>
              <span className="text-[11px] text-slate-400">Optional · Leave empty to remove</span>
            </div>
            <input
              id="youtube-url"
              type="url"
              value={socialLinks.youtube || ''}
              onChange={handleYoutubeChange}
              placeholder="https://youtube.com/@midtechnology"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all bg-white ${
                youtubeError
                  ? 'border-red-400 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-[#0153bf]'
              }`}
            />
            {youtubeError ? (
              <p className="text-xs text-red-600 font-medium">{youtubeError}</p>
            ) : (
              <p className="text-[11px] text-slate-500">
                Format: <code className="text-slate-600 font-mono">https://youtube.com/@channel</code> or <code className="text-slate-600 font-mono">https://youtu.be/...</code>
              </p>
            )}
          </div>

          {/* LinkedIn Field */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="linkedin-url" className="flex items-center gap-2 text-xs font-bold text-mid-navy">
                <div className="w-6 h-6 rounded-lg bg-blue-100 text-[#0153bf] flex items-center justify-center">
                  <Linkedin className="w-3.5 h-3.5" />
                </div>
                LinkedIn URL
              </label>
              <span className="text-[11px] text-slate-400">Corporate page</span>
            </div>
            <input
              id="linkedin-url"
              type="url"
              value={socialLinks.linkedin || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, linkedin: e.target.value }))}
              placeholder="https://linkedin.com/company/mid-technology"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-blue-100 focus:border-[#0153bf] transition-all bg-white"
            />
          </div>

          {/* GitHub Field */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="github-url" className="flex items-center gap-2 text-xs font-bold text-mid-navy">
                <div className="w-6 h-6 rounded-lg bg-slate-200 text-slate-800 flex items-center justify-center">
                  <Github className="w-3.5 h-3.5" />
                </div>
                GitHub URL
              </label>
              <span className="text-[11px] text-slate-400">Organization or repository</span>
            </div>
            <input
              id="github-url"
              type="url"
              value={socialLinks.github || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, github: e.target.value }))}
              placeholder="https://github.com/midtechnology"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-blue-100 focus:border-[#0153bf] transition-all bg-white"
            />
          </div>

          {/* Twitter / X Field */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="twitter-url" className="flex items-center gap-2 text-xs font-bold text-mid-navy">
                <div className="w-6 h-6 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Twitter className="w-3.5 h-3.5" />
                </div>
                Twitter / X URL
              </label>
              <span className="text-[11px] text-slate-400">Social handle</span>
            </div>
            <input
              id="twitter-url"
              type="url"
              value={socialLinks.twitter || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, twitter: e.target.value }))}
              placeholder="https://twitter.com/midtechnology"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-blue-100 focus:border-[#0153bf] transition-all bg-white"
            />
          </div>
        </div>

        {/* Informational callout */}
        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-mid-blue shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-mid-navy mb-0.5">Live Synchronization</p>
            Saved social media links are persisted directly to the website settings store and immediately reflect in the public website footer left panel. Icons without configured URLs will remain hidden to prevent dead links.
          </div>
        </div>
      </div>
    </div>
  );
}
