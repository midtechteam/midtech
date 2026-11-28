import { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  Target,
  Eye,
} from 'lucide-react';
import type { AboutPageData, AboutValueItem } from '../../types';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const defaultAbout: AboutPageData = {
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

const AVAILABLE_ICONS = ['Lightbulb', 'Users', 'Target', 'Zap', 'Heart', 'Eye'];

export default function AboutPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<AboutPageData>(defaultAbout);
  const [initialContent, setInitialContent] = useState<AboutPageData>(defaultAbout);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/about')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch About page content');
        return res.json();
      })
      .then((data: AboutPageData) => {
        if (isMounted && data && data.header) {
          setContent(data);
          setInitialContent(data);
        }
      })
      .catch((err) => {
        console.warn('Using default about content:', err);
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
      const res = await fetch('/api/v1/admin/pages/about', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(content),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update about page' }));
        throw new Error(errorData.detail || 'Failed to save About page content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('page-about', updated);
      queryClient.setQueryData(['page-about'], updated);
      queryClient.invalidateQueries({ queryKey: ['page-about'] });
      setStatusMessage({ type: 'success', text: 'About page content successfully saved and published!' });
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

  const handleAddParagraph = () => {
    setContent((prev) => ({
      ...prev,
      story: {
        ...prev.story,
        paragraphs: [...prev.story.paragraphs, 'New story paragraph content...'],
      },
    }));
  };

  const handleRemoveParagraph = (index: number) => {
    setContent((prev) => ({
      ...prev,
      story: {
        ...prev.story,
        paragraphs: prev.story.paragraphs.filter((_, i) => i !== index),
      },
    }));
  };

  const handleUpdateParagraph = (index: number, val: string) => {
    setContent((prev) => {
      const updated = [...prev.story.paragraphs];
      updated[index] = val;
      return {
        ...prev,
        story: {
          ...prev.story,
          paragraphs: updated,
        },
      };
    });
  };

  const handleAddValue = () => {
    const newItem: AboutValueItem = {
      id: `val-${Date.now()}`,
      icon: 'Lightbulb',
      title: 'New Value',
      desc: 'Description of the principle that guides our work.',
    };
    setContent((prev) => ({
      ...prev,
      values: [...prev.values, newItem],
    }));
  };

  const handleUpdateValue = (id: string, updates: Partial<AboutValueItem>) => {
    setContent((prev) => ({
      ...prev,
      values: prev.values.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    }));
  };

  const handleDeleteValue = (id: string) => {
    setContent((prev) => ({
      ...prev,
      values: prev.values.filter((v) => v.id !== id),
    }));
    setDeleteConfirmId(null);
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading About page content...</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-mid-navy">About Page Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage heading, story, mission, vision, TripO relationship, and company values.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/about"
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

      {/* 1. Header Section */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3">Page Header</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Eyebrow Tag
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
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue focus:ring-1 focus:ring-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Main Title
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
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue focus:ring-1 focus:ring-mid-blue"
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
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue focus:ring-1 focus:ring-mid-blue"
          />
        </div>
      </div>

      {/* 2. Story Section */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-lg font-bold text-mid-navy">Our Story Section</h3>
          <button
            onClick={handleAddParagraph}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid-blue hover:text-blue-700"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Paragraph
          </button>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Story Title
          </label>
          <input
            type="text"
            value={content.story.title}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                story: { ...prev.story, title: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue focus:ring-1 focus:ring-mid-blue"
          />
        </div>
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
            Story Paragraphs
          </label>
          {content.story.paragraphs.map((para, index) => (
            <div key={index} className="flex gap-2 items-start">
              <span className="text-xs font-bold text-slate-400 mt-2 shrink-0 w-6">#{index + 1}</span>
              <textarea
                rows={3}
                value={para}
                onChange={(e) => handleUpdateParagraph(index, e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue focus:ring-1 focus:ring-mid-blue"
              />
              <button
                type="button"
                onClick={() => handleRemoveParagraph(index)}
                disabled={content.story.paragraphs.length <= 1}
                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
                title="Delete paragraph"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Mission & Vision */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-mid-blue" />
            Our Mission
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={content.mission.title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  mission: { ...prev.mission, title: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={content.mission.description}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  mission: { ...prev.mission, description: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3 flex items-center gap-2">
            <Eye className="w-5 h-5 text-mid-blue" />
            Our Vision
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={content.vision.title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  vision: { ...prev.vision, title: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={content.vision.description}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  vision: { ...prev.vision, description: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
      </div>

      {/* 4. MID & TripO Relationship */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3">MID &amp; TripO Relationship</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Section Title
            </label>
            <input
              type="text"
              value={content.relationship.title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  relationship: { ...prev.relationship, title: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Button Text
            </label>
            <input
              type="text"
              value={content.relationship.button_text}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  relationship: { ...prev.relationship, button_text: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Button URL
            </label>
            <input
              type="text"
              value={content.relationship.button_url}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  relationship: { ...prev.relationship, button_url: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Relationship Description
          </label>
          <textarea
            rows={3}
            value={content.relationship.description}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                relationship: { ...prev.relationship, description: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
          />
        </div>
      </div>

      {/* 5. Values Section (CRUD) */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-mid-navy">Our Core Values ({content.values.length})</h3>
            <p className="text-xs text-slate-500 mt-0.5">Edit existing principles or add new company values.</p>
          </div>
          <button
            onClick={handleAddValue}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-mid-blue hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Value
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {content.values.map((val) => (
            <div key={val.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3 relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <select
                    value={val.icon}
                    onChange={(e) => handleUpdateValue(val.id, { icon: e.target.value })}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={val.title}
                    onChange={(e) => handleUpdateValue(val.id, { title: e.target.value })}
                    placeholder="Value Title"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold text-mid-navy bg-white"
                  />
                </div>
                {deleteConfirmId === val.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDeleteValue(val.id)}
                      className="px-2 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 text-xs text-slate-600 bg-gray-200 hover:bg-gray-300 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(val.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                    title="Delete value"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <textarea
                rows={2}
                value={val.desc}
                onChange={(e) => handleUpdateValue(val.id, { desc: e.target.value })}
                placeholder="Description of the value..."
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs text-slate-600 bg-white focus:border-mid-blue"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
