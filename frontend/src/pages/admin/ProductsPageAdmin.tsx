import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  X,
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { ProductsPageData, ProductItemData, ProductImageFit } from '../../types';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';

const IMAGE_FIT_OPTIONS: {
  value: ProductImageFit;
  label: string;
  hint: string;
  description: string;
}[] = [
  {
    value: 'cover',
    label: 'Cover',
    hint: 'Fill & crop overflow',
    description: 'Fill the entire image container while maintaining aspect ratio. Crop overflow when necessary.',
  },
  {
    value: 'contain',
    label: 'Contain / Full Fit',
    hint: 'Entire image, no crop',
    description: 'Display the complete image inside the container without cropping. Empty space may remain.',
  },
  {
    value: 'fill',
    label: 'Fill / Stretch',
    hint: 'Fill container (distorts)',
    description: 'Fill the entire container, allowing image proportions to change if necessary (may distort).',
  },
  {
    value: 'original',
    label: 'Original Size',
    hint: 'Natural dimensions',
    description: 'Display the image at its natural dimensions constrained by the container limits.',
  },
];

const defaultProducts: ProductsPageData = {
  header: {
    eyebrow: 'Our Products',
    title: 'Products Built for People',
    description:
      'At MID Technology, we build digital platforms that make a real difference. Our product ecosystem is centered around connecting people, places and possibilities.',
  },
  products: [
    {
      id: 'tripo-001',
      name: 'TripO',
      slug: 'tripo',
      tagline: 'Travel, Redefined.',
      description:
        'TripO is a product of MID Technology Private Limited — an innovative travel platform designed to connect people with extraordinary travel experiences. TripO makes discovering, planning, and booking travel seamless and enjoyable.',
      features: [
        'Discover unique travel destinations',
        'Seamless trip planning and booking',
        'Personalized recommendations',
        'Community-driven travel insights',
        'Real-time travel information',
      ],
      url: 'https://tripoapp.in/',
      image_url: undefined,
      image_fit: 'contain',
      badge: 'A MID Technology Product',
      is_published: true,
    },
  ],
};

