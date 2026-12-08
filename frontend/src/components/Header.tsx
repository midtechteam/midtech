import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Products', path: '/products' },
  { label: 'Services', path: '/services' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact', path: '/contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Portals cannot be hydrated; mount the (initially closed) drawer after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const location = useLocation();

  // Close drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close drawer on Escape key and prevent background scrolling when open
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  // Mobile navigation drawer rendered through React Portal to avoid
  // clipping and containing-block constraints from header styles (backdrop-blur, sticky, etc.)
  const mobileDrawer = mounted ? createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] lg:hidden overflow-hidden",
        mobileOpen ? "pointer-events-auto" : "pointer-events-none"
      )}
      role="dialog"
      aria-modal={mobileOpen}
      aria-hidden={!mobileOpen}
      aria-label="Mobile navigation"
    >
      {/* Backdrop overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300 ease-in-out",
          mobileOpen ? "opacity-100" : "opacity-0"
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer panel anchored to the right side of the screen */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-y-0 right-0 w-[85vw] max-w-[340px] bg-white shadow-2xl z-10 flex flex-col justify-between p-6 transition-transform duration-300 ease-in-out overflow-y-auto",
          mobileOpen ? "translate-x-0" : "translate-x-full"
        )}
        role="navigation"
        aria-label="Mobile navigation menu"
      >
        <div className="flex flex-col flex-1">
          {/* Drawer Header: MID Brand Lockup & Close Button */}
          <div className="flex items-center justify-between pb-5 border-b border-gray-100 shrink-0">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 group"
              aria-label="MID Technology Home"
            >
              <img
                src="/Modern_Navy_MiD_Logo_with_Arrow-removebg-preview.png"
                alt="MID Technology Private Limited logo"
                width={750}
                height={332}
                className="h-8 w-auto object-contain shrink-0"
              />
              <div className="w-px h-7 bg-gray-200/90" aria-hidden="true" />
              <div className="flex flex-col justify-center leading-tight">
                <span className="text-[13px] font-bold text-[#0a1931] tracking-tight whitespace-nowrap">
                  MID Technology
                </span>
                <span className="text-[10px] font-medium text-[#0a1931]/75 tracking-tight whitespace-nowrap">
                  Private Limited
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-2 -mr-2 text-[#0a1931] hover:text-[#0153bf] rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf]"
              aria-label="Close navigation menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Drawer Navigation Links */}
          <nav className="flex flex-col space-y-1.5 py-6 flex-1 overflow-y-auto" aria-label="Mobile navigation links">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? 'text-[#0153bf] bg-blue-50/80 font-semibold'
                      : 'text-[#0a1931] hover:bg-gray-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Drawer Action Buttons */}
        <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 shrink-0">
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="w-full py-3 rounded-full text-center text-sm font-medium text-[#0a1931] border border-[#0a1931]/40 hover:bg-gray-50 transition-colors"
          >
            Partner with Us
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="w-full py-3 rounded-full text-center text-sm font-medium text-white bg-[#0153bf] hover:bg-[#0047a6] flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            Get in Touch
            <ArrowRight className="w-4 h-4 stroke-[2.2]" />
          </Link>
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100/80 transition-colors" role="banner">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#0153bf] focus:text-white focus:rounded-md focus:shadow-md focus:outline-none"
      >
        Skip to main content
      </a>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-[76px]">
          {/* Left: Official MID Logo & Company Name Brand Lockup */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 group" aria-label="MID Technology Home">
            <img
              src="/Modern_Navy_MiD_Logo_with_Arrow-removebg-preview.png"
              alt="MID Technology Private Limited logo"
              width={750}
              height={332}
              className="h-8 sm:h-9 md:h-10 w-auto object-contain shrink-0"
            />
            <div className="w-px h-7 sm:h-8 bg-gray-200/90" aria-hidden="true" />
            <div className="flex flex-col justify-center leading-tight">
              <span className="text-[13px] sm:text-[15px] font-bold text-[#0a1931] tracking-tight whitespace-nowrap">
                MID Technology
              </span>
              <span className="text-[10px] sm:text-[11.5px] font-medium text-[#0a1931]/75 tracking-tight whitespace-nowrap">
                Private Limited
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `text-[15px] font-medium transition-all relative py-1.5 ${
                    isActive
                      ? 'text-[#1637ab] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#1637ab] after:rounded-full'
                      : 'text-[#0a1931] hover:text-[#1637ab]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Desktop CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-[14px] font-medium text-[#0a1931] border border-[#0a1931]/40 hover:border-[#0a1931] hover:bg-slate-50 transition-all duration-200"
            >
              Partner with Us
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-[14px] font-medium text-white bg-[#0153bf] hover:bg-[#0047a6] transition-all duration-200 shadow-sm"
            >
              Get in Touch
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="lg:hidden p-2 text-[#0a1931] hover:text-[#0153bf] focus:outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-[#0153bf]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Render Mobile Navigation Drawer through portal */}
      {mobileDrawer}
    </header>
  );
}
