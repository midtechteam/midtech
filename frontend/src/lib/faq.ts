import { CONTACT_EMAIL, locationLine } from './seo';

export interface FaqItem {
  q: string;
  a: string;
  link?: { href: string; label: string; external?: boolean };
}

/**
 * Visible FAQ on the home page. The FAQPage JSON-LD is generated from this same
 * array, so the markup always matches the visible text exactly.
 */
export const HOME_FAQ: FaqItem[] = [
  {
    q: 'What is MID Technology Private Limited?',
    a: 'MID Technology Private Limited is an Indian technology company that builds its own digital products and delivers technology services for businesses. It is also known as MID Technologies and is the company behind the TripO travel platform.',
    link: { href: '/about', label: 'About MID Technology Private Limited' },
  },
  {
    q: 'What does MID Technologies do?',
    a: 'MID Technologies builds digital products and provides software development, web and mobile app development, AI solutions, automation, product engineering and digital platform development for businesses.',
    link: { href: '/services', label: 'Our software and app development services' },
  },
  {
    q: 'What is TripO?',
    a: 'TripO is the flagship travel platform built by MID Technology Private Limited. It helps people discover destinations, plan trips and book travel, and it is available at tripoapp.in.',
    link: { href: '/products', label: 'Learn more about TripO' },
  },
  {
    q: 'Which services does MID Technology offer?',
    a: 'MID Technology offers six services: software development, web and mobile applications, AI solutions, automation, product engineering and digital platforms. Each service is delivered with a focus on scalable architecture and user-centred design.',
    link: { href: '/services', label: 'See all technology services' },
  },
  {
    q: 'Where is MID Technology located?',
    a: `MID Technology Private Limited is based in ${locationLine()} and works with individuals and businesses that need digital products and technology services.`,
  },
  {
    q: 'How can I contact MID Technology?',
    a: `You can reach MID Technology Private Limited through the contact form on madeby-mid.com or by email at ${CONTACT_EMAIL}. For TripO questions, visit tripoapp.in.`,
    link: { href: '/contact', label: 'Contact MID Technology' },
  },
  {
    q: 'How do I get a website or app built by MID Technologies?',
    a: 'Share your project details through the contact form on our website, including what you want to build and your timeline. Our team will get back to you to discuss your requirements and the next steps.',
    link: { href: '/contact', label: 'Start a website or app project' },
  },
  {
    q: 'Is MID Technology related to 3D-MID or MediaTek?',
    a: 'No. MID Technology Private Limited is a software and digital products company. It is not related to Molded Interconnect Devices (3D-MID), MediaTek, or "mid-tech" assistive technology devices.',
  },
];
