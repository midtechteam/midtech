import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Palette,
  Save,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Type,
  Undo2,
  Image as ImageIcon,
  Upload,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { getAuthHeaders, setCachedData } from '../../services/api';
import { useQueryClient } from '@tanstack/react-query';
import type {
  SectionStylesData,
  SectionStyleConfig,
  TypographyElementStyle,
} from '../../types';
import {
  getContrastRatio,
  getWcagRating,
  getSuggestedTypographyColors,
  normalizeHex,
} from '../../lib/colorUtils';

// Definition of website pages and their customizable sections
interface SectionDef {
  id: string;
  name: string;
  description: string;
  defaultBg: string;
  defaultTextColor: string;
  sampleHeading: string;
  sampleSubheading: string;
  sampleBody: string;
  sampleSupporting: string;
  sampleButton: string;
}

interface PageDef {
  id: string;
  name: string;
  sections: SectionDef[];
}

const PAGE_DEFINITIONS: PageDef[] = [
  {
    id: 'home',
    name: 'Home Page',
    sections: [
      {
        id: 'hero',
        name: 'Hero Section',
        description: 'Top hero section with background and brand value proposition',
        defaultBg: '#061425',
        defaultTextColor: '#FFFFFF',
        sampleHeading: 'Connecting People, Places & Possibilities',
        sampleSubheading: 'Product-Focused Technology Company',
        sampleBody: 'We build innovative digital platforms that solve real-world problems and enhance how people experience technology.',
        sampleSupporting: 'Trusted by modern enterprises & travelers nationwide',
        sampleButton: 'Explore Our Products',
      },
      {
        id: 'showcase',
        name: 'Product Showcase',
        description: 'Flagship product showcase and feature highlights',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Our Flagship Innovation: TripO',
        sampleSubheading: 'Redefining the Future of Travel',
        sampleBody: 'Discover how TripO is transforming digital travel experiences with real-time discovery and seamless booking.',
        sampleSupporting: 'Featured Product • Web & Mobile Platform',
        sampleButton: 'Visit TripO Platform',
      },
      {
        id: 'capabilities',
        name: 'Core Capabilities',
        description: 'Technology architecture, engineering, and digital expertise grid',
        defaultBg: '#F8FAFC',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Engineered for Scale & Performance',
        sampleSubheading: 'End-to-End Technology Stack',
        sampleBody: 'From modern cloud architecture to responsive cross-platform applications, our engineering powers high-impact digital experiences.',
        sampleSupporting: 'Cloud Native • AI Integration • High Availability',
        sampleButton: 'Learn More About Services',
      },
      {
        id: 'community',
        name: 'Community & Testimonials',
        description: 'User experiences, feedback, and ecosystem reach',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Built with Community at the Center',
        sampleSubheading: 'What Users Say About Our Platforms',
        sampleBody: 'Real experiences from travelers and partners using MID Technology products every day.',
        sampleSupporting: 'Join over 10,000+ satisfied users and explorers',
        sampleButton: 'Join the Community',
      },
    ],
  },
  {
    id: 'about',
    name: 'About Page',
    sections: [
      {
        id: 'header',
        name: 'Page Header',
        description: 'Introductory banner with company overview',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Building the Future of Digital Experiences',
        sampleSubheading: 'About MID Technology',
        sampleBody: 'MID Technology Private Limited is a product-focused technology company dedicated to building platforms that connect people and possibilities.',
        sampleSupporting: 'Founded on Innovation • Driven by Impact',
        sampleButton: 'Discover Our Story',
      },
      {
        id: 'story',
        name: 'Company Story',
        description: 'Founding journey, mission, and background story',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Our Story & Purpose',
        sampleSubheading: 'From Inception to Impact',
        sampleBody: 'Founded with a clear mission to build technology products that genuinely improve lives and solve real problems.',
        sampleSupporting: 'Continuous Innovation Since Day One',
        sampleButton: 'Read Full Story',
      },
      {
        id: 'mission-vision',
        name: 'Mission & Vision',
        description: 'Strategic statements on mission and long-term vision',
        defaultBg: '#F8FAFC',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Our Mission & Vision for Tomorrow',
        sampleSubheading: 'Guiding Principles',
        sampleBody: 'To become a leading technology enterprise known for platforms that redefine industries and empower people.',
        sampleSupporting: 'Global Perspective • User-Centric Focus',
        sampleButton: 'Explore Initiatives',
      },
      {
        id: 'relationship',
        name: 'MID & TripO Relationship',
        description: 'Connection between parent company and flagship product',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'MID & TripO: Innovating Together',
        sampleSubheading: 'Flagship Platform',
        sampleBody: 'While MID creates the core technology foundation, TripO delivers an intuitive travel platform directly to travelers.',
        sampleSupporting: 'Built with MID Technology Infrastructure',
        sampleButton: 'Visit TripO',
      },
      {
        id: 'values',
        name: 'Core Values',
        description: 'Values grid: Innovation, People First, Focus, Excellence',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Values That Define Everything We Do',
        sampleSubheading: 'Our Culture',
        sampleBody: 'Innovation, transparency, and people-first design guide every decision and product we ship.',
        sampleSupporting: 'Six Core Pillars of Excellence',
        sampleButton: 'Join Our Team',
      },
    ],
  },
  {
    id: 'products',
    name: 'Products Page',
    sections: [
      {
        id: 'header',
        name: 'Page Header',
        description: 'Product catalog intro banner',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Products Built for Real Impact',
        sampleSubheading: 'Our Product Ecosystem',
        sampleBody: 'At MID Technology, we engineer digital platforms that make a tangible difference in everyday life.',
        sampleSupporting: 'Human-Centered Digital Products',
        sampleButton: 'View All Products',
      },
      {
        id: 'products-list',
        name: 'Product Listings',
        description: 'Detailed showcase cards of all published products',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Featured Platform: TripO',
        sampleSubheading: 'Travel, Redefined',
        sampleBody: 'TripO makes discovering, planning, and booking travel seamless and enjoyable with intelligent recommendations.',
        sampleSupporting: 'Available on Web & Mobile',
        sampleButton: 'Get Started with TripO',
      },
    ],
  },
  {
    id: 'services',
    name: 'Services Page',
    sections: [
      {
        id: 'header',
        name: 'Page Header',
        description: 'Technology services intro banner',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Modern Technology & Engineering Services',
        sampleSubheading: 'What We Deliver',
        sampleBody: 'Comprehensive digital transformation and custom engineering services to help businesses build and scale.',
        sampleSupporting: 'Full-Cycle Development & Architecture',
        sampleButton: 'View Capabilities',
      },
      {
        id: 'services-grid',
        name: 'Services Grid',
        description: 'Grid of software development, mobile, AI, and cloud services',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Specialized Capabilities',
        sampleSubheading: 'Tailored to Your Requirements',
        sampleBody: 'Custom software development, high-performance web applications, AI automation, and cloud-native architecture.',
        sampleSupporting: 'Modern Tech Stack: React, Python, Cloud',
        sampleButton: 'Discuss a Project',
      },
      {
        id: 'cta',
        name: 'Call to Action (CTA)',
        description: 'Bottom project inquiry banner',
        defaultBg: '#061425',
        defaultTextColor: '#FFFFFF',
        sampleHeading: 'Have a Project in Mind?',
        sampleSubheading: "Let's Collaborate",
        sampleBody: "Let's discuss how MID Technology can help build and scale your next digital product or platform.",
        sampleSupporting: 'Fast Response Within 24 Hours',
        sampleButton: 'Get in Touch',
      },
    ],
  },
  {
    id: 'careers',
    name: 'Careers Page',
    sections: [
      {
        id: 'header',
        name: 'Page Header',
        description: 'Careers intro banner',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Join Our Team & Build the Future',
        sampleSubheading: 'Careers at MID Technology',
        sampleBody: "We're looking for passionate thinkers and builders who want to create technology that makes a difference.",
        sampleSupporting: 'Collaborative • Impactful • Fast-Paced',
        sampleButton: 'View Open Positions',
      },
      {
        id: 'why-join',
        name: 'Why Join MID',
        description: 'Company perks, growth, and team culture grid',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Why You Will Love Working at MID',
        sampleSubheading: 'Culture & Benefits',
        sampleBody: 'Work on products used by real people, use modern tech stacks daily, and grow your career with high-impact work.',
        sampleSupporting: 'Continuous Learning & Growth Environment',
        sampleButton: 'Explore Culture',
      },
      {
        id: 'job-listings',
        name: 'Job Listings',
        description: 'Open job vacancies and application cards',
        defaultBg: '#F8FAFC',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Current Opportunities',
        sampleSubheading: 'Open Roles',
        sampleBody: 'Find your next role in engineering, product design, AI research, or platform operations.',
        sampleSupporting: 'Equal Opportunity Employer',
        sampleButton: 'Apply Now',
      },
    ],
  },
  {
    id: 'contact',
    name: 'Contact Page',
    sections: [
      {
        id: 'header',
        name: 'Page Header',
        description: 'Contact intro banner',
        defaultBg: '#EFF6FF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Get in Touch with Our Team',
        sampleSubheading: 'We Would Love to Hear From You',
        sampleBody: 'Have a question, partnership idea, or inquiry about our products? Reach out and we will respond promptly.',
        sampleSupporting: 'Direct Communication Channels',
        sampleButton: 'Send Us a Message',
      },
      {
        id: 'contact-form',
        name: 'Contact Form & Channels',
        description: 'Interactive message form, email, and location information',
        defaultBg: '#FFFFFF',
        defaultTextColor: '#0B1D3A',
        sampleHeading: 'Send Us a Message',
        sampleSubheading: 'Inquiries & Support',
        sampleBody: 'Fill out the form below or email us directly at contact@midtechnology.com.',
        sampleSupporting: 'Typical Response Within 24-48 Hours',
        sampleButton: 'Submit Inquiry',
      },
    ],
  },
];

