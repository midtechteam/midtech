import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  Upload,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { ServicesPageData, ServiceItemData } from '../../types';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const defaultServices: ServicesPageData = {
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

const AVAILABLE_ICONS = ['Code', 'Smartphone', 'Brain', 'Cog', 'Layers', 'Globe', 'Zap', 'Shield', 'Sparkles'];

export default function ServicesPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<ServicesPageData>(defaultServices);
  const [initialContent, setInitialContent] = useState<ServicesPageData>(defaultServices);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadTargetRef = useRef<string | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/services')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch Services page content');
        return res.json();
      })
      .then((data: ServicesPageData) => {
        if (isMounted && data && data.services) {
          setContent(data);
          setInitialContent(data);
          if (data.services.length > 0) {
            setActiveServiceId(data.services[0]?.id ?? null);
          }
        }
      })
      .catch((err) => {
        console.warn('Using default services content:', err);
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
      const res = await fetch('/api/v1/admin/pages/services', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(content),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update services' }));
        throw new Error(errorData.detail || 'Failed to save Services page content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('page-services', updated);
      queryClient.setQueryData(['page-services'], updated);
      queryClient.invalidateQueries({ queryKey: ['page-services'] });
      setStatusMessage({ type: 'success', text: 'Services page content successfully saved and published!' });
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

  const handleAddService = () => {
    const newId = `srv-${Date.now()}`;
    const newService: ServiceItemData = {
      id: newId,
      icon: 'Code',
      title: 'New Service',
      description: 'Comprehensive service overview describing client solutions, methodology, and technical excellence.',
      capabilities: ['Capability 1', 'Capability 2', 'Capability 3'],
      image_url: undefined,
      is_published: true,
    };

    setContent((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }));
    setActiveServiceId(newId);
  };

  const handleUpdateService = (id: string, updates: Partial<ServiceItemData>) => {
    setContent((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const handleDeleteService = (id: string) => {
    setContent((prev) => {
      const filtered = prev.services.filter((s) => s.id !== id);
      if (activeServiceId === id) {
        setActiveServiceId(filtered.length > 0 ? (filtered[0]?.id ?? null) : null);
      }
      return { ...prev, services: filtered };
    });
    setDeleteConfirmId(null);
  };

  const handleTriggerUpload = (serviceId: string) => {
    activeUploadTargetRef.current = serviceId;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = activeUploadTargetRef.current;
    if (!file || !targetId || !token) return;

    setUploadingId(targetId);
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
        const errorData = await res.json().catch(() => ({ detail: 'Failed to upload image' }));
        throw new Error(errorData.detail || 'Image upload failed');
      }

      const result = await res.json();
      handleUpdateService(targetId, { image_url: result.url });
      setStatusMessage({ type: 'success', text: `Image uploaded successfully: ${result.filename}` });
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error uploading image',
      });
    } finally {
      setUploadingId(null);
    }
  };

  const handleAddCapability = (serviceId: string) => {
    const srv = content.services.find((s) => s.id === serviceId);
    if (!srv) return;
    handleUpdateService(serviceId, {
      capabilities: [...(srv.capabilities || []), 'New capability item'],
    });
  };

  const handleUpdateCapability = (serviceId: string, capIndex: number, value: string) => {
    const srv = content.services.find((s) => s.id === serviceId);
    if (!srv) return;
    const updated = [...srv.capabilities];
    updated[capIndex] = value;
    handleUpdateService(serviceId, { capabilities: updated });
  };

  const handleRemoveCapability = (serviceId: string, capIndex: number) => {
    const srv = content.services.find((s) => s.id === serviceId);
    if (!srv) return;
    handleUpdateService(serviceId, {
      capabilities: srv.capabilities.filter((_, i) => i !== capIndex),
    });
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Services page content...</div>;
  }

  const activeService = content.services.find((s) => s.id === activeServiceId) || content.services[0];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
      />

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-mid-navy">Services Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage services catalog, capabilities, icons, media, and CTA block.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/services"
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

      {/* 2. Services List and Detailed Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-mid-navy">Services Catalog ({content.services.length})</h3>
            <p className="text-xs text-slate-500">Select a service to edit capabilities and details.</p>
          </div>
          <button
            onClick={handleAddService}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0153bf] text-white hover:bg-[#0047a6] transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Service
          </button>
        </div>

        {/* Service Selector Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {content.services.map((s) => {
            const isSelected = activeService?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveServiceId(s.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-mid-navy text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-gray-200 hover:border-blue-300'
                }`}
              >
                <span>{s.title || 'Untitled Service'}</span>
                {s.is_published ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="Published" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-300" title="Draft" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Service Form */}
        {activeService && (
          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-mid-blue">
                  ID: {activeService.id}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateService(activeService.id, {
                      is_published: !activeService.is_published,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeService.is_published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {activeService.is_published ? (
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

              {deleteConfirmId === activeService.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-600 font-semibold">Confirm delete?</span>
                  <button
                    onClick={() => handleDeleteService(activeService.id)}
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
                  onClick={() => setDeleteConfirmId(activeService.id)}
                  disabled={content.services.length <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Service
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Service Title
                </label>
                <input
                  type="text"
                  value={activeService.title}
                  onChange={(e) => handleUpdateService(activeService.id, { title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Icon
                </label>
                <select
                  value={activeService.icon}
                  onChange={(e) => handleUpdateService(activeService.id, { icon: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue bg-white"
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={activeService.description}
                onChange={(e) => handleUpdateService(activeService.id, { description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
              />
            </div>

            {/* Optional Service Media */}
            <div className="pt-2 border-t border-gray-100">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
                Service Icon / Image (Optional)
              </label>
              <div className="flex items-center gap-4">
                {activeService.image_url && (
                  <div className="w-16 h-16 rounded-lg border border-gray-200 p-2 bg-gray-50 flex items-center justify-center">
                    <img
                      src={activeService.image_url}
                      alt={activeService.title}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleTriggerUpload(activeService.id)}
                  disabled={uploadingId === activeService.id}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-gray-300 hover:bg-gray-50 text-slate-700 shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingId === activeService.id ? 'Uploading...' : 'Upload Image'}
                </button>
                {activeService.image_url && (
                  <button
                    type="button"
                    onClick={() => handleUpdateService(activeService.id, { image_url: undefined })}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg text-xs"
                    title="Remove custom image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Capabilities List */}
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Capabilities &amp; Deliverables ({activeService.capabilities?.length || 0})
                </label>
                <button
                  type="button"
                  onClick={() => handleAddCapability(activeService.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-mid-blue hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Capability
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeService.capabilities?.map((cap, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-mid-blue shrink-0" />
                    <input
                      type="text"
                      value={cap}
                      onChange={(e) => handleUpdateCapability(activeService.id, idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:border-mid-blue"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveCapability(activeService.id, idx)}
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

      {/* 3. Bottom CTA Section */}
      <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-mid-navy border-b border-gray-100 pb-3">Bottom Call-to-Action</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={content.cta.title}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  cta: { ...prev.cta, title: e.target.value },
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
              value={content.cta.button_text}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  cta: { ...prev.cta, button_text: e.target.value },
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
              value={content.cta.button_url}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  cta: { ...prev.cta, button_url: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            CTA Description
          </label>
          <textarea
            rows={2}
            value={content.cta.description}
            onChange={(e) =>
              setContent((prev) => ({
                ...prev,
                cta: { ...prev.cta, description: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
          />
        </div>
      </div>
    </div>
  );
}
