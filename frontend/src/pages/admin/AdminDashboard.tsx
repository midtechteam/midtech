import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Briefcase,
  FileText,
  LogOut,
  Layers,
  Sparkles,
  Info,
  Package,
  Wrench,
  Mail,
  ExternalLink,
  Sliders,
  Palette,
} from 'lucide-react';
import { apiFetch, getAuthHeaders } from '../../services/api';
import SEOHead from '../../components/SEOHead';
import type { ContactSubmission } from '../../types';
import HomePageContentAdmin from './HomePageContentAdmin';
import AboutPageAdmin from './AboutPageAdmin';
import ProductsPageAdmin from './ProductsPageAdmin';
import ServicesPageAdmin from './ServicesPageAdmin';
import CareersPageAdmin from './CareersPageAdmin';
import ContactPageAdmin from './ContactPageAdmin';
import SettingsPageAdmin from './SettingsPageAdmin';
import SectionDesignAdmin from './SectionDesignAdmin';

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) return true;
    const payload = JSON.parse(atob(parts[1]));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function useAdminAuth() {
  const navigate = useNavigate();
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    if (!token || isTokenExpired(token)) {
      if (token) {
        localStorage.removeItem('admin_token');
      }
      navigate('/admin/login?expired=1');
    }
  }, [token, navigate]);

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  }, [navigate]);

  return { token, logout };
}

