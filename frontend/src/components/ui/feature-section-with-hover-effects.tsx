import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  IconTerminal2,
  IconBrain,
  IconServer2,
  IconPlaneDeparture,
  IconCode,
  IconUsers,
  IconShieldCheck,
  IconRocket,
} from "@tabler/icons-react";
import type { CapabilitiesSectionContent, SectionStyleConfig } from "../../types";

export interface FeatureItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface FeaturesSectionProps {
  content?: CapabilitiesSectionContent;
  sectionStyle?: SectionStyleConfig;
}

function getFeatureIcon(iconName: string): React.ReactNode {
  switch (iconName.toLowerCase()) {
    case "brain":
      return <IconBrain className="w-8 h-8 stroke-[1.75]" />;
    case "server":
      return <IconServer2 className="w-8 h-8 stroke-[1.75]" />;
    case "plane":
      return <IconPlaneDeparture className="w-8 h-8 stroke-[1.75]" />;
    case "code":
      return <IconCode className="w-8 h-8 stroke-[1.75]" />;
    case "users":
      return <IconUsers className="w-8 h-8 stroke-[1.75]" />;
    case "shield":
      return <IconShieldCheck className="w-8 h-8 stroke-[1.75]" />;
    case "rocket":
      return <IconRocket className="w-8 h-8 stroke-[1.75]" />;
    case "terminal":
    default:
      return <IconTerminal2 className="w-8 h-8 stroke-[1.75]" />;
  }
}

export function FeaturesSectionWithHoverEffects({ content, sectionStyle }: FeaturesSectionProps = {}) {
  const [showAll, setShowAll] = useState(false);

  if (content && content.is_visible === false) {
    return null;
  }

  const eyebrow = content?.eyebrow ?? "OUR CAPABILITIES";
  const heading = content?.heading ?? "Engineering Digital Excellence";
  const subtitle =
    content?.subtitle ??
    "From concept to scale, we combine modern technology with human-centred design to deliver robust, impact-driven platforms.";

  const features: FeatureItem[] = content?.features
    ? content.features
        .filter((f) => f.is_visible !== false)
        .map((f) => ({
          title: f.title,
          description: f.description,
          icon: getFeatureIcon(f.icon_name),
        }))
    : [
        {
          title: "Product-First Engineering",
          description:
            "Build digital products around real user needs and practical business outcomes.",
          icon: <IconTerminal2 className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "AI & Intelligent Automation",
          description:
            "Integrate AI capabilities and automation into useful digital experiences.",
          icon: <IconBrain className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "Scalable Architecture",
          description:
            "Design reliable platforms that can evolve with business requirements.",
          icon: <IconServer2 className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "Travel Technology Innovation",
          description:
            "Develop technology that improves travel discovery and planning.",
          icon: <IconPlaneDeparture className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "Modern Web Development",
          description:
            "Build responsive, maintainable, high-performance web applications.",
          icon: <IconCode className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "User-Centred Experiences",
          description:
            "Create intuitive interfaces with usability and accessibility in mind.",
          icon: <IconUsers className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "Secure & Reliable Systems",
          description:
            "Prioritize security, stability, and responsible engineering practices.",
          icon: <IconShieldCheck className="w-8 h-8 stroke-[1.75]" />,
        },
        {
          title: "Continuous Innovation",
          description:
            "Improve products through iteration, experimentation, and emerging technology.",
          icon: <IconRocket className="w-8 h-8 stroke-[1.75]" />,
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
    <section
      className="py-20 lg:py-28 bg-white relative z-10"
      style={bgStyle}
      aria-label="Core Capabilities"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14 lg:mb-20">
          <p
            className="text-[12px] sm:text-[13px] font-semibold tracking-[0.24em] uppercase text-[#1637ab] mb-3"
            style={{
              color: sectionStyle?.typography?.subheading?.color,
              fontSize: sectionStyle?.typography?.subheading?.size,
            }}
          >
            {eyebrow}
          </p>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0a1931] tracking-tight mb-5"
            style={{
              color: sectionStyle?.typography?.heading?.color,
              fontSize: sectionStyle?.typography?.heading?.size,
            }}
          >
            {heading}
          </h2>
          <p
            className="text-slate-600 text-base sm:text-lg leading-relaxed"
            style={{
              color: sectionStyle?.typography?.body?.color,
              fontSize: sectionStyle?.typography?.body?.size,
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Feature Grid - Single Column on Mobile, 2 Col on Tablet, 4 Col on Desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 relative rounded-3xl border border-slate-100 overflow-hidden bg-white shadow-sm">
          {features.map((feature, index) => (
            <Feature
              key={feature.title}
              {...feature}
              index={index}
              total={features.length}
              showAll={showAll}
            />
          ))}
        </div>

        {/* Mobile View More / Show Less Button */}
        {features.length > 3 && (
          <div className="mt-8 flex justify-center md:hidden">
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#0153bf] bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/60 shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0153bf] active:scale-95"
              aria-expanded={showAll}
            >
              <span>{showAll ? "Show Less" : "View More Capabilities"}</span>
              {showAll ? (
                <ChevronUp className="w-4 h-4 stroke-[2.2]" />
              ) : (
                <ChevronDown className="w-4 h-4 stroke-[2.2]" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

const Feature = ({
  title,
  description,
  icon,
  index,
  total,
  showAll,
}: FeatureItem & { index: number; total: number; showAll: boolean }) => {
  const isHiddenOnMobile = !showAll && index >= 3;
  const isLastVisibleMobile = !showAll ? index === 2 || index === total - 1 : index === total - 1;

  return (
    <div
      className={cn(
        "flex-col py-8 sm:py-10 px-6 sm:px-8 relative group/feature transition-colors duration-200 border-slate-100",
        isHiddenOnMobile ? "hidden md:flex" : "flex",
        "md:border-r",
        index % 2 === 1 && "md:border-r-0 lg:border-r",
        (index === 3 || index === 7) && "lg:border-r-0",
        index < 6 && "md:border-b",
        index < 4 && "lg:border-b",
        index >= 4 && "lg:border-b-0",
        !isLastVisibleMobile ? "border-b md:border-b-auto" : "border-b-0 md:border-b-auto"
      )}
    >
      {/* Interactive hover gradient */}
      {index < 4 ? (
        <div
          className="opacity-0 group-hover/feature:opacity-100 transition duration-300 absolute inset-0 h-full w-full bg-gradient-to-t from-blue-50/70 via-blue-50/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      ) : (
        <div
          className="opacity-0 group-hover/feature:opacity-100 transition duration-300 absolute inset-0 h-full w-full bg-gradient-to-b from-blue-50/70 via-blue-50/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Feature Icon */}
      <div className="mb-5 relative z-10 text-[#0153bf] group-hover/feature:text-[#0a1931] transition-colors duration-200">
        {icon}
      </div>

      {/* Animated accent bar & Title */}
      <div className="text-[18px] font-bold mb-2.5 relative z-10 tracking-tight">
        <div
          className="absolute -left-6 sm:-left-8 inset-y-0 h-5 my-auto w-1 rounded-r-full bg-slate-200 group-hover/feature:bg-[#0153bf] group-hover/feature:h-7 transition-all duration-300"
          aria-hidden="true"
        />
        <span className="text-[#0a1931] group-hover/feature:translate-x-1.5 transition-transform duration-200 inline-block">
          {title}
        </span>
      </div>

      {/* Feature Description */}
      <p className="text-[14px] text-slate-600 leading-relaxed relative z-10">
        {description}
      </p>
    </div>
  );
};

export default FeaturesSectionWithHoverEffects;
