export interface ContactFormData {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export interface JobOpening {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface JobApplication {
  id: string;
  job_opening_id: string;
  applicant_name: string;
  email: string;
  phone: string;
  resume_path?: string;
  cover_letter?: string;
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired';
  created_at: string;
}

export type ProductImageFit = 'cover' | 'contain' | 'fill' | 'original';

export interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  features: string[];
  url?: string;
  image_url?: string;
  image_fit?: ProductImageFit;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// --- Home Page Content Management ---

export interface HeroSectionContent {
  is_visible: boolean;
  eyebrow: string;
  headline_line1: string;
  headline_line2: string;
  description: string;
  primary_cta_text: string;
  primary_cta_link: string;
  secondary_cta_text: string;
  secondary_cta_link: string;
  background_image: string;
}

export interface ShowcaseCardContent {
  id: string;
  title: string;
  description: string;
  badge: string;
  tags: string[];
  image: string;
  image_alt: string;
  link: string;
  is_visible: boolean;
}

export interface ShowcaseSectionContent {
  is_visible: boolean;
  heading: string;
  description: string;
  cards: ShowcaseCardContent[];
}

export interface CapabilityItemContent {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  is_visible: boolean;
}

export interface CapabilitiesSectionContent {
  is_visible: boolean;
  eyebrow: string;
  heading: string;
  subtitle: string;
  features: CapabilityItemContent[];
}

export interface CommunityAvatarContent {
  id: string;
  name: string;
  role: string;
  quote: string;
  image: string;
}

export interface CommunityStatContent {
  id: string;
  tag: string;
  title: string;
  value: string;
  description: string;
  icon_name: string;
}

export interface CommunitySectionContent {
  is_visible: boolean;
  badge: string;
  headline: string;
  description: string;
  avatars: CommunityAvatarContent[];
  stats: CommunityStatContent[];
}

export interface HomePageContent {
  section_order: string[];
  hero: HeroSectionContent;
  showcase: ShowcaseSectionContent;
  capabilities: CapabilitiesSectionContent;
  community: CommunitySectionContent;
  updated_at?: string;
}

// --- Pages Content Management ---

export interface AboutValueItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
}

export interface AboutPageData {
  header: {
    eyebrow: string;
    title: string;
    description: string;
  };
  story: {
    title: string;
    paragraphs: string[];
  };
  mission: {
    title: string;
    description: string;
  };
  vision: {
    title: string;
    description: string;
  };
  relationship: {
    title: string;
    description: string;
    button_text: string;
    button_url: string;
  };
  values: AboutValueItem[];
  updated_at?: string;
}

export interface ProductItemData {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  features: string[];
  url?: string;
  image_url?: string;
  image_fit?: ProductImageFit;
  badge?: string;
  is_published: boolean;
}

export interface ProductsPageData {
  header: {
    eyebrow: string;
    title: string;
    description: string;
  };
  products: ProductItemData[];
  updated_at?: string;
}

export interface ServiceItemData {
  id: string;
  icon: string;
  title: string;
  description: string;
  capabilities: string[];
  image_url?: string;
  is_published: boolean;
}

export interface ServicesPageData {
  header: {
    eyebrow: string;
    title: string;
    description: string;
  };
  cta: {
    title: string;
    description: string;
    button_text: string;
    button_url: string;
  };
  services: ServiceItemData[];
  updated_at?: string;
}

export interface WhyJoinItemData {
  id: string;
  title: string;
  desc: string;
}

export interface JobOpeningItemData {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string[];
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CareersPageData {
  header: {
    eyebrow: string;
    title: string;
    description: string;
  };
  why_join: {
    title: string;
    items: WhyJoinItemData[];
  };
  job_openings: JobOpeningItemData[];
  updated_at?: string;
}

export interface ContactPageData {
  header: {
    eyebrow: string;
    title: string;
    description: string;
  };
  info: {
    email_label: string;
    email_description: string;
    email_address: string;
    location_label: string;
    location_value: string;
    tripo_title: string;
    tripo_description: string;
    tripo_url: string;
    tripo_link_text: string;
  };
  updated_at?: string;
}

export interface SocialMediaLinks {
  linkedin?: string;
  github?: string;
  twitter?: string;
  instagram?: string;
  youtube?: string;
}

export interface WebsiteSettingsData {
  social_links: SocialMediaLinks;
  updated_at?: string | null;
}

// --- Section Design & Typography Customization ---

export interface TypographyElementStyle {
  color?: string;
  size?: string;
}

export interface SectionTypographyStyle {
  heading?: TypographyElementStyle;
  subheading?: TypographyElementStyle;
  body?: TypographyElementStyle;
  supporting?: TypographyElementStyle;
  button?: TypographyElementStyle;
}

export interface SectionBackgroundStyle {
  color?: string;
  is_transparent?: boolean;
  image_url?: string;
  image_size?: 'cover' | 'contain' | 'auto' | string;
  image_position?: 'center' | 'top' | 'bottom' | 'left' | 'right' | string;
  image_repeat?: 'no-repeat' | 'repeat' | string;
  image_attachment?: 'scroll' | 'fixed' | string;
}

export interface SectionStyleConfig {
  background?: SectionBackgroundStyle;
  typography?: SectionTypographyStyle;
}

export interface SectionStylesData {
  styles: Record<string, Record<string, SectionStyleConfig>>;
  updated_at?: string | null;
}

