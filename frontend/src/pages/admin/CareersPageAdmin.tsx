import { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { CareersPageData, JobOpeningItemData, WhyJoinItemData } from '../../types';
import { getAuthHeaders, setCachedData, clearCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const defaultCareers: CareersPageData = {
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

export default function CareersPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<CareersPageData>(defaultCareers);
  const [initialContent, setInitialContent] = useState<CareersPageData>(defaultCareers);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/careers')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch Careers page content');
        return res.json();
      })
      .then((data: CareersPageData) => {
        if (isMounted && data && data.job_openings) {
          setContent(data);
          setInitialContent(data);
          if (data.job_openings.length > 0) {
            setActiveJobId(data.job_openings[0]?.id ?? null);
          }
        }
      })
      .catch((err) => {
        console.warn('Using default careers content:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async (contentToSave?: CareersPageData) => {
    if (!token) {
      setStatusMessage({ type: 'error', text: 'You must be authenticated as admin to save changes.' });
      return;
    }

    const payload = contentToSave ?? content;
    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/v1/admin/pages/careers', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('admin_token');
          window.location.href = '/admin/login?expired=1';
          return;
        }
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update careers' }));
        throw new Error(errorData.detail || 'Failed to save Careers page content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('page-careers', updated);
      clearCachedData('careers');
      queryClient.setQueryData(['page-careers'], updated);
      queryClient.invalidateQueries({ queryKey: ['page-careers'] });
      queryClient.invalidateQueries({ queryKey: ['careers'] });
      setStatusMessage({ type: 'success', text: 'Careers page content successfully saved and published!' });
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

  const handleAddJob = () => {
    const newId = `job-${Date.now()}`;
    const newJob: JobOpeningItemData = {
      id: newId,
      title: 'New Position Title',
      slug: `position-${Date.now().toString().slice(-4)}`,
      department: 'Engineering',
      location: 'Bengaluru, India (Hybrid)',
      employment_type: 'Full-time',
      description: 'Describe the position, day-to-day impact, role responsibilities, and team collaboration.',
      requirements: ['Requirement 1', 'Requirement 2', 'Requirement 3'],
      is_published: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setContent((prev) => ({
      ...prev,
      job_openings: [...prev.job_openings, newJob],
    }));
    setActiveJobId(newId);
  };

  const handleUpdateJob = (id: string, updates: Partial<JobOpeningItemData>) => {
    setContent((prev) => ({
      ...prev,
      job_openings: prev.job_openings.map((j) => (j.id === id ? { ...j, ...updates } : j)),
    }));
  };

  const handleDeleteJob = async (id: string) => {
    const filtered = content.job_openings.filter((j) => j.id !== id);
    const updatedContent: CareersPageData = {
      ...content,
      job_openings: filtered,
    };

    setContent(updatedContent);
    if (activeJobId === id) {
      setActiveJobId(filtered.length > 0 ? (filtered[0]?.id ?? null) : null);
    }
    setDeleteConfirmId(null);

    // Immediately persist deletion via page content endpoint and explicit delete route
    if (token) {
      // Best-effort call to individual delete route if exists
      try {
        await fetch(`/api/v1/admin/job-openings/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: getAuthHeaders(token),
        });
      } catch {
        // Fallback to saving whole content
      }
      await handleSave(updatedContent);
    }
  };

  const handleAddRequirement = (jobId: string) => {
    const job = content.job_openings.find((j) => j.id === jobId);
    if (!job) return;
    handleUpdateJob(jobId, {
      requirements: [...(job.requirements || []), 'New role requirement'],
    });
  };

  const handleUpdateRequirement = (jobId: string, reqIndex: number, value: string) => {
    const job = content.job_openings.find((j) => j.id === jobId);
    if (!job) return;
    const updated = [...job.requirements];
    updated[reqIndex] = value;
    handleUpdateJob(jobId, { requirements: updated });
  };

  const handleRemoveRequirement = (jobId: string, reqIndex: number) => {
    const job = content.job_openings.find((j) => j.id === jobId);
    if (!job) return;
    handleUpdateJob(jobId, {
      requirements: job.requirements.filter((_, i) => i !== reqIndex),
    });
  };

  const handleAddWhyJoin = () => {
    const newItem: WhyJoinItemData = {
      id: `wj-${Date.now()}`,
      title: 'New Benefit / Reason',
      desc: 'Description of why candidates should choose MID Technology.',
    };
    setContent((prev) => ({
      ...prev,
      why_join: {
        ...prev.why_join,
        items: [...prev.why_join.items, newItem],
      },
    }));
  };

  const handleUpdateWhyJoin = (id: string, updates: Partial<WhyJoinItemData>) => {
    setContent((prev) => ({
      ...prev,
      why_join: {
        ...prev.why_join,
        items: prev.why_join.items.map((it) => (it.id === id ? { ...it, ...updates } : it)),
      },
    }));
  };

  const handleRemoveWhyJoin = (id: string) => {
    setContent((prev) => ({
      ...prev,
      why_join: {
        ...prev.why_join,
        items: prev.why_join.items.filter((it) => it.id !== id),
      },
    }));
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Careers page content...</div>;
  }

  const activeJob = content.job_openings.find((j) => j.id === activeJobId) || content.job_openings[0];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-mid-navy">Careers &amp; Job Openings Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage page header, team culture highlights, and published job openings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Page
          </a>
          <button
            onClick={() => handleSave()}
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
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3">Careers Header</h3>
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
            Description
          </label>
          <textarea
            rows={2}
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

      {/* 2. Job Openings (CRUD) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-mid-navy">Job Openings ({content.job_openings.length})</h3>
            <p className="text-xs text-slate-500">Create, edit requirements, toggle publication status, or delete positions.</p>
          </div>
          <button
            onClick={handleAddJob}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0153bf] text-white hover:bg-[#0047a6] transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Job Opening
          </button>
        </div>

        {/* Position Selectors */}
        <div className="flex flex-wrap gap-2 pt-1">
          {content.job_openings.map((job) => {
            const isSelected = activeJob?.id === job.id;
            return (
              <button
                key={job.id}
                onClick={() => setActiveJobId(job.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-mid-navy text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-gray-200 hover:border-blue-300'
                }`}
              >
                <span>{job.title || 'Untitled Opening'}</span>
                {job.is_published ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="Published" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-300" title="Draft" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Job Editor */}
        {activeJob && (
          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-mid-blue">
                  ID: {activeJob.id.slice(0, 8)}...
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateJob(activeJob.id, {
                      is_published: !activeJob.is_published,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeJob.is_published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {activeJob.is_published ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Published
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Draft
                    </>
                  )}
                </button>
              </div>

              {deleteConfirmId === activeJob.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-600 font-semibold">Confirm delete?</span>
                  <button
                    onClick={() => handleDeleteJob(activeJob.id)}
                    className="px-3 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                  >
                    Yes, Delete
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-3 py-1 text-xs text-slate-600 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(activeJob.id)}
                  disabled={content.job_openings.length === 0}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Position
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Job Title
                </label>
                <input
                  type="text"
                  value={activeJob.title}
                  onChange={(e) => handleUpdateJob(activeJob.id, { title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={activeJob.slug}
                  onChange={(e) => handleUpdateJob(activeJob.id, { slug: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  value={activeJob.department}
                  onChange={(e) => handleUpdateJob(activeJob.id, { department: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={activeJob.location}
                  onChange={(e) => handleUpdateJob(activeJob.id, { location: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Employment Type
                </label>
                <select
                  value={activeJob.employment_type}
                  onChange={(e) => handleUpdateJob(activeJob.id, { employment_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue bg-white"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Job Description
              </label>
              <textarea
                rows={4}
                value={activeJob.description}
                onChange={(e) => handleUpdateJob(activeJob.id, { description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
              />
            </div>

            {/* Requirements List */}
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Requirements &amp; Qualifications ({activeJob.requirements?.length || 0})
                </label>
                <button
                  type="button"
                  onClick={() => handleAddRequirement(activeJob.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-mid-blue hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Requirement
                </button>
              </div>

              <div className="space-y-2">
                {activeJob.requirements?.map((req, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 w-5 text-right">{idx + 1}.</span>
                    <input
                      type="text"
                      value={req}
                      onChange={(e) => handleUpdateRequirement(activeJob.id, idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:border-mid-blue"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(activeJob.id, idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Why Join MID Section */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-mid-navy">Culture &amp; Benefits: &quot;Why Join MID&quot;</h3>
            <p className="text-xs text-slate-500">Edit or add cards displayed in the &quot;Why Join MID?&quot; section.</p>
          </div>
          <button
            onClick={handleAddWhyJoin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-mid-blue hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Card
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Section Title
          </label>
          <input
            type="text"
            value={content.why_join.title}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                why_join: { ...prev.why_join, title: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {content.why_join.items.map((it) => (
            <div key={it.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2 relative">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={it.title}
                  onChange={(e) => handleUpdateWhyJoin(it.id, { title: e.target.value })}
                  placeholder="Card Title"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold text-mid-navy bg-white"
                />
                <button
                  onClick={() => handleRemoveWhyJoin(it.id)}
                  disabled={content.why_join.items.length <= 1}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={it.desc}
                onChange={(e) => handleUpdateWhyJoin(it.id, { desc: e.target.value })}
                placeholder="Card description..."
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs text-slate-600 bg-white focus:border-mid-blue"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
