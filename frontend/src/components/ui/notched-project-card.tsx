import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NotchedProjectCardProps {
  /** Source URL for the 4:3 aspect cover image */
  imageSrc: string;
  /** Accessible image description */
  imageAlt: string;
  /** Card primary title */
  title: string;
  /** Card description copy */
  description: string;
  /** Optional badge displayed in the top-left corner of the image */
  badge?: string;
  /** Optional tags displayed below the image */
  tags?: string[];
  /** Optional link destination (external URL or internal path) */
  href?: string;
  /** Apply monochrome / grayscale treatment to image with color reveal on hover */
  monochrome?: boolean;
  /** Optional product-screen overlay inside the image area */
  productScreen?: React.ReactNode;
  /** Background surface color (defaults to '#ffffff') */
  surfaceColor?: string;
  /** Accent color for the circular arrow action (defaults to '#0153bf') */
  accentColor?: string;
  /** Additional container classes */
  className?: string;
  /** Optional click handler */
  onClick?: () => void;
}

export function NotchedProjectCard({
  imageSrc,
  imageAlt,
  title,
  description,
  badge,
  tags,
  href,
  monochrome = false,
  productScreen,
  surfaceColor = '#ffffff',
  accentColor = '#0153bf',
  className,
  onClick,
}: NotchedProjectCardProps) {
  const isExternal = href?.startsWith('http://') || href?.startsWith('https://');
  const [imageLoaded, setImageLoaded] = React.useState(false);

  React.useEffect(() => {
    setImageLoaded(false);
  }, [imageSrc]);

  const content = (
    <div
      className={cn(
        'group relative flex flex-col h-full rounded-[28px] p-4 transition-all duration-300',
        'hover:shadow-lg hover:-translate-y-1',
        'border border-slate-100/90',
        className
      )}
      style={{ backgroundColor: surfaceColor }}
      onClick={onClick}
    >
      {/* 4:3 Aspect Image Cover with Bottom-Right Concave Notch */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-slate-100">
        {/* Cover Image */}
        <img
          key={imageSrc}
          src={imageSrc}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          className={cn(
            'w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105',
            !imageLoaded ? 'opacity-0' : 'opacity-100 transition-opacity duration-300',
            monochrome && 'grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-500'
          )}
        />

        {/* Optional Product Screen Overlay */}
        {productScreen && (
          <div className="absolute inset-0 pointer-events-none z-[2] flex items-center justify-center p-6">
            {productScreen}
          </div>
        )}

        {/* Optional Badge */}
        {badge && (
          <div className="absolute top-3.5 left-3.5 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-white/90 backdrop-blur-md text-[#0a1931] shadow-sm border border-white/40">
              {badge}
            </span>
          </div>
        )}

        {/* --- Concave Bottom-Right Notch Area --- */}
        {/* 1. Top concave corner (scoops inward from the right edge above the notch) */}
        <div
          className="absolute right-0 bottom-[56px] w-[20px] h-[20px] pointer-events-none z-20"
          style={{ color: surfaceColor }}
          aria-hidden="true"
        >
          <svg
            className="w-full h-full"
            viewBox="0 0 20 20"
            fill="currentColor"
            preserveAspectRatio="none"
          >
            <path d="M20 20 V0 C20 11.0457 11.0457 20 0 20 H20 Z" />
          </svg>
        </div>

        {/* 2. Left concave corner (scoops inward from the bottom edge to the left of the notch) */}
        <div
          className="absolute bottom-0 right-[56px] w-[20px] h-[20px] pointer-events-none z-20"
          style={{ color: surfaceColor }}
          aria-hidden="true"
        >
          <svg
            className="w-full h-full"
            viewBox="0 0 20 20"
            fill="currentColor"
            preserveAspectRatio="none"
          >
            <path d="M20 20 H0 C11.0457 20 20 11.0457 20 0 V20 Z" />
          </svg>
        </div>

        {/* 3. The Notch Cutout Container */}
        <div
          className="absolute bottom-0 right-0 w-[56px] h-[56px] rounded-tl-[20px] flex items-center justify-center z-20"
          style={{ backgroundColor: surfaceColor }}
        >
          {/* Circular Arrow Action Button */}
          <div
            className="w-[42px] h-[42px] rounded-full flex items-center justify-center text-white shadow-sm transition-all duration-300 group-hover:scale-105"
            style={{ backgroundColor: accentColor }}
          >
            <ArrowUpRight className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>

      {/* Card Content Details */}
      <div className="flex flex-col flex-1 pt-4 pb-2 px-1">
        {/* Optional Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-blue-50/80 text-[#1637ab]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Card Title */}
        <h3 className="text-[19px] sm:text-[20px] font-bold text-[#0a1931] tracking-tight mb-2 group-hover:text-[#0153bf] transition-colors">
          {title}
        </h3>

        {/* Card Description */}
        <p className="text-[14px] text-slate-600 leading-[1.6] line-clamp-none md:line-clamp-3">
          {description}
        </p>
      </div>
    </div>
  );

  if (href) {
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] focus-visible:ring-offset-2 rounded-[28px]"
          aria-label={`${title} (opens in new tab)`}
        >
          {content}
        </a>
      );
    }
    return (
      <Link
        to={href}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] focus-visible:ring-offset-2 rounded-[28px]"
        aria-label={`${title} - learn more`}
      >
        {content}
      </Link>
    );
  }

  return content;
}

export default NotchedProjectCard;
