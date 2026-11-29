import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  RotateCcw,
  Eye,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
  Image as ImageIcon,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { HomePageContent } from '../../types';
import { DEFAULT_HOMEPAGE_CONTENT } from '../../lib/homepage-defaults';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

interface HomePageContentAdminProps {
  token: string | null;
}

export default function HomePageContentAdmin({ token }: HomePageContentAdminProps) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<HomePageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [initialContent, setInitialContent] = useState<HomePageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'hero' | 'showcase' | 'capabilities' | 'community' | 'media' | 'preview'>('overview');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUploadTargetRef = useRef<string | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  // Fetch content from backend API on mount
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/homepage')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch published homepage content');
        return res.json();
      })
      .then((data: HomePageContent) => {
        if (isMounted && data && data.hero) {
          setContent(data);
          setInitialContent(data);
        }
      })
      .catch((err) => {
        console.warn('Using default homepage content:', err);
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
      setStatusMessage({ type: 'error', text: 'You must be authenticated as admin to publish changes.' });
      return;
    }

    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/v1/admin/homepage', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(content),
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('admin_token');
          window.location.href = '/admin/login?expired=1';
          return;
        }
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update homepage' }));
        throw new Error(errorData.detail || 'Failed to update homepage content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('homepage', updated);
      queryClient.setQueryData(['homepage'], updated);
      queryClient.invalidateQueries({ queryKey: ['homepage'] });
      setStatusMessage({ type: 'success', text: 'Home page content successfully saved and published!' });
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

  const handleResetToDefault = async () => {
    setShowResetModal(false);
    if (!token) return;

    setSaving(true);
    try {
      const res = await fetch('/api/v1/admin/homepage/reset', {
        method: 'POST',
        headers: getAuthHeaders(token),
      });

      if (!res.ok) throw new Error('Failed to reset content');

      const resetData = await res.json();
      setContent(resetData);
      setInitialContent(resetData);
      setCachedData('homepage', resetData);
      queryClient.setQueryData(['homepage'], resetData);
      queryClient.invalidateQueries({ queryKey: ['homepage'] });
      setStatusMessage({ type: 'success', text: 'Home page content has been reset to default values.' });
      setTimeout(() => setStatusMessage(null), 5000);
    } catch {
      // Fallback local reset
      setContent(DEFAULT_HOMEPAGE_CONTENT);
      setInitialContent(DEFAULT_HOMEPAGE_CONTENT);
      setStatusMessage({ type: 'success', text: 'Restored local default content.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setContent(initialContent);
    setStatusMessage({ type: 'success', text: 'Unsaved modifications discarded.' });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Image Upload Handler
  const triggerImageUpload = (targetKey: string) => {
    currentUploadTargetRef.current = targetKey;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetKey = currentUploadTargetRef.current;
    if (!file || !targetKey) return;

    if (!token) {
      setStatusMessage({ type: 'error', text: 'Authentication required for uploading media.' });
      return;
    }

    // Size check
    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage({ type: 'error', text: 'File size exceeds 5MB limit. Please upload a smaller image.' });
      return;
    }

    setUploadingField(targetKey);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/v1/admin/upload-image', {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({ detail: 'Upload failed' }));
        throw new Error(errJson.detail || 'Failed to upload image');
      }

      const data = await res.json();
      applyUploadedImageUrl(targetKey, data.url);
      setStatusMessage({ type: 'success', text: `Image uploaded successfully: ${data.filename}` });
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error uploading file.',
      });
    } finally {
      setUploadingField(null);
    }
  };

  const applyUploadedImageUrl = (targetKey: string, url: string) => {
    if (targetKey === 'hero_bg') {
      setContent((prev) => ({ ...prev, hero: { ...prev.hero, background_image: url } }));
    } else if (targetKey.startsWith('card_image_')) {
      const cardId = targetKey.replace('card_image_', '');
      setContent((prev) => ({
        ...prev,
        showcase: {
          ...prev.showcase,
          cards: prev.showcase.cards.map((c) => (c.id === cardId ? { ...c, image: url } : c)),
        },
      }));
    } else if (targetKey.startsWith('avatar_image_')) {
      const avatarId = targetKey.replace('avatar_image_', '');
      setContent((prev) => ({
        ...prev,
        community: {
          ...prev.community,
          avatars: prev.community.avatars.map((a) => (a.id === avatarId ? { ...a, image: url } : a)),
        },
      }));
    }
  };

  // Section Reordering
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...content.section_order];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;

    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex] as string;
    newOrder[targetIndex] = temp as string;

    setContent((prev) => ({ ...prev, section_order: newOrder }));
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        <div className="w-8 h-8 border-4 border-[#0153bf] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-medium text-sm">Loading Home Page Content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hidden File Input for Image Uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp, image/svg+xml"
        className="hidden"
        aria-hidden="true"
      />

      {/* Top Banner / Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#0a1931] tracking-tight">
              Home Page Content Management
            </h1>
            {isDirty && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage text, call-to-actions, media assets, and section arrangements on the public home page.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-xs"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            Preview Page
          </button>

          {isDirty && (
            <button
              type="button"
              onClick={handleDiscard}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-red-50 hover:text-red-600 text-slate-600 transition-colors shadow-xs"
            >
              Discard Edits
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-xs"
            title="Reset all sections to factory default content"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Reset Defaults
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0153bf] hover:bg-[#0047a6] transition-all shadow-sm hover:shadow disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Publishing...' : 'Save & Publish'}
          </button>
        </div>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        {[
          { id: 'overview', label: 'Overview & Sections', icon: Layers },
          { id: 'hero', label: 'Hero Section', icon: Sparkles },
          { id: 'showcase', label: 'Product Showcase', icon: Layers },
          { id: 'capabilities', label: 'Capabilities Grid', icon: Layers },
          { id: 'community', label: 'Our Community', icon: Layers },
          { id: 'media', label: 'Managed Media', icon: ImageIcon },
          { id: 'preview', label: 'Live Preview', icon: Eye },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 py-3 px-4 font-semibold text-xs tracking-wide transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#0153bf] text-[#0153bf] bg-blue-50/50 rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-[#0a1931] hover:border-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & SECTION ORDER */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
                Managed Sections
              </span>
              <p className="text-3xl font-black text-[#0a1931]">
                {content.section_order.length}{' '}
                <span className="text-sm font-semibold text-emerald-600">Active</span>
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Hero, Philosophy Showcase, Capabilities, and Community
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
                Editable Content Blocks
              </span>
              <p className="text-3xl font-black text-[#0153bf]">28+</p>
              <p className="text-xs text-slate-500 mt-2">
                Headings, subtitles, copy paragraphs, CTAs, tags, and stats
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
                Managed Visual Media
              </span>
              <p className="text-3xl font-black text-[#1637ab]">7 Assets</p>
              <p className="text-xs text-slate-500 mt-2">
                Hero background, 3 cover cards, and 3 community avatar vectors
              </p>
            </div>
          </div>

          {/* Section Management Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-[#0a1931]">Home Page Section Arrangement</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Reorder sections or toggle their visibility on the public website.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {content.section_order.map((secKey, idx) => {
                const sectionNames: Record<string, { title: string; desc: string }> = {
                  hero: {
                    title: 'Hero / Introduction Section',
                    desc: 'Full-viewport width branded hero artwork with headline, supporting text, and action buttons.',
                  },
                  showcase: {
                    title: 'Philosophy & Product Showcase',
                    desc: 'Three Notched Project Cards (Product-First, Travel Innovation TripO, Technology-Driven).',
                  },
                  capabilities: {
                    title: 'Capabilities Grid with Hover Effects',
                    desc: '8-feature capabilities grid showcasing engineering, AI, scalability, and UX competencies.',
                  },
                  community: {
                    title: 'Our Community Section',
                    desc: 'Multiline community headline with interactive avatar tooltips and 4 key indicators.',
                  },
                };

                const info = sectionNames[secKey] || { title: secKey, desc: 'Section block' };
                const isVisible =
                  secKey === 'hero'
                    ? content.hero.is_visible
                    : secKey === 'showcase'
                    ? content.showcase.is_visible
                    : secKey === 'capabilities'
                    ? content.capabilities.is_visible
                    : content.community.is_visible;

                return (
                  <div
                    key={secKey}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 transition-all gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-500">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm text-[#0a1931]">{info.title}</h3>
                          {!isVisible && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200 text-gray-700">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{info.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Section Visibility Switch */}
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isVisible}
                          onChange={(e) => {
                            const val = e.target.checked;
                            if (secKey === 'hero') {
                              setContent((p) => ({ ...p, hero: { ...p.hero, is_visible: val } }));
                            } else if (secKey === 'showcase') {
                              setContent((p) => ({ ...p, showcase: { ...p.showcase, is_visible: val } }));
                            } else if (secKey === 'capabilities') {
                              setContent((p) => ({ ...p, capabilities: { ...p.capabilities, is_visible: val } }));
                            } else if (secKey === 'community') {
                              setContent((p) => ({ ...p, community: { ...p.community, is_visible: val } }));
                            }
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0153bf]" />
                      </label>

                      {/* Move Up/Down Controls */}
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, 'up')}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#0153bf] disabled:opacity-30"
                        title="Move Section Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === content.section_order.length - 1}
                        onClick={() => moveSection(idx, 'down')}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#0153bf] disabled:opacity-30"
                        title="Move Section Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => setActiveTab(secKey as typeof activeTab)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-[#0153bf] hover:bg-blue-50 transition-colors"
                      >
                        Edit Fields
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HERO SECTION */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0a1931]">Hero / Introduction Section</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage the main corporate headline, supporting messaging, call-to-actions, and background artwork.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
              <span>Section Visible</span>
              <input
                type="checkbox"
                checked={content.hero.is_visible}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, is_visible: e.target.checked } }))
                }
                className="w-4 h-4 text-[#0153bf] rounded focus:ring-blue-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Eyebrow Text
              </label>
              <input
                type="text"
                value={content.hero.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Headline (Line 1 - Deep Navy)
              </label>
              <input
                type="text"
                value={content.hero.headline_line1}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, headline_line1: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Headline (Line 2 - Electric Blue)
              </label>
              <input
                type="text"
                value={content.hero.headline_line2}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, headline_line2: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0153bf] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Supporting Paragraph
              </label>
              <textarea
                rows={3}
                value={content.hero.description}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, description: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* CTAs */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Primary CTA Button Label
              </label>
              <input
                type="text"
                value={content.hero.primary_cta_text}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, primary_cta_text: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Primary CTA Target Route
              </label>
              <input
                type="text"
                value={content.hero.primary_cta_link}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, primary_cta_link: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Secondary CTA Button Label
              </label>
              <input
                type="text"
                value={content.hero.secondary_cta_text}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, secondary_cta_text: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Secondary CTA Target Route
              </label>
              <input
                type="text"
                value={content.hero.secondary_cta_link}
                onChange={(e) =>
                  setContent((p) => ({ ...p, hero: { ...p.hero, secondary_cta_link: e.target.value } }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            {/* Hero Background Artwork */}
            <div className="md:col-span-2 pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Hero Background Artwork (Full-Viewport Width)
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-2xl border border-slate-200 bg-slate-50">
                <div className="w-48 h-24 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0 relative">
                  <img
                    src={content.hero.background_image}
                    alt="Hero artwork preview"
                    className="w-full h-full object-cover object-right"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-mono text-slate-600 truncate">{content.hero.background_image}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingField === 'hero_bg'}
                      onClick={() => triggerImageUpload('hero_bg')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0153bf] text-white hover:bg-[#0047a6] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === 'hero_bg' ? 'Uploading...' : 'Upload Replacement'}
                    </button>
                    {content.hero.background_image !== '/hero-bg.png' && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            hero: { ...p.hero, background_image: '/hero-bg.png' },
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-600"
                      >
                        Reset to Original
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Supports PNG, JPG, WEBP, SVG (Max 5MB). Maintains 100% responsive cover ratio.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCT SHOWCASE */}
      {activeTab === 'showcase' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0a1931]">Philosophy &amp; Product Showcase</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage section header and the 3 Notched Project Cards (Product-First, TripO Travel Innovation, Technology-Driven).
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
              <span>Section Visible</span>
              <input
                type="checkbox"
                checked={content.showcase.is_visible}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    showcase: { ...p.showcase, is_visible: e.target.checked },
                  }))
                }
                className="w-4 h-4 text-[#0153bf] rounded focus:ring-blue-500"
              />
            </label>
          </div>

          {/* Section Heading & Subtitle */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Section Heading
              </label>
              <input
                type="text"
                value={content.showcase.heading}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    showcase: { ...p.showcase, heading: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Section Description
              </label>
              <textarea
                rows={3}
                value={content.showcase.description}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    showcase: { ...p.showcase, description: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* The 3 Cards */}
          <div className="space-y-6 pt-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0153bf]">
              Notched Project Cards (3 Cards)
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {content.showcase.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#0153bf]">CARD {idx + 1}</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-600">
                      <span>Active</span>
                      <input
                        type="checkbox"
                        checked={card.is_visible}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setContent((p) => ({
                            ...p,
                            showcase: {
                              ...p.showcase,
                              cards: p.showcase.cards.map((c) =>
                                c.id === card.id ? { ...c, is_visible: val } : c
                              ),
                            },
                          }));
                        }}
                        className="rounded text-blue-600"
                      />
                    </label>
                  </div>

                  {/* Card Cover Preview & Upload */}
                  <div className="space-y-2">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-300 bg-white relative">
                      <img src={card.image} alt={card.image_alt} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingField === `card_image_${card.id}`}
                        onClick={() => triggerImageUpload(`card_image_${card.id}`)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        <Upload className="w-3 h-3 text-[#0153bf]" />
                        {uploadingField === `card_image_${card.id}` ? 'Uploading...' : 'Replace Cover'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          showcase: {
                            ...p.showcase,
                            cards: p.showcase.cards.map((c) =>
                              c.id === card.id ? { ...c, title: val } : c
                            ),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={card.badge}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          showcase: {
                            ...p.showcase,
                            cards: p.showcase.cards.map((c) =>
                              c.id === card.id ? { ...c, badge: val } : c
                            ),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Tags (Comma Separated)
                    </label>
                    <input
                      type="text"
                      value={card.tags.join(', ')}
                      onChange={(e) => {
                        const val = e.target.value.split(',').map((t) => t.trim()).filter(Boolean);
                        setContent((p) => ({
                          ...p,
                          showcase: {
                            ...p.showcase,
                            cards: p.showcase.cards.map((c) =>
                              c.id === card.id ? { ...c, tags: val } : c
                            ),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={card.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          showcase: {
                            ...p.showcase,
                            cards: p.showcase.cards.map((c) =>
                              c.id === card.id ? { ...c, description: val } : c
                            ),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Target URL / Route
                    </label>
                    <input
                      type="text"
                      value={card.link}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          showcase: {
                            ...p.showcase,
                            cards: p.showcase.cards.map((c) =>
                              c.id === card.id ? { ...c, link: val } : c
                            ),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CAPABILITIES GRID */}
      {activeTab === 'capabilities' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0a1931]">Capabilities Section (8 Feature Cards)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage the capabilities section header and all eight feature cards with hover animations.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
              <span>Section Visible</span>
              <input
                type="checkbox"
                checked={content.capabilities.is_visible}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    capabilities: { ...p.capabilities, is_visible: e.target.checked },
                  }))
                }
                className="w-4 h-4 text-[#0153bf] rounded focus:ring-blue-500"
              />
            </label>
          </div>

          {/* Section Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Eyebrow
              </label>
              <input
                type="text"
                value={content.capabilities.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    capabilities: { ...p.capabilities, eyebrow: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Section Heading
              </label>
              <input
                type="text"
                value={content.capabilities.heading}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    capabilities: { ...p.capabilities, heading: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Subtitle
              </label>
              <textarea
                rows={2}
                value={content.capabilities.subtitle}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    capabilities: { ...p.capabilities, subtitle: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* 8 Feature Items */}
          <div className="pt-4 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0153bf]">
              Features (8 Items)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.capabilities.features.map((feat, idx) => (
                <div
                  key={feat.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">FEATURE {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={feat.icon_name}
                        onChange={(e) => {
                          const iconVal = e.target.value;
                          setContent((p) => ({
                            ...p,
                            capabilities: {
                              ...p.capabilities,
                              features: p.capabilities.features.map((f) =>
                                f.id === feat.id ? { ...f, icon_name: iconVal } : f
                              ),
                            },
                          }));
                        }}
                        className="text-xs px-2 py-1 rounded border border-slate-300 bg-white"
                      >
                        <option value="terminal">Terminal / Code</option>
                        <option value="brain">Brain / AI</option>
                        <option value="server">Server / Cloud</option>
                        <option value="plane">Plane / Travel</option>
                        <option value="code">Code / Development</option>
                        <option value="users">Users / People</option>
                        <option value="shield">Shield / Security</option>
                        <option value="rocket">Rocket / Innovation</option>
                      </select>
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={feat.is_visible}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setContent((p) => ({
                              ...p,
                              capabilities: {
                                ...p.capabilities,
                                features: p.capabilities.features.map((f) =>
                                  f.id === feat.id ? { ...f, is_visible: val } : f
                                ),
                              },
                            }));
                          }}
                          className="rounded text-blue-600"
                        />
                      </label>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={feat.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((p) => ({
                        ...p,
                        capabilities: {
                          ...p.capabilities,
                          features: p.capabilities.features.map((f) =>
                            f.id === feat.id ? { ...f, title: val } : f
                          ),
                        },
                      }));
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                    placeholder="Feature Title"
                  />

                  <textarea
                    rows={2}
                    value={feat.description}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((p) => ({
                        ...p,
                        capabilities: {
                          ...p.capabilities,
                          features: p.capabilities.features.map((f) =>
                            f.id === feat.id ? { ...f, description: val } : f
                          ),
                        },
                      }));
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                    placeholder="Feature Description"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: OUR COMMUNITY */}
      {activeTab === 'community' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0a1931]">Our Community Section</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage the community headline, inline avatar tooltips, and 4 statistical indicators.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
              <span>Section Visible</span>
              <input
                type="checkbox"
                checked={content.community.is_visible}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    community: { ...p.community, is_visible: e.target.checked },
                  }))
                }
                className="w-4 h-4 text-[#0153bf] rounded focus:ring-blue-500"
              />
            </label>
          </div>

          {/* Badge & Headline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Badge Text
              </label>
              <input
                type="text"
                value={content.community.badge}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    community: { ...p.community, badge: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Multiline Headline
              </label>
              <textarea
                rows={3}
                value={content.community.headline}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    community: { ...p.community, headline: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold leading-relaxed"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Supporting Description
              </label>
              <textarea
                rows={2}
                value={content.community.description}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    community: { ...p.community, description: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* 3 Avatars Editor */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0153bf]">
              Community Avatars (3 Items with Hover Tooltips)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {content.community.avatars.map((av) => (
                <div key={av.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={av.image}
                      alt={av.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 bg-white"
                    />
                    <div>
                      <button
                        type="button"
                        disabled={uploadingField === `avatar_image_${av.id}`}
                        onClick={() => triggerImageUpload(`avatar_image_${av.id}`)}
                        className="px-2.5 py-1 rounded text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3 text-blue-600" />
                        {uploadingField === `avatar_image_${av.id}` ? 'Uploading...' : 'Upload Avatar'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Name</label>
                    <input
                      type="text"
                      value={av.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            avatars: p.community.avatars.map((a) => (a.id === av.id ? { ...a, name: val } : a)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Role</label>
                    <input
                      type="text"
                      value={av.role}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            avatars: p.community.avatars.map((a) => (a.id === av.id ? { ...a, role: val } : a)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tooltip Quote</label>
                    <textarea
                      rows={2}
                      value={av.quote}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            avatars: p.community.avatars.map((a) => (a.id === av.id ? { ...a, quote: val } : a)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs italic"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Statistics / Indicators Editor */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0153bf]">
              Community Indicators &amp; Statistics (4 Columns)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {content.community.stats.map((st) => (
                <div key={st.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tag</label>
                    <input
                      type="text"
                      value={st.tag}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            stats: p.community.stats.map((s) => (s.id === st.id ? { ...s, tag: val } : s)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1 rounded-lg border border-slate-200 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Highlight Value</label>
                    <input
                      type="text"
                      value={st.value}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            stats: p.community.stats.map((s) => (s.id === st.id ? { ...s, value: val } : s)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1 rounded-lg border border-slate-200 text-xs font-bold text-[#0153bf]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Title</label>
                    <input
                      type="text"
                      value={st.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            stats: p.community.stats.map((s) => (s.id === st.id ? { ...s, title: val } : s)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={st.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((p) => ({
                          ...p,
                          community: {
                            ...p.community,
                            stats: p.community.stats.map((s) => (s.id === st.id ? { ...s, description: val } : s)),
                          },
                        }));
                      }}
                      className="w-full px-3 py-1 rounded-lg border border-slate-200 text-xs text-slate-600"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MANAGED MEDIA LIBRARY */}
      {activeTab === 'media' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#0a1931]">Home Page Media Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review and replace every image asset referenced by existing home page sections.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Hero Background */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase block">
                Hero Section
              </span>
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-300 bg-white">
                <img
                  src={content.hero.background_image}
                  alt="Hero Artwork"
                  className="w-full h-full object-cover object-right"
                />
              </div>
              <p className="text-xs font-bold text-slate-800">Hero Background Artwork</p>
              <p className="text-[11px] font-mono text-slate-500 truncate">{content.hero.background_image}</p>
              <button
                type="button"
                onClick={() => triggerImageUpload('hero_bg')}
                className="w-full py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-blue-600" />
                Upload New Image
              </button>
            </div>

            {/* 3 Showcase Cards */}
            {content.showcase.cards.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase block">
                  Product Showcase
                </span>
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-300 bg-white">
                  <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                </div>
                <p className="text-xs font-bold text-slate-800">{c.title} Cover</p>
                <p className="text-[11px] font-mono text-slate-500 truncate">{c.image}</p>
                <button
                  type="button"
                  onClick={() => triggerImageUpload(`card_image_${c.id}`)}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  Upload New Image
                </button>
              </div>
            ))}

            {/* 3 Community Avatars */}
            {content.community.avatars.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase block">
                  Our Community
                </span>
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-slate-300 bg-white">
                  <img src={a.image} alt={a.name} className="w-full h-full object-cover" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-800">{a.name}</p>
                  <p className="text-[11px] text-slate-500">{a.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerImageUpload(`avatar_image_${a.id}`)}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  Upload New Avatar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: LIVE PREVIEW */}
      {activeTab === 'preview' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0a1931]">Live Content Preview</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review how your draft text and images will render on the public home page before publishing.
              </p>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-[#0153bf] hover:bg-blue-100 transition-colors"
            >
              <span>Open Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-100 p-2 sm:p-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 overflow-hidden divide-y divide-slate-100">
              {/* Preview Hero */}
              {content.hero.is_visible && (
                <div
                  className="p-8 sm:p-12 bg-white bg-no-repeat bg-cover relative"
                  style={{ backgroundImage: `url('${content.hero.background_image}')` }}
                >
                  <div className="max-w-xl relative z-10">
                    <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#1637ab] mb-3">
                      {content.hero.eyebrow}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold mb-4 leading-tight">
                      <span className="text-[#0a1931] block">{content.hero.headline_line1}</span>
                      <span className="text-[#0153bf] block">{content.hero.headline_line2}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                      {content.hero.description}
                    </p>
                    <div className="flex gap-3">
                      <span className="px-4 py-2 rounded-full text-xs font-bold bg-[#0153bf] text-white">
                        {content.hero.primary_cta_text} &rarr;
                      </span>
                      <span className="px-4 py-2 rounded-full text-xs font-bold border border-slate-300 text-slate-700">
                        {content.hero.secondary_cta_text}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Preview Showcase */}
              {content.showcase.is_visible && (
                <div className="p-8 bg-[#f8fafc]/50">
                  <div className="max-w-2xl mx-auto text-center mb-8">
                    <h2 className="text-xl font-extrabold text-[#0a1931]">{content.showcase.heading}</h2>
                    <p className="text-xs text-slate-600 mt-2">{content.showcase.description}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {content.showcase.cards.filter((c) => c.is_visible).map((c) => (
                      <div key={c.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                        <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-3">
                          <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full inline-block mb-1.5">
                          {c.badge}
                        </span>
                        <h3 className="font-bold text-sm text-[#0a1931] mb-1">{c.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Capabilities */}
              {content.capabilities.is_visible && (
                <div className="p-8 bg-white">
                  <div className="max-w-2xl mx-auto text-center mb-6">
                    <span className="text-[11px] font-bold text-blue-700 uppercase tracking-widest block mb-1">
                      {content.capabilities.eyebrow}
                    </span>
                    <h2 className="text-xl font-extrabold text-[#0a1931]">{content.capabilities.heading}</h2>
                    <p className="text-xs text-slate-600 mt-1">{content.capabilities.subtitle}</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {content.capabilities.features.filter((f) => f.is_visible).map((f) => (
                      <div key={f.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                        <p className="font-bold text-xs text-[#0a1931]">{f.title}</p>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{f.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Community */}
              {content.community.is_visible && (
                <div className="p-8 bg-slate-50/80">
                  <div className="max-w-2xl mx-auto text-center mb-6">
                    <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-white text-blue-700 border border-blue-100 inline-block mb-2">
                      {content.community.badge}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#0a1931] leading-snug">
                      {content.community.headline}
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {content.community.stats.map((s) => (
                      <div key={s.id} className="p-3 rounded-xl bg-white border border-slate-200">
                        <span className="text-[9px] font-bold uppercase text-slate-400 block">{s.tag}</span>
                        <p className="text-sm font-black text-[#0153bf] mt-0.5">{s.value}</p>
                        <p className="text-[11px] font-semibold text-slate-700">{s.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Resetting to Defaults */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0a1931]">Reset to Factory Default Content?</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              This action will reset all section headings, descriptions, buttons, and image paths across the home page back to their original MID Technology defaults. Any unsaved edits will be lost.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
