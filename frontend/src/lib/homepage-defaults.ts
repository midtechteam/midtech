import { HomePageContent } from '../types';

export const DEFAULT_HOMEPAGE_CONTENT: HomePageContent = {
  section_order: ['hero', 'showcase', 'capabilities', 'community'],
  hero: {
    is_visible: true,
    eyebrow: 'A HYBRID COMPANY',
    headline_line1: 'Building Technology for',
    headline_line2: 'People, Travel & Beyond.',
    description:
      'MID Technology Private Limited is a product-focused technology company building innovative digital platforms that connect people, places and possibilities.',
    primary_cta_text: 'Explore Our Products',
    primary_cta_link: '/products',
    secondary_cta_text: 'About MID',
    secondary_cta_link: '/about',
    background_image: '/Smiling Woman with MID Laptop.png',
  },
  showcase: {
    is_visible: true,
    heading: 'Innovating at the Intersection of Technology & Travel',
    description:
      'As the parent company of TripO, MID Technology is focused on building digital products that make travel seamless and technology accessible. We believe in creating platforms that genuinely improve how people experience the world.',
    cards: [
      {
        id: 'card-product-first',
        title: 'Product-First Approach',
        description:
          'We build products that solve real problems, focusing on user experience, reliability, and scalable architecture.',
        badge: 'Our Philosophy',
        tags: ['Product Design', 'User Experience'],
        image: '/card-product-design.svg',
        image_alt:
          'Product-First Approach illustration showing user experience and scalable system architecture',
        link: '/products',
        is_visible: true,
      },
      {
        id: 'card-tripo-innovation',
        title: 'Travel Innovation',
        description:
          'Our flagship product TripO is redefining how people discover, plan, and experience travel adventures.',
        badge: 'Flagship Product',
        tags: ['TripO', 'Travel Technology'],
        image: '/card-tripo-flagship.svg',
        image_alt: 'TripO flagship travel app platform discovery and planning preview',
        link: 'https://tripoapp.in/',
        is_visible: true,
      },
      {
        id: 'card-technology-driven',
        title: 'Technology-Driven',
        description:
          'Leveraging modern web frameworks and intelligent automation to deliver seamless, performant platforms.',
        badge: 'Our Approach',
        tags: ['Engineering', 'Innovation'],
        image: '/card-technology-driven.svg',
        image_alt:
          'Technology-Driven engineering and cloud automation platform architecture',
        link: '/services',
        is_visible: true,
      },
    ],
  },
  capabilities: {
    is_visible: true,
    eyebrow: 'OUR CAPABILITIES',
    heading: 'Engineering Digital Excellence',
    subtitle:
      'From concept to scale, we combine modern technology with human-centred design to deliver robust, impact-driven platforms.',
    features: [
      {
        id: 'feat-1',
        title: 'Product-First Engineering',
        description:
          'Build digital products around real user needs and practical business outcomes.',
        icon_name: 'terminal',
        is_visible: true,
      },
      {
        id: 'feat-2',
        title: 'AI & Intelligent Automation',
        description:
          'Integrate AI capabilities and automation into useful digital experiences.',
        icon_name: 'brain',
        is_visible: true,
      },
      {
        id: 'feat-3',
        title: 'Scalable Architecture',
        description:
          'Design reliable platforms that can evolve with business requirements.',
        icon_name: 'server',
        is_visible: true,
      },
      {
        id: 'feat-4',
        title: 'Travel Technology Innovation',
        description:
          'Develop technology that improves travel discovery and planning.',
        icon_name: 'plane',
        is_visible: true,
      },
      {
        id: 'feat-5',
        title: 'Modern Web Development',
        description:
          'Build responsive, maintainable, high-performance web applications.',
        icon_name: 'code',
        is_visible: true,
      },
      {
        id: 'feat-6',
        title: 'User-Centred Experiences',
        description:
          'Create intuitive interfaces with usability and accessibility in mind.',
        icon_name: 'users',
        is_visible: true,
      },
      {
        id: 'feat-7',
        title: 'Secure & Reliable Systems',
        description:
          'Prioritize security, stability, and responsible engineering practices.',
        icon_name: 'shield',
        is_visible: true,
      },
      {
        id: 'feat-8',
        title: 'Continuous Innovation',
        description:
          'Improve products through iteration, experimentation, and emerging technology.',
        icon_name: 'rocket',
        is_visible: true,
      },
    ],
  },
  community: {
    is_visible: true,
    badge: 'OUR COMMUNITY',
    headline:
      'We bring together the people who build technology, the businesses that use it, and the communities that grow with it.',
    description:
      'MID Technology is committed to building digital platforms that make technology accessible and travel seamless. Our community connects passionate creators, forward-looking teams, and travelers worldwide.',
    avatars: [
      {
        id: 'engineer',
        name: 'Aarav Sharma',
        role: 'Platform Engineering',
        quote:
          'Architecting resilient, scalable platforms that power our core digital product ecosystem.',
        image: '/avatar-engineer.svg',
      },
      {
        id: 'designer',
        name: 'Elena Vance',
        role: 'Product & Experience',
        quote:
          'Designing seamless, human-centred interfaces where intuitive interaction meets scalable design systems.',
        image: '/avatar-designer.svg',
      },
      {
        id: 'traveler',
        name: 'Marcus Sterling',
        role: 'TripO Community Lead',
        quote:
          'Connecting travelers worldwide through discovery, curated itineraries, and vibrant community insights.',
        image: '/avatar-traveler.svg',
      },
    ],
    stats: [
      {
        id: 'tripo',
        tag: 'FLAGSHIP PLATFORM',
        title: 'Travel Innovation',
        value: 'TripO Ecosystem',
        description:
          'Redefining travel discovery, curated planning, and seamless booking for modern travelers.',
        icon_name: 'compass',
      },
      {
        id: 'engineering',
        tag: 'CORE CAPABILITY',
        title: 'Product Engineering',
        value: 'Scalable Architecture',
        description:
          'Engineered with modern frameworks, reliable microservices, and high-throughput systems.',
        icon_name: 'code',
      },
      {
        id: 'network',
        tag: 'NETWORK FOCUS',
        title: 'Global Reach',
        value: 'Connected Platforms',
        description:
          'Bridging technology, businesses, and everyday users across travel and enterprise domains.',
        icon_name: 'globe',
      },
      {
        id: 'automation',
        tag: 'MODERN APPROACH',
        title: 'Intelligent Systems',
        value: 'AI & Automation',
        description:
          'Leveraging intelligent workflows to eliminate operational friction and deliver fast performance.',
        icon_name: 'sparkles',
      },
    ],
  },
};
