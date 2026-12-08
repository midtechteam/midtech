import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Linkedin,
  Github,
  Twitter,
  Instagram,
  Youtube,
  ChevronDown,
} from "lucide-react";
import type { WebsiteSettingsData, SocialMediaLinks } from "../../types";
import { getCachedData, setCachedData } from "../../services/api";
import { getPrerenderData } from "../../lib/prerender-data";
import { CIN, CONTACT_EMAIL, LEGAL_NAME, PHONE, TRIPO_URL, locationLine } from "../../lib/seo";

const defaultSocialLinks: SocialMediaLinks = {
  linkedin: "https://linkedin.com",
  github: "https://github.com",
  twitter: "https://twitter.com",
  instagram: "",
  youtube: "",
};

export function FooterSection4() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // Start from build-time settings so server HTML and first client render match;
  // the browser cache and live settings are applied right after mount.
  const [socialUrls, setSocialUrls] = useState<SocialMediaLinks>(() => ({
    ...defaultSocialLinks,
    ...((getPrerenderData()?.settings?.social_links as Partial<SocialMediaLinks> | undefined) || {}),
  }));
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (title: string) => {
    setExpandedSection((prev) => (prev === title ? null : title));
  };

  const fetchSettings = () => {
    fetch("/api/v1/pages/settings", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch footer settings");
        return res.json();
      })
      .then((data: WebsiteSettingsData) => {
        if (data && data.social_links) {
          setCachedData("settings_social", data.social_links);
          setSocialUrls((prev) => ({
            ...prev,
            ...data.social_links,
          }));
        }
      })
      .catch((err) => {
        console.debug("Using default footer social links:", err);
      });
  };

  useEffect(() => {
    const cached = getCachedData<SocialMediaLinks>("settings_social");
    if (cached) setSocialUrls((prev) => ({ ...prev, ...cached }));
    fetchSettings();

    const handleSettingsUpdated = () => {
      fetchSettings();
    };

    window.addEventListener("website-settings-updated", handleSettingsUpdated);
    return () => {
      window.removeEventListener("website-settings-updated", handleSettingsUpdated);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes("@")) {
      setSubmitted(true);
    }
  };

  const navColumns = [
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Contact", href: "/contact" },
        { label: "Partner with Us", href: "/contact#partner" },
      ],
    },
    {
      title: "Products",
      links: [
        { label: "Our Products", href: "/products" },
        { label: "TripO travel platform", href: TRIPO_URL, external: true },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "All Services", href: "/services" },
        { label: "Web & App Development", href: "/services#web-mobile-apps" },
        { label: "Product Engineering", href: "/services#engineering" },
        { label: "AI & Automation", href: "/services#ai" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Explore Careers", href: "/careers" },
        { label: "Get in Touch", href: "/contact" },
        { label: "Privacy Policy", href: "/about#privacy" },
      ],
    },
  ];

  const socialLinks = [
    {
      label: "LinkedIn",
      href: socialUrls.linkedin || "https://linkedin.com",
      icon: <Linkedin className="w-4 h-4" />,
    },
    {
      label: "GitHub",
      href: socialUrls.github || "https://github.com",
      icon: <Github className="w-4 h-4" />,
    },
    {
      label: "Twitter / X",
      href: socialUrls.twitter || "https://twitter.com",
      icon: <Twitter className="w-4 h-4" />,
    },
    ...(socialUrls.instagram
      ? [
          {
            label: "Instagram",
            href: socialUrls.instagram,
            icon: <Instagram className="w-4 h-4" />,
          },
        ]
      : []),
    ...(socialUrls.youtube
      ? [
          {
            label: "YouTube",
            href: socialUrls.youtube,
            icon: <Youtube className="w-4 h-4" />,
          },
        ]
      : []),
  ];

  return (
    <footer
      className="w-full bg-white border-t border-slate-200 text-slate-700 transition-colors"
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8 sm:pt-16 sm:pb-12">
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-slate-200">
          {/* Brand & Newsletter Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div>
              {/* Brand Logo & Lockup */}
              <Link
                to="/"
                className="inline-flex items-center gap-3.5 mb-5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded-lg"
                aria-label="MID Technology Home"
              >
                <img
                  src="/Modern_Navy_MiD_Logo_with_Arrow-removebg-preview.png"
                  alt="MID Technology Private Limited logo"
                  width={750}
                  height={332}
                  className="h-9 sm:h-10 w-auto object-contain shrink-0"
                />
                <div className="w-px h-8 bg-slate-200" aria-hidden="true" />
                <div className="flex flex-col justify-center leading-tight">
                  <span className="text-[16px] font-bold tracking-tight text-[#0a1931]">
                    MID Technology
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 tracking-tight">
                    Private Limited
                  </span>
                </div>
              </Link>

              {/* Company Description */}
              <p className="text-slate-600 text-sm leading-relaxed mb-6 max-w-md">
                MID Technology Private Limited is a product-focused technology
                company dedicated to building innovative digital platforms that
                connect people, places and possibilities.
              </p>

              {/* NAP: must match the Organization schema in src/lib/seo.ts */}
              <address className="not-italic text-slate-600 text-sm leading-relaxed mb-6 max-w-md">
                <span className="block font-semibold text-[#0a1931]">{LEGAL_NAME}</span>
                <span className="block">{locationLine()}</span>
                <a href={`mailto:${CONTACT_EMAIL}`} className="block hover:text-[#0153bf] transition-colors">
                  {CONTACT_EMAIL}
                </a>
                {PHONE && (
                  <a href={`tel:${PHONE}`} className="block hover:text-[#0153bf] transition-colors">
                    {PHONE}
                  </a>
                )}
                {/* TODO(seo): CIN / GSTIN — set CIN in src/lib/seo.ts to show it here. */}
                {CIN && <span className="block text-xs text-slate-500 mt-1">CIN: {CIN}</span>}
              </address>

              {/* Social Media Links */}
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#0153bf] border border-slate-200 hover:border-blue-200 flex items-center justify-center transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf]"
                    aria-label={`Visit MID Technology on ${social.label}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Newsletter Subscription Box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 border border-slate-200/90 shadow-sm max-w-lg">
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0153bf] mb-1.5 block">
                NEWSLETTER
              </span>
              <p className="text-base font-bold text-[#0a1931] mb-1">
                Stay informed on our product releases
              </p>
              <p className="text-xs text-slate-500 mb-4 leading-normal">
                Subscribe to receive updates on MID Technology announcements and TripO platform milestones.
              </p>

              {submitted ? (
                <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-blue-50 border border-blue-200 text-[#0153bf] text-sm font-medium w-full">
                  <CheckCircle2 className="w-5 h-5 text-[#0153bf] shrink-0" />
                  <span>Thank you for subscribing! We&apos;ll keep you posted.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your corporate email"
                    required
                    aria-label="Email address for newsletter"
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-[#0a1931] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0153bf] focus:border-transparent transition-all"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0153bf] hover:bg-[#0047a6] text-white font-medium text-sm transition-all shadow-sm hover:shadow shrink-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf]"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Four-Column Navigation Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pt-2">
            {navColumns.map((col) => {
              const isOpen = expandedSection === col.title;
              return (
                <div
                  key={col.title}
                  className="border-b border-slate-200 sm:border-b-0 pb-4 sm:pb-0"
                >
                  {/* Mobile Collapsible Header */}
                  <button
                    type="button"
                    onClick={() => toggleSection(col.title)}
                    className="flex sm:hidden w-full items-center justify-between py-2 text-left text-xs font-bold uppercase tracking-wider text-[#0a1931] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
                    aria-expanded={isOpen}
                  >
                    <span>{col.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#0153bf]" : ""
                      }`}
                    />
                  </button>

                  {/* Desktop Static Header */}
                  <p className="hidden sm:block text-xs font-bold uppercase tracking-wider text-[#0a1931] mb-4">
                    {col.title}
                  </p>

                  {/* Links List (Always visible on desktop, toggleable on mobile) */}
                  <div
                    className={`${
                      isOpen ? "block pt-2" : "hidden sm:block"
                    } transition-all`}
                  >
                    <ul className="space-y-2.5">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          {"external" in link && link.external ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#0153bf] transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
                            >
                              <span>{link.label}</span>
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0153bf] transition-colors" />
                            </a>
                          ) : (
                            <Link
                              to={link.href}
                              className="text-sm text-slate-600 hover:text-[#0153bf] transition-colors block py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Separate Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} MID Technology Private Limited. All rights reserved.</p>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link
              to="/about#privacy"
              className="hover:text-[#0153bf] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
            >
              Privacy Policy
            </Link>
            <Link
              to="/about"
              className="hover:text-[#0153bf] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
            >
              Terms of Service
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#0153bf] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default FooterSection4;