function ContactSubmissions({ token }: { token: string | null }) {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<ContactSubmission[]>('/admin/contact-submissions', {
      headers: getAuthHeaders(token),
    })
      .then(setSubmissions)
      .catch(() => setSubmissions([]))
      .finally(() => setLoading(false));
  }, [token]);

  const updateStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await apiFetch(`/admin/contact-submissions/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ status }),
      });
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: status as ContactSubmission['status'] } : s)),
      );
    } catch {
      // Handle error silently
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading submissions...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-mid-navy mb-6">Contact Submissions</h2>
      {submissions.length === 0 ? (
        <p className="text-slate-500">No submissions yet.</p>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-5 rounded-xl border border-gray-100 bg-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-mid-navy">{sub.name}</h3>
                  <p className="text-sm text-slate-500">{sub.email}</p>
                  {sub.company && <p className="text-sm text-slate-400">{sub.company}</p>}
                </div>
                <select
                  value={sub.status}
                  onChange={(e) => updateStatus(sub.id, e.target.value)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 bg-white"
                  aria-label={`Status for ${sub.name}`}
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <p className="font-medium text-mid-navy mt-3">{sub.subject}</p>
              <p className="text-sm text-slate-600 mt-1">{sub.message}</p>
              <p className="text-xs text-slate-400 mt-3">
                {new Date(sub.created_at).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ApplicationsAdmin({ token }: { token: string | null }) {
  const [applications, setApplications] = useState<Array<{
    id: string;
    applicant_name: string;
    email: string;
    phone: string;
    status: string;
    created_at: string;
    job_title?: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<typeof applications>('/admin/applications', {
      headers: getAuthHeaders(token),
    })
      .then(setApplications)
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading applications...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-mid-navy mb-6">Job Applications</h2>
      {applications.length === 0 ? (
        <p className="text-slate-500">No applications received yet.</p>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="p-5 rounded-xl border border-gray-100 bg-white">
              <h3 className="font-semibold text-mid-navy">{app.applicant_name}</h3>
              <p className="text-sm text-slate-500">{app.email} · {app.phone}</p>
              {app.job_title && (
                <p className="text-sm text-mid-blue mt-1">Applied for: {app.job_title}</p>
              )}
              <p className="text-xs text-slate-400 mt-2">
                {new Date(app.created_at).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DashboardOverview() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-mid-navy mb-2">Dashboard Overview</h2>
        <p className="text-slate-600">
          Welcome to the MID Technology administrative console. Manage live content and media across
          all pages of the website, review inquiries, and handle job openings.
        </p>
      </div>

      {/* Featured Banner: CMS Hub */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#0153bf] to-[#0a1931] text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            CENTRALIZED CONTENT MANAGEMENT
          </div>
          <h3 className="text-2xl font-black mb-2 tracking-tight">
            Manage All 6 Website Pages
          </h3>
          <p className="text-white/80 text-sm leading-relaxed mb-6">
            Edit headings, descriptions, product catalogs, service offerings, career postings,
            and media in real time with automatic live persistence.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/content"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-white text-[#0153bf] hover:bg-blue-50 transition-colors shadow-sm"
            >
              <Layers className="w-4 h-4" />
              Home Page
            </Link>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white/20 hover:bg-white/30 text-white transition-colors"
            >
              <Package className="w-4 h-4" />
              Products
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs text-white/90 hover:text-white border border-white/30 hover:border-white/60 transition-colors ml-auto"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </a>
          </div>
        </div>
      </div>

      {/* CMS Pages Grid */}
      <div>
        <h3 className="text-lg font-bold text-mid-navy mb-4">Website Pages Management</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/admin/content"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Layers className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Home Page</h4>
            <p className="text-xs text-slate-500 mt-1">Hero, Showcase, Capabilities &amp; Community</p>
          </Link>

          <Link
            to="/admin/about"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Info className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">About Page</h4>
            <p className="text-xs text-slate-500 mt-1">Company story, mission, vision &amp; values</p>
          </Link>

          <Link
            to="/admin/products"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Package className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Products Page</h4>
            <p className="text-xs text-slate-500 mt-1">TripO and product catalog details &amp; media</p>
          </Link>

          <Link
            to="/admin/services"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Wrench className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Services Page</h4>
            <p className="text-xs text-slate-500 mt-1">Engineering, AI solutions &amp; capabilities</p>
          </Link>

          <Link
            to="/admin/careers"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Briefcase className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Careers Page</h4>
            <p className="text-xs text-slate-500 mt-1">Job openings, culture perks &amp; postings</p>
          </Link>

          <Link
            to="/admin/contact"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Mail className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Contact Page</h4>
            <p className="text-xs text-slate-500 mt-1">Contact details, channels &amp; referral links</p>
          </Link>

          <Link
            to="/admin/settings"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Sliders className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Website &amp; Social Settings</h4>
            <p className="text-xs text-slate-500 mt-1">Footer social links (Instagram, YouTube, etc.)</p>
          </Link>

          <Link
            to="/admin/section-design"
            className="p-5 rounded-xl bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all block group"
          >
            <Palette className="w-7 h-7 text-mid-blue mb-2.5 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Section Design &amp; Styling</h4>
            <p className="text-xs text-slate-500 mt-1">Section backgrounds, typography sizes &amp; colors</p>
          </Link>
        </div>
      </div>

      {/* Communications & Applications */}
      <div>
        <h3 className="text-lg font-bold text-mid-navy mb-4">Inquiries &amp; Talent Pipeline</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/admin/contacts"
            className="p-5 rounded-xl bg-blue-50/60 border border-blue-100 hover:border-blue-300 transition-all block group"
          >
            <MessageSquare className="w-7 h-7 text-mid-blue mb-2 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Client Contact Submissions</h4>
            <p className="text-xs text-slate-500 mt-1">Review, filter, and respond to incoming inquiries</p>
          </Link>

          <Link
            to="/admin/applications"
            className="p-5 rounded-xl bg-blue-50/60 border border-blue-100 hover:border-blue-300 transition-all block group"
          >
            <FileText className="w-7 h-7 text-mid-blue mb-2 group-hover:scale-105 transition-transform" />
            <h4 className="font-semibold text-mid-navy">Candidate Applications</h4>
            <p className="text-xs text-slate-500 mt-1">Review resumes and candidate submissions</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { token, logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SEOHead
        title="Admin Dashboard | MID Technology"
        description="Administrative dashboard for MID Technology Private Limited."
        noindex={true}
        nofollow={true}
      />
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 min-h-screen p-6 hidden lg:block shrink-0">
        <div className="mb-8">
          <img
            src="/Modern_Navy_MiD_Logo_with_Arrow-removebg-preview.png"
            alt="MID Technology Logo"
            className="h-8 w-auto mb-2 object-contain"
          />
          <p className="text-xs text-slate-400 font-medium">Admin Management Portal</p>
        </div>

        <nav className="space-y-6" aria-label="Admin navigation">
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
              Core
            </span>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </NavLink>

            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                }`
              }
            >
              <Sliders className="w-4 h-4" />
              Website Settings
            </NavLink>

            <NavLink
              to="/admin/section-design"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                }`
              }
            >
              <Palette className="w-4 h-4" />
              Section Design
            </NavLink>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
              Pages Content
            </span>
            <div className="space-y-1">
              <NavLink
                to="/admin/content"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Layers className="w-4 h-4" />
                Home Page
              </NavLink>

              <NavLink
                to="/admin/about"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Info className="w-4 h-4" />
                About Page
              </NavLink>

              <NavLink
                to="/admin/products"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Package className="w-4 h-4" />
                Products Page
              </NavLink>

              <NavLink
                to="/admin/services"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Wrench className="w-4 h-4" />
                Services Page
              </NavLink>

              <NavLink
                to="/admin/careers"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Briefcase className="w-4 h-4" />
                Careers Page
              </NavLink>

              <NavLink
                to="/admin/contact"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <Mail className="w-4 h-4" />
                Contact Page
              </NavLink>
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
              Communications
            </span>
            <div className="space-y-1">
              <NavLink
                to="/admin/contacts"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <MessageSquare className="w-4 h-4" />
                Contact Inquiries
              </NavLink>

              <NavLink
                to="/admin/applications"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-mid-blue' : 'text-slate-600 hover:bg-gray-50'
                  }`
                }
              >
                <FileText className="w-4 h-4" />
                Applications
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="mt-auto pt-8">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route path="content" element={<HomePageContentAdmin token={token} />} />
          <Route path="about" element={<AboutPageAdmin token={token} />} />
          <Route path="products" element={<ProductsPageAdmin token={token} />} />
          <Route path="services" element={<ServicesPageAdmin token={token} />} />
          <Route path="careers" element={<CareersPageAdmin token={token} />} />
          <Route path="jobs" element={<CareersPageAdmin token={token} />} />
          <Route path="contact" element={<ContactPageAdmin token={token} />} />
          <Route path="settings" element={<SettingsPageAdmin token={token} />} />
          <Route path="section-design" element={<SectionDesignAdmin token={token} />} />
          <Route path="contacts" element={<ContactSubmissions token={token} />} />
          <Route path="applications" element={<ApplicationsAdmin token={token} />} />
        </Routes>
      </main>
    </div>
  );
}