export default function ProductsPageAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState<ProductsPageData>(defaultProducts);
  const [initialContent, setInitialContent] = useState<ProductsPageData>(defaultProducts);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadTargetRef = useRef<string | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(initialContent);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/products')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch Products page content');
        return res.json();
      })
      .then((data: ProductsPageData) => {
        if (isMounted && data && data.products) {
          setContent(data);
          setInitialContent(data);
          if (data.products.length > 0) {
            setActiveProductId(data.products[0]?.id ?? null);
          }
        }
      })
      .catch((err) => {
        console.warn('Using default products content:', err);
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
      const res = await fetch('/api/v1/admin/pages/products', {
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
        const errorData = await res.json().catch(() => ({ detail: 'Failed to update products' }));
        throw new Error(errorData.detail || 'Failed to save Products page content');
      }

      const updated = await res.json();
      setContent(updated);
      setInitialContent(updated);
      setCachedData('page-products', updated);
      queryClient.setQueryData(['page-products'], updated);
      queryClient.invalidateQueries({ queryKey: ['page-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setStatusMessage({ type: 'success', text: 'Products page content successfully saved and published!' });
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

  const handleAddProduct = () => {
    const newId = `prod-${Date.now()}`;
    const newProduct: ProductItemData = {
      id: newId,
      name: 'New Product',
      slug: `new-product-${Date.now().toString().slice(-4)}`,
      tagline: 'Innovative Digital Solution',
      description: 'Comprehensive product description highlighting user value and technological capability.',
      features: ['Feature highlight 1', 'Feature highlight 2', 'Feature highlight 3'],
      url: 'https://',
      image_url: undefined,
      image_fit: 'contain',
      badge: 'A MID Technology Product',
      is_published: true,
    };

    setContent((prev) => ({
      ...prev,
      products: [...prev.products, newProduct],
    }));
    setActiveProductId(newId);
  };

  const handleUpdateProduct = (id: string, updates: Partial<ProductItemData>) => {
    setContent((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  const handleDeleteProduct = (id: string) => {
    setContent((prev) => {
      const filtered = prev.products.filter((p) => p.id !== id);
      if (activeProductId === id) {
        setActiveProductId(filtered.length > 0 ? (filtered[0]?.id ?? null) : null);
      }
      return { ...prev, products: filtered };
    });
    setDeleteConfirmId(null);
  };

  const handleTriggerUpload = (productId: string) => {
    activeUploadTargetRef.current = productId;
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
      handleUpdateProduct(targetId, { image_url: result.url });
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

  const handleAddFeature = (productId: string) => {
    const prod = content.products.find((p) => p.id === productId);
    if (!prod) return;
    handleUpdateProduct(productId, {
      features: [...(prod.features || []), 'New feature description'],
    });
  };

  const handleUpdateFeature = (productId: string, featureIndex: number, value: string) => {
    const prod = content.products.find((p) => p.id === productId);
    if (!prod) return;
    const updated = [...prod.features];
    updated[featureIndex] = value;
    handleUpdateProduct(productId, { features: updated });
  };

  const handleRemoveFeature = (productId: string, featureIndex: number) => {
    const prod = content.products.find((p) => p.id === productId);
    if (!prod) return;
    handleUpdateProduct(productId, {
      features: prod.features.filter((_, i) => i !== featureIndex),
    });
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Products page content...</div>;
  }

  const activeProduct = content.products.find((p) => p.id === activeProductId) || content.products[0];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Hidden file input for image uploads */}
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
          <h2 className="text-2xl font-bold text-mid-navy">Products Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage product listings, details, media, features, and publication status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/products"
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

      {/* 2. Products List and Detailed Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-mid-navy">Products ({content.products.length})</h3>
            <p className="text-xs text-slate-500">Select a product to edit its content and image.</p>
          </div>
          <button
            onClick={handleAddProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0153bf] text-white hover:bg-[#0047a6] transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Product
          </button>
        </div>

        {/* Product Selector Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {content.products.map((p) => {
            const isSelected = activeProduct?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActiveProductId(p.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-mid-navy text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-gray-200 hover:border-blue-300'
                }`}
              >
                <span>{p.name || 'Untitled Product'}</span>
                {p.is_published ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="Published" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-300" title="Draft" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Product Form */}
        {activeProduct && (
          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-mid-blue">
                  ID: {activeProduct.id}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateProduct(activeProduct.id, {
                      is_published: !activeProduct.is_published,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeProduct.is_published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {activeProduct.is_published ? (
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

              {deleteConfirmId === activeProduct.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-600 font-semibold">Confirm delete?</span>
                  <button
                    onClick={() => handleDeleteProduct(activeProduct.id)}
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
                  onClick={() => setDeleteConfirmId(activeProduct.id)}
                  disabled={content.products.length <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Product
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Product Name
                </label>
                <input
                  type="text"
                  value={activeProduct.name}
                  onChange={(e) => handleUpdateProduct(activeProduct.id, { name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={activeProduct.slug}
                  onChange={(e) => handleUpdateProduct(activeProduct.id, { slug: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  value={activeProduct.tagline}
                  onChange={(e) => handleUpdateProduct(activeProduct.id, { tagline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={activeProduct.badge || ''}
                  onChange={(e) => handleUpdateProduct(activeProduct.id, { badge: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={activeProduct.description}
                onChange={(e) => handleUpdateProduct(activeProduct.id, { description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Product Website URL
              </label>
              <input
                type="text"
                value={activeProduct.url || ''}
                onChange={(e) => handleUpdateProduct(activeProduct.id, { url: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm focus:border-mid-blue"
              />
            </div>

            {/* Image Management */}
            <div className="pt-2 border-t border-gray-100 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
                  Product Image / Visual
                </label>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="w-36 h-28 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 relative">
                    {activeProduct.image_url ? (
                      <>
                        <img
                          src={activeProduct.image_url}
                          alt={activeProduct.name}
                          className={
                            (activeProduct.image_fit || 'contain') === 'cover'
                              ? 'w-full h-full object-cover'
                              : (activeProduct.image_fit || 'contain') === 'fill'
                              ? 'w-full h-full object-fill'
                              : (activeProduct.image_fit || 'contain') === 'original'
                              ? 'max-w-full max-h-full w-auto h-auto object-scale-down p-2'
                              : 'w-full h-full object-contain p-2'
                          }
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-black/60 text-white uppercase tracking-wider pointer-events-none">
                          {activeProduct.image_fit || 'contain'}
                        </span>
                      </>
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                        <span className="text-[10px]">No image</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTriggerUpload(activeProduct.id)}
                        disabled={uploadingId === activeProduct.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-gray-300 hover:bg-gray-50 text-slate-700 shadow-sm"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingId === activeProduct.id ? 'Uploading...' : 'Upload Replacement'}
                      </button>
                      {activeProduct.image_url && (
                        <button
                          type="button"
                          onClick={() => handleUpdateProduct(activeProduct.id, { image_url: undefined })}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg text-xs"
                          title="Remove image"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Supports PNG, JPG, WEBP, or SVG up to 5MB.
                    </p>
                  </div>
                </div>
              </div>

              {/* Image Display Controls */}
              <div className="pt-3 border-t border-gray-100">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Image Display Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {IMAGE_FIT_OPTIONS.map((opt) => {
                    const currentFit = activeProduct.image_fit || 'contain';
                    const isSelected = currentFit === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleUpdateProduct(activeProduct.id, { image_fit: opt.value })}
                        className={`p-2.5 rounded-xl text-left border transition-all ${
                          isSelected
                            ? 'bg-mid-navy text-white border-mid-navy shadow-sm ring-1 ring-mid-navy/20'
                            : 'bg-white text-slate-700 border-gray-200 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                        title={opt.description}
                      >
                        <div className="text-xs font-bold truncate">{opt.label}</div>
                        <div
                          className={`text-[10px] mt-0.5 leading-tight ${
                            isSelected ? 'text-blue-200' : 'text-slate-400'
                          }`}
                        >
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {(activeProduct.image_fit || 'contain') === 'fill' && (
                  <p className="text-[11px] text-amber-600 mt-2 flex items-center gap-1.5 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Fill / Stretch: Fills the entire container, allowing image proportions to change (may distort image).
                  </p>
                )}
              </div>
            </div>

            {/* Key Features List */}
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Key Features ({activeProduct.features?.length || 0})
                </label>
                <button
                  type="button"
                  onClick={() => handleAddFeature(activeProduct.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-mid-blue hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Feature
                </button>
              </div>

              <div className="space-y-2">
                {activeProduct.features?.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-mid-blue shrink-0" />
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => handleUpdateFeature(activeProduct.id, idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:border-mid-blue"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(activeProduct.id, idx)}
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
    </div>
  );
}
