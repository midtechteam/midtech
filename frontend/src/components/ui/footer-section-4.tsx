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
} from "lucide-react";
import type { WebsiteSettingsData, SocialMediaLinks } from "../../types";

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
  const [socialUrls, setSocialUrls] = useState<SocialMediaLinks>(defaultSocialLinks);

  const fetchSettings = () => {
    fetch('/api/v1/pages/settings')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch footer settings');
        return res.json();
      })
      .then((data: WebsiteSettingsData) => {
        if (data && data.social_links) {
          setSocialUrls((prev) => ({
            ...prev,
            ...data.social_links,
          }));
        }
      })
      .catch((err) => {
        console.debug('Using default footer social links:', err);
      });
  };

  useEffect(() => {
    fetchSettings();

    const handleSettingsUpdated = () => {
      fetchSettings();
    };

    window.addEventListener('website-settings-updated', handleSettingsUpdated);
    return () => {
      window.removeEventListener('website-settings-updated', handleSettingsUpdated);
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
        { label: "TripO", href: "https://tripoapp.in/", external: true },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "All Services", href: "/services" },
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
    <footer className="w-full bg-[#0a1931] text-white" role="contentinfo">
      <div className="max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row rounded-[32px] overflow-hidden border border-slate-800 shadow-2xl">
          {/* LEFT PANEL: Brand identity, updated to match white-and-blue theme */}
          <div className="w-full lg:w-[420px] xl:w-[460px] bg-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between shrink-0 relative overflow-hidden">
            {/* Ambient pattern */}
            <div
              className="absolute -right-24 -bottom-24 w-72 h-72 bg-blue-50/80 rounded-full blur-2xl pointer-events-none"
              aria-hidden="true"
            />

            <div>
              {/* Brand Logo & Lockup */}
              <Link
                to="/"
                className="inline-flex items-center gap-3.5 mb-6 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded-lg"
                aria-label="MID Technology Home"
              >
                <img
                  src="/Modern Navy MiD Logo with Arrow.png"
                  alt="MID Technology"
                  className="h-8 sm:h-9 w-auto object-contain shrink-0"
                />
                <div className="w-px h-8 bg-gray-200" aria-hidden="true" />
                <div className="flex flex-col justify-center leading-tight">
                  <span className="text-[15px] font-bold tracking-tight text-[#0a1931]">
                    MID Technology
                  </span>
                  <span className="text-[11px] font-medium text-[#0a1931]/75 tracking-tight">
                    Private Limited
                  </span>
                </div>
              </Link>

              {/* Short Description */}
              <p className="text-slate-600 text-[15px] leading-relaxed mb-8 max-w-sm">
                MID Technology Private Limited is a product-focused technology
                company building innovative digital platforms that connect people,
                places and possibilities.
              </p>

              {/* Social Media Links */}
              <div className="flex items-center gap-3 mb-8">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-slate-100 hover:bg-blue-50 text-[#0a1931] hover:text-[#0153bf] border border-slate-200/80 hover:border-blue-200 flex items-center justify-center transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf]"
                    aria-label={`Visit MID Technology on ${social.label}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Dynamic Copyright */}
            <div className="pt-8 border-t border-slate-200 text-xs text-slate-500">
              <p>© {currentYear} MID Technology Private Limited. All rights reserved.</p>
            </div>
          </div>

          {/* RIGHT PANEL: Newsletter & 4-Column Navigation */}
          <div className="flex-1 bg-[#071326] p-8 sm:p-12 lg:p-14 flex flex-col justify-between">
            {/* Newsletter Subscription */}
            <div className="mb-12 pb-10 border-b border-slate-800">
              <div className="max-w-xl">
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-blue-400 mb-2 block">
                  NEWSLETTER
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-2">
                  Stay informed on our product releases
                </h3>
                <p className="text-sm text-slate-400 mb-6">
                  Subscribe to receive updates on MID Technology announcements and TripO platform milestones.
                </p>

                {submitted ? (
                  <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-900/40 border border-blue-700/50 text-blue-200 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                    <span>Thank you for subscribing! We&apos;ll keep you posted.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your corporate email address"
                      required
                      aria-label="Email address for newsletter"
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#0153bf] focus:border-transparent transition-all"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0153bf] hover:bg-[#0047a6] text-white font-medium text-sm transition-all duration-200 shadow-sm hover:shadow shrink-0"
                    >
                      Subscribe
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Four-Column Navigation Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {navColumns.map((col) => (
                <div key={col.title}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                    {col.title}
                  </h4>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        {"external" in link && link.external ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors group"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                          </a>
                        ) : (
                          <Link
                            to={link.href}
                            className="text-sm text-slate-300 hover:text-white transition-colors"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Bottom note */}
            <div className="pt-10 mt-10 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <p>Designed and built for modern corporate digital experiences.</p>
              <div className="flex items-center gap-6">
                <Link to="/about" className="hover:text-slate-300 transition-colors">
                  Terms &amp; Vision
                </Link>
                <Link to="/contact" className="hover:text-slate-300 transition-colors">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default FooterSection4;
