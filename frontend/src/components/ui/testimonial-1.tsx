import React, { useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  Compass,
  Code2,
  Globe2,
  Sparkles,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunitySectionContent, SectionStyleConfig } from "../../types";

interface AvatarItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  image: string;
  alt: string;
}

interface StatIndicator {
  id: string;
  tag: string;
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}

export interface Testimonial1Props {
  content?: CommunitySectionContent;
  sectionStyle?: SectionStyleConfig;
}

function getStatIcon(iconName: string): React.ReactNode {
  switch (iconName.toLowerCase()) {
    case "code":
      return <Code2 className="w-6 h-6 stroke-[1.8]" />;
    case "globe":
      return <Globe2 className="w-6 h-6 stroke-[1.8]" />;
    case "sparkles":
      return <Sparkles className="w-6 h-6 stroke-[1.8]" />;
    case "compass":
    default:
      return <Compass className="w-6 h-6 stroke-[1.8]" />;
  }
}

export function Testimonial1({ content, sectionStyle }: Testimonial1Props = {}) {
  const [activeStat, setActiveStat] = useState<string | null>(null);
  const [showAllStats, setShowAllStats] = useState(false);

  if (content && content.is_visible === false) {
    return null;
  }

  const badge = content?.badge ?? "OUR COMMUNITY";
  const headline =
    content?.headline ??
    "We bring together the people who build technology, the businesses that use it, and the communities that grow with it.";
  const description =
    content?.description ??
    "MID Technology is committed to building digital platforms that make technology accessible and travel seamless. Our community connects passionate creators, forward-looking teams, and travelers worldwide.";

  const avatar1: AvatarItem = content?.avatars?.[0]
    ? {
        id: content.avatars[0].id,
        name: content.avatars[0].name,
        role: content.avatars[0].role,
        quote: content.avatars[0].quote,
        image: content.avatars[0].image,
        alt: `${content.avatars[0].name}, ${content.avatars[0].role}`,
      }
    : {
        id: "engineer",
        name: "Aarav Sharma",
        role: "Platform Engineering",
        quote:
          "Architecting resilient, scalable platforms that power our core digital product ecosystem.",
        image: "/avatar-engineer.svg",
        alt: "Aarav Sharma, Platform Engineering",
      };

  const avatar2: AvatarItem = content?.avatars?.[1]
    ? {
        id: content.avatars[1].id,
        name: content.avatars[1].name,
        role: content.avatars[1].role,
        quote: content.avatars[1].quote,
        image: content.avatars[1].image,
        alt: `${content.avatars[1].name}, ${content.avatars[1].role}`,
      }
    : {
        id: "designer",
        name: "Elena Vance",
        role: "Product & Experience",
        quote:
          "Designing seamless, human-centred interfaces where intuitive interaction meets scalable design systems.",
        image: "/avatar-designer.svg",
        alt: "Elena Vance, Product & Experience Lead",
      };

  const avatar3: AvatarItem = content?.avatars?.[2]
    ? {
        id: content.avatars[2].id,
        name: content.avatars[2].name,
        role: content.avatars[2].role,
        quote: content.avatars[2].quote,
        image: content.avatars[2].image,
        alt: `${content.avatars[2].name}, ${content.avatars[2].role}`,
      }
    : {
        id: "traveler",
        name: "Marcus Sterling",
        role: "TripO Community Lead",
        quote:
          "Connecting travelers worldwide through discovery, curated itineraries, and vibrant community insights.",
        image: "/avatar-traveler.svg",
        alt: "Marcus Sterling, TripO Community Lead",
      };

  const statIndicators: StatIndicator[] = content?.stats
    ? content.stats.map((s) => ({
        id: s.id,
        tag: s.tag,
        title: s.title,
        value: s.value,
        description: s.description,
        icon: getStatIcon(s.icon_name),
      }))
    : [
        {
          id: "tripo",
          tag: "FLAGSHIP PLATFORM",
          title: "Travel Innovation",
          value: "TripO Ecosystem",
          description:
            "Redefining travel discovery, curated planning, and seamless booking for modern travelers.",
          icon: <Compass className="w-6 h-6 stroke-[1.8]" />,
        },
        {
          id: "engineering",
          tag: "CORE CAPABILITY",
          title: "Product Engineering",
          value: "Scalable Architecture",
          description:
            "Engineered with modern frameworks, reliable microservices, and high-throughput systems.",
          icon: <Code2 className="w-6 h-6 stroke-[1.8]" />,
        },
        {
          id: "network",
          tag: "NETWORK FOCUS",
          title: "Global Reach",
          value: "Connected Platforms",
          description:
            "Bridging technology, businesses, and everyday users across travel and enterprise domains.",
          icon: <Globe2 className="w-6 h-6 stroke-[1.8]" />,
        },
        {
          id: "automation",
          tag: "MODERN APPROACH",
          title: "Intelligent Systems",
          value: "AI & Automation",
          description:
            "Leveraging intelligent workflows to eliminate operational friction and deliver fast performance.",
          icon: <Sparkles className="w-6 h-6 stroke-[1.8]" />,
        },
      ];

  const bgStyle: React.CSSProperties = {
    backgroundColor: sectionStyle?.background?.is_transparent
      ? 'transparent'
      : sectionStyle?.background?.color || undefined,
  };
  if (sectionStyle?.background?.image_url) {
    bgStyle.backgroundImage = `url('${encodeURI(sectionStyle.background.image_url)}')`;
    bgStyle.backgroundSize = sectionStyle.background.image_size || 'cover';
    bgStyle.backgroundPosition = sectionStyle.background.image_position || 'center';
    bgStyle.backgroundRepeat = sectionStyle.background.image_repeat || 'no-repeat';
    if (sectionStyle.background.image_attachment && sectionStyle.background.image_attachment !== 'scroll') {
      bgStyle.backgroundAttachment = sectionStyle.background.image_attachment;
    }
  }

  return (
    <Tooltip.Provider delayDuration={150}>
      <section
        className="py-20 lg:py-28 bg-[#f8fafc]/70 relative border-t border-b border-slate-100 overflow-hidden"
        style={bgStyle}
        aria-label="Our Community"
      >
        {/* Subtle decorative background glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 relative z-10">
          {/* Centred Community Badge */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold tracking-[0.22em] uppercase bg-white text-[#1637ab] border border-blue-100/80 shadow-xs"
              style={{
                color: sectionStyle?.typography?.subheading?.color,
                fontSize: sectionStyle?.typography?.subheading?.size,
              }}
            >
              <span className="w-2 h-2 rounded-full bg-[#0153bf] animate-pulse" />
              {badge}
            </span>
          </div>

          {/* Large Multiline Headline with Inline Avatars */}
          <div className="max-w-4xl mx-auto text-center mb-8 sm:mb-12">
            <h2
              className="text-[28px] sm:text-[38px] md:text-[46px] lg:text-[52px] font-extrabold text-[#0a1931] tracking-tight leading-[1.2]"
              style={{
                color: sectionStyle?.typography?.heading?.color,
                fontSize: sectionStyle?.typography?.heading?.size,
              }}
            >
              {headline.includes("build technology") ? (
                <>
                  We bring together the people who{" "}
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar1} />
                  </span>{" "}
                  build technology, the businesses that{" "}
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar2} />
                  </span>{" "}
                  use it, and the communities that{" "}
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar3} />
                  </span>{" "}
                  grow with it.
                </>
              ) : (
                <>
                  {headline}{" "}
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar1} />
                  </span>
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar2} />
                  </span>
                  <span className="inline-block align-middle">
                    <AvatarTooltip avatar={avatar3} />
                  </span>
                </>
              )}
            </h2>
          </div>

          {/* Supporting Context */}
          <p className="max-w-2xl mx-auto text-center text-slate-600 text-base sm:text-lg leading-relaxed mb-16 lg:mb-20">
            {description}
          </p>

          {/* Four-Column Statistics & Indicators Presentation - Single Column on Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl bg-white border border-slate-200/80 shadow-sm divide-y sm:divide-y-0 sm:divide-x divide-slate-100 overflow-hidden">
            {statIndicators.map((stat, index) => {
              const isHovered = activeStat === stat.id;
              const isHiddenOnMobile = !showAllStats && index >= 3;
              return (
                <div
                  key={stat.id}
                  className={cn(
                    "p-6 sm:p-8 lg:p-10 flex-col justify-between group transition-all duration-300 hover:bg-blue-50/30 relative",
                    isHiddenOnMobile ? "hidden sm:flex" : "flex"
                  )}
                  onMouseEnter={() => setActiveStat(stat.id)}
                  onMouseLeave={() => setActiveStat(null)}
                >
                  <div>
                    {/* Top row: Icon with animated logo-to-statistic hover effect */}
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300",
                          isHovered
                            ? "bg-[#0153bf] text-white scale-110 shadow-md shadow-blue-500/20"
                            : "bg-blue-50 text-[#0153bf]"
                        )}
                      >
                        {stat.icon}
                      </div>
                      <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        {stat.tag}
                      </span>
                    </div>

                    {/* Indicator Value & Title */}
                    <h3 className="text-xl lg:text-2xl font-extrabold text-[#0a1931] tracking-tight mb-2 group-hover:text-[#0153bf] transition-colors">
                      {stat.value}
                    </h3>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                      {stat.title}
                    </p>

                    {/* Description */}
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {stat.description}
                    </p>
                  </div>

                  {/* Bottom indicator hint */}
                  <div className="mt-6 pt-4 border-t border-slate-100/80 flex items-center justify-between text-xs font-medium text-slate-400 group-hover:text-[#0153bf] transition-colors">
                    <span>MID Technology Initiative</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile View More / Show Less Button */}
          {statIndicators.length > 3 && (
            <div className="mt-8 flex justify-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllStats(!showAllStats)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#0153bf] bg-white hover:bg-blue-50/80 border border-slate-200/80 shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] active:scale-95"
                aria-expanded={showAllStats}
              >
                <span>{showAllStats ? "Show Less" : "View More"}</span>
                {showAllStats ? (
                  <ChevronUp className="w-4 h-4 stroke-[2.2]" />
                ) : (
                  <ChevronDown className="w-4 h-4 stroke-[2.2]" />
                )}
              </button>
            </div>
          )}
        </div>
      </section>
    </Tooltip.Provider>
  );
}

function AvatarTooltip({ avatar }: { avatar: AvatarItem }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          className="relative inline-flex items-center justify-center align-middle mx-1 sm:mx-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] rounded-full group"
          aria-label={`View testimonial from ${avatar.name}`}
        >
          <img
            src={avatar.image}
            alt={avatar.alt}
            className="w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full object-cover ring-2 ring-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:ring-[#0153bf]"
            width={48}
            height={48}
            loading="lazy"
          />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={8}
          className="z-50 max-w-xs rounded-2xl bg-[#0a1931] p-4 text-white shadow-xl animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <div className="flex items-center gap-3 mb-2">
            <img
              src={avatar.image}
              alt=""
              className="w-8 h-8 rounded-full object-cover ring-1 ring-white/30"
              width={32}
              height={32}
            />
            <div>
              <p className="text-sm font-bold leading-tight">{avatar.name}</p>
              <p className="text-[11px] text-blue-300 leading-tight">
                {avatar.role}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed italic">
            &ldquo;{avatar.quote}&rdquo;
          </p>
          <Tooltip.Arrow className="fill-[#0a1931]" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export default Testimonial1;