const DEFAULT_PAGE_DEF: PageDef = PAGE_DEFINITIONS[0]!;
const DEFAULT_SECTION_DEF: SectionDef = DEFAULT_PAGE_DEF.sections[0]!;

export default function SectionDesignAdmin({ token }: { token: string | null }) {
  const queryClient = useQueryClient();
  const [allStyles, setAllStyles] = useState<Record<string, Record<string, SectionStyleConfig>>>({});
  const [initialStyles, setInitialStyles] = useState<Record<string, Record<string, SectionStyleConfig>>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Background Image Upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  // Selection hierarchy
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('hero');

  // Load existing styles on mount
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch('/api/v1/pages/section-styles')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch section styles');
        return res.json();
      })
      .then((data: SectionStylesData) => {
        if (isMounted && data && data.styles) {
          setAllStyles(data.styles);
          setInitialStyles(data.styles);
        }
      })
      .catch((err) => {
        console.warn('Could not load section styles from server:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Current page and section definitions
  const currentPageDef: PageDef = useMemo(
    () => PAGE_DEFINITIONS.find((p) => p.id === selectedPageId) || DEFAULT_PAGE_DEF,
    [selectedPageId],
  );

  const currentSectionDef: SectionDef = useMemo(
    () => currentPageDef.sections.find((s) => s.id === selectedSectionId) || currentPageDef.sections[0] || DEFAULT_SECTION_DEF,
    [currentPageDef, selectedSectionId],
  );

  // Update selected section when page changes
  const handlePageChange = (newPageId: string) => {
    setSelectedPageId(newPageId);
    const targetPage = PAGE_DEFINITIONS.find((p) => p.id === newPageId);
    if (targetPage && targetPage.sections.length > 0 && targetPage.sections[0]) {
      setSelectedSectionId(targetPage.sections[0].id);
    }
  };

  // Active section style configuration
  const currentConfig: SectionStyleConfig = useMemo(() => {
    return allStyles[selectedPageId]?.[selectedSectionId] || {};
  }, [allStyles, selectedPageId, selectedSectionId]);

  // Check if anything has been modified globally
  const isDirty = useMemo(() => {
    return JSON.stringify(allStyles) !== JSON.stringify(initialStyles);
  }, [allStyles, initialStyles]);

  // Updater for section style configuration
  const updateCurrentConfig = (updater: (prev: SectionStyleConfig) => SectionStyleConfig) => {
    setAllStyles((prev) => {
      const pageStyles = { ...(prev[selectedPageId] || {}) };
      const current = pageStyles[selectedSectionId] || {};
      const updated = updater(current);

      pageStyles[selectedSectionId] = updated;
      return {
        ...prev,
        [selectedPageId]: pageStyles,
      };
    });
  };

  // Background properties
  const bgColor = currentConfig.background?.color || '';
  const isBgTransparent = currentConfig.background?.is_transparent || false;

  // Effective preview background (fallback to section default if unset)
  const effectiveBgColor = useMemo(() => {
    if (isBgTransparent) return 'transparent';
    if (bgColor) return bgColor;
    return currentSectionDef.defaultBg;
  }, [isBgTransparent, bgColor, currentSectionDef.defaultBg]);

  // Contrast calculations for accessibility
  const headingColor = currentConfig.typography?.heading?.color || (effectiveBgColor === 'transparent' ? '#0B1D3A' : currentSectionDef.defaultTextColor);
  const bodyColor = currentConfig.typography?.body?.color || (effectiveBgColor === 'transparent' ? '#334155' : currentSectionDef.defaultTextColor);

  const headingContrast = useMemo(() => {
    const bgForContrast = effectiveBgColor === 'transparent' ? '#FFFFFF' : effectiveBgColor;
    return getContrastRatio(headingColor, bgForContrast);
  }, [headingColor, effectiveBgColor]);

  const bodyContrast = useMemo(() => {
    const bgForContrast = effectiveBgColor === 'transparent' ? '#FFFFFF' : effectiveBgColor;
    return getContrastRatio(bodyColor, bgForContrast);
  }, [bodyColor, effectiveBgColor]);

  const headingWcag = getWcagRating(headingContrast, true);
  const bodyWcag = getWcagRating(bodyContrast, false);

  // Apply suggested accessible colors
  const handleApplySuggestedColors = () => {
    const suggestions = getSuggestedTypographyColors(
      isBgTransparent ? '#FFFFFF' : (bgColor || currentSectionDef.defaultBg),
      isBgTransparent,
    );

    updateCurrentConfig((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        heading: { ...prev.typography?.heading, color: suggestions.heading },
        subheading: { ...prev.typography?.subheading, color: suggestions.subheading },
        body: { ...prev.typography?.body, color: suggestions.body },
        supporting: { ...prev.typography?.supporting, color: suggestions.supporting },
        button: { ...prev.typography?.button, color: suggestions.button },
      },
    }));

    setStatusMessage({
      type: 'success',
      text: 'Applied high-contrast typography colors matched to the background.',
    });
  };

  // Background Image Handlers
  const triggerImageUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!token) {
      setStatusMessage({ type: 'error', text: 'You must be authenticated as admin to upload images.' });
      return;
    }

    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
    const fileName = file.name.toLowerCase();
    const hasValidExt = allowedExtensions.some((ext) => fileName.endsWith(ext));
    if (!hasValidExt) {
      setStatusMessage({
        type: 'error',
        text: 'Unsupported image format. Allowed formats: PNG, JPG, JPEG, WEBP, SVG.',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage({
        type: 'error',
        text: 'File size exceeds maximum allowed limit of 5MB.',
      });
      return;
    }

    setUploadingImage(true);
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
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `Upload failed with status ${res.status}`);
      }

      const data = await res.json();
      updateCurrentConfig((prev) => ({
        ...prev,
        background: {
          ...prev.background,
          image_url: data.url,
          image_size: prev.background?.image_size || 'cover',
          image_position: prev.background?.image_position || 'center',
          image_repeat: prev.background?.image_repeat || 'no-repeat',
          image_attachment: prev.background?.image_attachment || 'scroll',
        },
      }));

      setStatusMessage({
        type: 'success',
        text: `Background image uploaded successfully: ${data.filename}`,
      });
    } catch (err: any) {
      console.error('Image upload failed:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to upload background image.',
      });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    updateCurrentConfig((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        image_url: undefined,
      },
    }));
    setStatusMessage({
      type: 'success',
      text: `Background image removed from ${currentSectionDef.name}. Section restored to default background.`,
    });
  };

  // Clear/Reset current section to defaults
  const handleResetCurrentSection = () => {
    setAllStyles((prev) => {
      const pageStyles = { ...(prev[selectedPageId] || {}) };
      delete pageStyles[selectedSectionId];
      return {
        ...prev,
        [selectedPageId]: pageStyles,
      };
    });
    setStatusMessage({
      type: 'success',
      text: `Restored ${currentSectionDef.name} to its original default design.`,
    });
  };

  // Discard all unsaved changes
  const handleDiscardAll = () => {
    setAllStyles(initialStyles);
    setStatusMessage({ type: 'success', text: 'All unsaved changes have been discarded.' });
  };

  // Save to backend
  const handleSave = async () => {
    if (!token) {
      setStatusMessage({ type: 'error', text: 'You must be logged in as an administrator to save changes.' });
      return;
    }

    setSaving(true);
    setStatusMessage(null);

    try {
      const payload: SectionStylesData = {
        styles: allStyles,
        updated_at: new Date().toISOString(),
      };

      const res = await fetch('/api/v1/admin/pages/section-styles', {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        let detailMsg = `Server returned error ${res.status}`;
        if (Array.isArray(errorData.detail)) {
          detailMsg = errorData.detail.map((d: any) => d.msg || JSON.stringify(d)).join('; ');
        } else if (typeof errorData.detail === 'string') {
          detailMsg = errorData.detail;
        } else if (errorData.detail) {
          detailMsg = JSON.stringify(errorData.detail);
        }
        throw new Error(detailMsg);
      }

      const savedData = await res.json();
      setAllStyles(savedData.styles || allStyles);
      setInitialStyles(savedData.styles || allStyles);
      setCachedData('section-styles', savedData);
      queryClient.setQueryData(['section-styles'], savedData);
      queryClient.invalidateQueries({ queryKey: ['section-styles'] });
      setStatusMessage({
        type: 'success',
        text: 'Section design customizations successfully published to the live website!',
      });
    } catch (err: any) {
      console.error('Error saving section styles:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to save section styles. Please check your connection.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-mid-blue border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium">Loading section design configurations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="p-2.5 bg-blue-50 text-mid-blue rounded-xl">
              <Palette className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold text-mid-navy">Section Design & Typography</h1>
          </div>
          <p className="text-slate-500 text-sm max-w-2xl">
            Customize background colors, font sizes, and text colors of individual sections across all website pages.
            Changes apply precisely to the selected section without altering surrounding layout or content.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={handleDiscardAll}
            disabled={!isDirty || saving}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isDirty && !saving
                ? 'bg-gray-100 hover:bg-gray-200 text-slate-700'
                : 'bg-gray-50 text-slate-300 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-4 h-4" />
            Discard Changes
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty || saving}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isDirty && !saving
                ? 'bg-mid-blue hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                : 'bg-blue-300 text-white cursor-not-allowed'
            }`}
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Saving...' : 'Save & Publish Changes'}
          </button>
        </div>
      </div>

      {/* Dirty Indicator / Status Message */}
      {isDirty && !statusMessage && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>You have unsaved customizations. Click <strong>Save & Publish Changes</strong> above to update the public website.</span>
        </div>
      )}

      {statusMessage && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl text-sm border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          )}
          <span className="flex-1">{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-semibold underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Selection Hierarchy: 1. Select Page -> 2. Select Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Page Selector Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            1. Select Website Page
          </label>
          <div className="relative">
            <select
              value={selectedPageId}
              onChange={(e) => handlePageChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-slate-50 text-mid-navy font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-mid-blue/30 focus:border-mid-blue transition-all"
            >
              {PAGE_DEFINITIONS.map((page) => (
                <option key={page.id} value={page.id}>
                  {page.name} ({page.sections.length} customizable sections)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section Selector Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            2. Select Section to Customize
          </label>
          <div className="relative">
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-slate-50 text-mid-navy font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-mid-blue/30 focus:border-mid-blue transition-all"
            >
              {currentPageDef.sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name} — {section.description}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace: Controls on Left, Live Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Customization Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section Summary Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-mid-blue rounded-md inline-block mb-1">
                  {currentPageDef.name}
                </span>
                <h2 className="text-xl font-bold text-mid-navy">{currentSectionDef.name}</h2>
              </div>
              <button
                type="button"
                onClick={handleResetCurrentSection}
                title="Restore this section to the default website styling"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-gray-100 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Section
              </button>
            </div>
            <p className="text-slate-500 text-xs">{currentSectionDef.description}</p>
          </div>

          {/* Background Customization Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-mid-navy flex items-center gap-2">
                <Palette className="w-4 h-4 text-mid-blue" />
                Background Customization
              </h3>
              <span className="text-xs text-slate-400">Scoped exclusively to this section</span>
            </div>

            {/* Transparent background checkbox */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-gray-100">
              <div>
                <span className="text-sm font-semibold text-slate-800 block">Transparent Background</span>
                <span className="text-xs text-slate-500">Allow underlying page wrapper or default background to show</span>
              </div>
              <input
                type="checkbox"
                id="is_transparent_toggle"
                checked={isBgTransparent}
                onChange={(e) => {
                  const checked = e.target.checked;
                  updateCurrentConfig((prev) => ({
                    ...prev,
                    background: {
                      ...prev.background,
                      is_transparent: checked,
                    },
                  }));
                }}
                className="w-4 h-4 text-mid-blue rounded border-gray-300 focus:ring-mid-blue cursor-pointer"
              />
            </div>

            {/* Custom Background Color Picker & Hex Input */}
            <div className={`space-y-3 ${isBgTransparent ? 'opacity-40 pointer-events-none' : ''}`}>
              <label className="block text-xs font-semibold text-slate-700">
                Background Solid Colour
              </label>
              <div className="flex items-center gap-3">
                {/* Native Color Picker */}
                <input
                  type="color"
                  value={normalizeHex(bgColor) || normalizeHex(currentSectionDef.defaultBg) || '#FFFFFF'}
                  onChange={(e) => {
                    const color = e.target.value.toUpperCase();
                    updateCurrentConfig((prev) => ({
                      ...prev,
                      background: {
                        ...prev.background,
                        color,
                        is_transparent: false,
                      },
                    }));
                  }}
                  className="w-12 h-10 rounded-xl border border-gray-200 cursor-pointer p-1 bg-white"
                  title="Choose background color"
                />

                {/* Hex Text Input */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={bgColor}
                    placeholder={`Default: ${currentSectionDef.defaultBg}`}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrentConfig((prev) => ({
                        ...prev,
                        background: {
                          ...prev.background,
                          color: val,
                          is_transparent: false,
                        },
                      }));
                    }}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-mono text-mid-navy focus:outline-none focus:ring-2 focus:ring-mid-blue/30 focus:border-mid-blue transition-all"
                  />
                </div>

                {/* Clear Background button */}
                {bgColor && (
                  <button
                    type="button"
                    onClick={() => {
                      updateCurrentConfig((prev) => ({
                        ...prev,
                        background: {
                          ...prev.background,
                          color: undefined,
                        },
                      }));
                    }}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Background Image Sub-Section */}
            <div className="pt-4 border-t border-gray-100 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-mid-navy flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-mid-blue" />
                    Background Image
                  </h4>
                  <span className="text-xs text-slate-500">
                    Upload, preview, replace, or remove an image for this section
                  </span>
                </div>
                {currentConfig.background?.image_url && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Image
                  </button>
                )}
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleImageFileChange}
                className="hidden"
                aria-label="Upload background image"
              />

              {currentConfig.background?.image_url ? (
                <div className="space-y-4">
                  {/* Current Image Preview Card */}
                  <div className="relative rounded-xl border border-gray-200 overflow-hidden bg-slate-900 shadow-sm flex flex-col sm:flex-row items-center gap-4 p-3">
                    <div className="w-full sm:w-36 h-24 rounded-lg overflow-hidden bg-slate-800 flex-shrink-0 relative">
                      <img
                        src={currentConfig.background.image_url}
                        alt={`${currentSectionDef.name} background`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-white truncate">
                        {currentConfig.background.image_url.split('/').pop()}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Active section background image
                      </p>
                      <div className="pt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={triggerImageUpload}
                          disabled={uploadingImage}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-mid-blue bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          {uploadingImage ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          {uploadingImage ? 'Uploading...' : 'Replace Image'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Display Controls Grid: Size, Position, Repeat, Attachment */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Size */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Background Size
                      </label>
                      <select
                        value={currentConfig.background?.image_size || 'cover'}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentConfig((prev) => ({
                            ...prev,
                            background: { ...prev.background, image_size: val },
                          }));
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-mid-navy focus:outline-none focus:ring-1 focus:ring-mid-blue"
                      >
                        <option value="cover">Cover (Fill entire section)</option>
                        <option value="contain">Contain (Fit within section)</option>
                        <option value="auto">Auto (Original dimensions)</option>
                      </select>
                    </div>

                    {/* Position */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Background Position
                      </label>
                      <select
                        value={currentConfig.background?.image_position || 'center'}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentConfig((prev) => ({
                            ...prev,
                            background: { ...prev.background, image_position: val },
                          }));
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-mid-navy focus:outline-none focus:ring-1 focus:ring-mid-blue"
                      >
                        <option value="center">Centre</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>

                    {/* Repeat */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Background Repeat
                      </label>
                      <select
                        value={currentConfig.background?.image_repeat || 'no-repeat'}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentConfig((prev) => ({
                            ...prev,
                            background: { ...prev.background, image_repeat: val },
                          }));
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-mid-navy focus:outline-none focus:ring-1 focus:ring-mid-blue"
                      >
                        <option value="no-repeat">No Repeat (Single image)</option>
                        <option value="repeat">Repeat (Tiled pattern)</option>
                      </select>
                    </div>

                    {/* Attachment */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Background Attachment
                      </label>
                      <select
                        value={currentConfig.background?.image_attachment || 'scroll'}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentConfig((prev) => ({
                            ...prev,
                            background: { ...prev.background, image_attachment: val },
                          }));
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-mid-navy focus:outline-none focus:ring-1 focus:ring-mid-blue"
                      >
                        <option value="scroll">Scroll (Normal scrolling)</option>
                        <option value="fixed">Fixed (Parallax effect)</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty Upload Dropzone */
                <div
                  onClick={triggerImageUpload}
                  className="border-2 border-dashed border-gray-200 hover:border-mid-blue hover:bg-blue-50/30 rounded-xl p-5 text-center cursor-pointer transition-all group"
                >
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="p-3 bg-blue-50 group-hover:bg-blue-100 rounded-full text-mid-blue transition-colors">
                      {uploadingImage ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        {uploadingImage ? 'Uploading image...' : 'Click to upload a background image'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        PNG, JPG, JPEG, WEBP or SVG up to 5MB
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions Button */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">Need accessible text colors for this background?</span>
              <button
                type="button"
                onClick={handleApplySuggestedColors}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-mid-blue bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Apply Suggested Colours
              </button>
            </div>
          </div>

          {/* Typography Customization Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-mid-navy flex items-center gap-2">
                <Type className="w-4 h-4 text-mid-blue" />
                Typography Customization
              </h3>
              <span className="text-xs text-slate-400">Independent control per element</span>
            </div>

            {/* Contrast Ratio Warning Banner if below standards */}
            {(!bodyWcag.passes || !headingWcag.passes) && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-semibold">Accessibility Notice: Low Contrast Detected</strong>
                  <span>
                    Heading contrast is {headingContrast.toFixed(2)}:1 ({headingWcag.level}) and body contrast is{' '}
                    {bodyContrast.toFixed(2)}:1 ({bodyWcag.level}). Click &ldquo;Apply Suggested Colours&rdquo; to automatically achieve WCAG AA/AAA compliance.
                  </span>
                </div>
              </div>
            )}

            {/* Element 1: Main Heading */}
            <TypographyElementControl
              label="Main Heading"
              hint="Primary title of the section"
              elementKey="heading"
              config={currentConfig.typography?.heading}
              defaultColor={effectiveBgColor === 'transparent' ? '#0B1D3A' : currentSectionDef.defaultTextColor}
              defaultSize="36px"
              minPx={18}
              maxPx={72}
              onChange={(updated) => {
                updateCurrentConfig((prev) => ({
                  ...prev,
                  typography: { ...prev.typography, heading: updated },
                }));
              }}
            />

            {/* Element 2: Subheadings */}
            <TypographyElementControl
              label="Subheadings / Eyebrow"
              hint="Secondary headings, section tags, or subtitles"
              elementKey="subheading"
              config={currentConfig.typography?.subheading}
              defaultColor={effectiveBgColor === 'transparent' ? '#0284C7' : '#93C5FD'}
              defaultSize="16px"
              minPx={12}
              maxPx={40}
              onChange={(updated) => {
                updateCurrentConfig((prev) => ({
                  ...prev,
                  typography: { ...prev.typography, subheading: updated },
                }));
              }}
            />

            {/* Element 3: Body & Description Text */}
            <TypographyElementControl
              label="Body & Description Text"
              hint="Main paragraph copy and descriptive explanations"
              elementKey="body"
              config={currentConfig.typography?.body}
              defaultColor={effectiveBgColor === 'transparent' ? '#334155' : '#E2E8F0'}
              defaultSize="16px"
              minPx={12}
              maxPx={28}
              onChange={(updated) => {
                updateCurrentConfig((prev) => ({
                  ...prev,
                  typography: { ...prev.typography, body: updated },
                }));
              }}
            />

            {/* Element 4: Supporting Text & Labels */}
            <TypographyElementControl
              label="Supporting Text & Badges"
              hint="Small captions, metadata, list items, and feature labels"
              elementKey="supporting"
              config={currentConfig.typography?.supporting}
              defaultColor={effectiveBgColor === 'transparent' ? '#64748B' : '#94A3B8'}
              defaultSize="13px"
              minPx={10}
              maxPx={20}
              onChange={(updated) => {
                updateCurrentConfig((prev) => ({
                  ...prev,
                  typography: { ...prev.typography, supporting: updated },
                }));
              }}
            />

            {/* Element 5: Buttons & Action Links */}
            <TypographyElementControl
              label="Buttons & Action Links"
              hint="Calls to action, links, and buttons inside the section"
              elementKey="button"
              config={currentConfig.typography?.button}
              defaultColor="#0284C7"
              defaultSize="14px"
              minPx={12}
              maxPx={24}
              onChange={(updated) => {
                updateCurrentConfig((prev) => ({
                  ...prev,
                  typography: { ...prev.typography, button: updated },
                }));
              }}
            />
          </div>
        </div>

        {/* Right Column: Live Section Simulation Preview (5 cols, sticky) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-mid-navy flex items-center gap-2">
                <Eye className="w-4 h-4 text-mid-blue" />
                Live Section Preview
              </h3>
              <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-md">
                Interactive Mock
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Preview updates instantly as you tweak background and typography settings for{' '}
              <strong>{currentSectionDef.name}</strong>.
            </p>

            {/* Preview Box Container */}
            <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-inner bg-slate-100 p-2">
              {(() => {
                const bgImageUrl = currentConfig.background?.image_url;
                const bgImageSize = currentConfig.background?.image_size || 'cover';
                const bgImagePosition = currentConfig.background?.image_position || 'center';
                const bgImageRepeat = currentConfig.background?.image_repeat || 'no-repeat';
                const bgImageAttachment = currentConfig.background?.image_attachment || 'scroll';

                const previewBgStyle: React.CSSProperties = {
                  backgroundColor: effectiveBgColor === 'transparent' ? undefined : effectiveBgColor,
                };

                if (bgImageUrl) {
                  previewBgStyle.backgroundImage = `url('${encodeURI(bgImageUrl)}')`;
                  previewBgStyle.backgroundSize = bgImageSize;
                  previewBgStyle.backgroundPosition = bgImagePosition;
                  previewBgStyle.backgroundRepeat = bgImageRepeat;
                  if (bgImageAttachment !== 'scroll') {
                    previewBgStyle.backgroundAttachment = bgImageAttachment;
                  }
                } else if (effectiveBgColor === 'transparent') {
                  previewBgStyle.backgroundImage =
                    'linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)';
                  previewBgStyle.backgroundSize = '20px 20px';
                  previewBgStyle.backgroundPosition = '0 0, 0 10px, 10px -10px, -10px 0px';
                }

                return (
                  <div
                    className="rounded-xl p-6 sm:p-8 transition-all duration-200 relative overflow-hidden"
                    style={previewBgStyle}
                  >
                    {/* Simulated Content */}
                    <div className="space-y-4 relative z-10">
                      {/* Eyebrow / Subheading */}
                      <div
                        className="font-bold tracking-wider uppercase"
                        style={{
                          color: currentConfig.typography?.subheading?.color || (effectiveBgColor === 'transparent' ? '#0284C7' : '#93C5FD'),
                          fontSize: currentConfig.typography?.subheading?.size || '13px',
                        }}
                      >
                        {currentSectionDef.sampleSubheading}
                      </div>

                      {/* Main Heading */}
                      <h4
                        className="font-extrabold tracking-tight leading-tight"
                        style={{
                          color: currentConfig.typography?.heading?.color || (effectiveBgColor === 'transparent' ? '#0B1D3A' : currentSectionDef.defaultTextColor),
                          fontSize: currentConfig.typography?.heading?.size || '28px',
                        }}
                      >
                        {currentSectionDef.sampleHeading}
                      </h4>

                      {/* Body Paragraph */}
                      <p
                        className="leading-relaxed"
                        style={{
                          color: currentConfig.typography?.body?.color || (effectiveBgColor === 'transparent' ? '#334155' : '#CBD5E1'),
                          fontSize: currentConfig.typography?.body?.size || '15px',
                        }}
                      >
                        {currentSectionDef.sampleBody}
                      </p>

                      {/* Supporting text */}
                      <div
                        className="font-medium pt-2"
                        style={{
                          color: currentConfig.typography?.supporting?.color || (effectiveBgColor === 'transparent' ? '#64748B' : '#94A3B8'),
                          fontSize: currentConfig.typography?.supporting?.size || '12px',
                        }}
                      >
                        ✦ {currentSectionDef.sampleSupporting}
                      </div>

                      {/* Button */}
                      <div className="pt-3">
                        <span
                          className="inline-block px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all text-center cursor-default"
                          style={{
                            backgroundColor: currentConfig.typography?.button?.color || '#0284C7',
                            color: '#FFFFFF',
                            fontSize: currentConfig.typography?.button?.size || '14px',
                          }}
                        >
                          {currentSectionDef.sampleButton} →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Accessibility Diagnostics Table */}
            <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 space-y-2 text-xs">
              <div className="flex items-center justify-between font-semibold text-slate-700">
                <span>Accessibility Check (WCAG)</span>
                <span>Contrast Ratio</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Main Heading vs Background</span>
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded ${
                    headingWcag.passes ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  {headingContrast.toFixed(2)}:1 ({headingWcag.level})
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Body Text vs Background</span>
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded ${
                    bodyWcag.passes ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  {bodyContrast.toFixed(2)}:1 ({bodyWcag.level})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Subcomponent for each typography element's controls
interface TypographyElementControlProps {
  label: string;
  hint: string;
  elementKey: string;
  config?: TypographyElementStyle;
  defaultColor: string;
  defaultSize: string;
  minPx: number;
  maxPx: number;
  onChange: (updated: TypographyElementStyle) => void;
}

function TypographyElementControl({
  label,
  hint,
  config,
  defaultColor,
  defaultSize,
  minPx,
  maxPx,
  onChange,
}: TypographyElementControlProps) {
  const color = config?.color || '';
  const size = config?.size || '';

  // Extract numeric px value if in px
  const currentNumericSize = useMemo(() => {
    if (!size) {
      const match = defaultSize.match(/^(\d+)/);
      return match && match[1] ? parseInt(match[1], 10) : minPx;
    }
    const match = size.match(/^(\d+)/);
    return match && match[1] ? parseInt(match[1], 10) : minPx;
  }, [size, defaultSize, minPx]);

  return (
    <div className="p-4 bg-slate-50/70 rounded-xl border border-gray-100 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-sm font-semibold text-mid-navy block">{label}</span>
          <span className="text-xs text-slate-500">{hint}</span>
        </div>
        {(color || size) && (
          <button
            type="button"
            onClick={() => onChange({ color: undefined, size: undefined })}
            className="text-xs text-slate-400 hover:text-red-500 transition-colors"
            title="Reset element to default"
          >
            Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        {/* Color Control */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Colour
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={normalizeHex(color) || normalizeHex(defaultColor) || '#000000'}
              onChange={(e) => {
                onChange({ ...config, color: e.target.value.toUpperCase() });
              }}
              className="w-9 h-8 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white"
              title={`Choose color for ${label}`}
            />
            <input
              type="text"
              value={color}
              placeholder={`Default: ${defaultColor}`}
              onChange={(e) => {
                onChange({ ...config, color: e.target.value });
              }}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-gray-200 bg-white text-mid-navy focus:outline-none focus:ring-1 focus:ring-mid-blue"
            />
          </div>
        </div>

        {/* Font Size Control */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Font Size
            </label>
            <span className="text-xs font-mono font-semibold text-slate-600">
              {size || `${defaultSize} (default)`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={minPx}
              max={maxPx}
              value={currentNumericSize}
              onChange={(e) => {
                onChange({ ...config, size: `${e.target.value}px` });
              }}
              className="w-full accent-mid-blue cursor-pointer h-2 bg-gray-200 rounded-lg"
            />
            <span className="text-[11px] font-mono text-slate-400 w-10 text-right">
              {currentNumericSize}px
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
