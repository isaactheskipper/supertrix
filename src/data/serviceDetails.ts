/**
 * Verified service descriptions and imagery from the individual service pages
 * of https://supertrixevents.co.ke/services/. Copy is reproduced faithfully;
 * no packages, prices, equipment or capabilities have been invented.
 */
export type ServiceDetail = {
  slug: string;
  title: string;
  lead: string;
  paragraphs: string[];
  offerings: string[];
  chapters?: { title: string; body: string }[];
  hero: string;
  gallery: string[];
  source: string;
  interest: string;
};

export const serviceDetails: ServiceDetail[] = [
  {
    slug: 'weddings-and-engagements',
    title: 'Weddings & Engagements',
    lead: 'Your love story deserves a celebration as unique as your journey together.',
    paragraphs: [
      'Your love story deserves a celebration as unique as your journey together. We specialize in planning elegant weddings and memorable engagement ceremonies, bringing together stunning décor, seamless coordination, and personalized touches that reflect your style.',
      'From the first consultation to the final farewell, we work closely with you to ensure every detail is perfectly executed, creating a beautiful occasion you’ll cherish for a lifetime.',
    ],
    offerings: [
      'Elegant weddings',
      'Memorable engagement ceremonies',
      'Stunning décor',
      'Seamless coordination',
      'Personalized touches that reflect your style',
    ],
    hero: 'images/services/weddings-and-engagements-hero.webp',
    gallery: [
      'images/services/weddings-and-engagements-1.webp',
      'images/services/weddings-and-engagements-2.webp',
      'images/services/weddings-and-engagements-3.webp',
      'images/services/weddings-and-engagements-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/weddings-and-engagements/',
    interest: 'Weddings & Engagements',
  },
  {
    slug: 'event-planning',
    title: 'Event Planning',
    lead: 'From concept to execution, we handle every detail with care and precision.',
    paragraphs: [
      'From concept to execution, we handle every detail with care and precision — so your event unfolds exactly as envisioned. Our services include:',
    ],
    offerings: [
      'Photography, videography & audio coordination',
      'Wedding & event décor design',
      'Etiquette & protocol consultation',
      'Trusted vendor sourcing & recommendations',
      'Planning & coordination meetings',
      'Dedicated concierge assistance',
      'Venue selection & management',
      'Guest list management',
      'Budget development & tracking',
    ],
    hero: 'images/services/event-planning-hero.webp',
    gallery: [
      'images/services/event-planning-1.webp',
      'images/services/event-planning-2.webp',
      'images/services/event-planning-3.webp',
      'images/services/event-planning-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/event-planning/',
    interest: 'Event Planning',
  },
  {
    slug: 'corporate-events',
    title: 'Corporate Events',
    lead: 'Elevate your business events and exhibitions with professional planning.',
    paragraphs: [
      'Elevate your business events and exhibitions with professional planning, seamless coordination, and exceptional execution. Whether it’s a conference, exhibition, trade show, product launch, seminar, award ceremony, corporate celebration, or industry-related event, we create engaging experiences that strengthen your brand and leave a lasting impression on every attendee.',
      'Our team manages every aspect of your event or exhibition, from venue selection, setup, branding, exhibitor coordination, and booth management to technical support, logistics, guest registration, and on-site event management. With every detail carefully coordinated, you can focus on achieving your business objectives while we deliver a polished, professional, and memorable experience.',
    ],
    offerings: [
      'Conferences & exhibitions',
      'Trade shows & product launches',
      'Seminars & award ceremonies',
      'Corporate celebrations & industry events',
      'Venue selection, setup & branding',
      'Exhibitor coordination & booth management',
      'Technical support & logistics',
      'Guest registration & on-site event management',
    ],
    hero: 'images/services/corporate-events-hero.webp',
    gallery: [
      'images/services/corporate-events-1.webp',
      'images/services/corporate-events-2.webp',
      'images/services/corporate-events-3.webp',
      'images/services/corporate-events-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/corporate-events/',
    interest: 'Corporate Events',
  },
  {
    slug: 'state-and-county-functions',
    title: 'State & County Functions',
    lead: 'Official events demand professionalism, flawless coordination and attention to detail.',
    paragraphs: [
      'Official events demand professionalism, flawless coordination, and exceptional attention to detail. We provide event planning and management for state and county functions from start to finish. We hold every ceremony, conference, and public gathering to the highest standards.',
      'Our experienced team provides reliable logistics, quality event equipment, and polished presentation. We help government institutions host successful, impactful events with confidence.',
    ],
    offerings: [
      'Ceremonies',
      'Conferences',
      'Public gatherings',
      'Reliable logistics',
      'Quality event equipment',
      'Polished presentation',
    ],
    hero: 'images/services/state-and-county-functions-hero.webp',
    gallery: [
      'images/services/state-and-county-functions-1.webp',
      'images/services/state-and-county-functions-2.webp',
      'images/services/state-and-county-functions-3.webp',
      'images/services/state-and-county-functions-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/state-and-county-functions/',
    interest: 'State & County Functions',
  },
  {
    slug: 'birthdays-and-gender-reveals',
    title: 'Birthdays & Gender Reveals',
    lead: 'Celebrate life’s happiest milestones with beautifully planned occasions.',
    paragraphs: [
      'Celebrate life’s happiest milestones with beautifully planned birthday parties and unforgettable gender reveal celebrations. From elegant décor and themed setups to entertainment and catering, we create joyful experiences that leave lasting memories for you and your guests.',
      'Whether you’re planning an intimate family gathering or a grand celebration, our team handles every detail with creativity, precision, and care, allowing you to relax and enjoy every special moment.',
    ],
    offerings: [
      'Birthday parties',
      'Gender reveal celebrations',
      'Elegant décor & themed setups',
      'Entertainment & catering',
      'Intimate family gatherings & grand celebrations',
    ],
    hero: 'images/services/birthdays-and-gender-reveals-hero.webp',
    gallery: [
      'images/services/birthdays-and-gender-reveals-1.webp',
      'images/services/birthdays-and-gender-reveals-2.webp',
      'images/services/birthdays-and-gender-reveals-3.webp',
      'images/services/birthdays-and-gender-reveals-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/birthdays-and-gender-reveals/',
    interest: 'Birthdays & Gender Reveals',
  },
  {
    slug: 'graduation-ceremonies',
    title: 'Graduation Ceremonies',
    lead: 'Every achievement deserves a memorable celebration.',
    paragraphs: [
      'Graduation marks the beginning of exciting new opportunities, and every achievement deserves a memorable celebration. We help schools, institutions, families, and graduates create elegant ceremonies that honor hard work and inspire future success.',
      'With professional event coordination, stylish décor, quality seating arrangements, and reliable support services, we ensure every graduation event runs smoothly from start to finish.',
    ],
    offerings: [
      'Professional event coordination',
      'Stylish décor',
      'Quality seating arrangements',
      'Reliable support services',
    ],
    hero: 'images/services/graduation-ceremonies-hero.webp',
    gallery: [
      'images/services/graduation-ceremonies-1.webp',
      'images/services/graduation-ceremonies-2.webp',
      'images/services/graduation-ceremonies-3.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/graduation-ceremonies/',
    interest: 'Graduation Ceremonies',
  },
  {
    slug: 'funerals-and-memorials',
    title: 'Funerals & Memorials',
    lead: 'Compassionate and dependable support in life’s most difficult moments.',
    paragraphs: [
      'During life’s most difficult moments, compassionate and dependable support makes all the difference. We provide respectful funeral and memorial event services that help families honor their loved ones with dignity, care, and thoughtful attention to every detail.',
      'Our team manages venue arrangements, seating, tents, public address systems, décor, and other essential services, giving families the space to focus on remembrance while we handle the logistics.',
    ],
    offerings: [
      'Venue arrangements',
      'Seating & tents',
      'Public address systems',
      'Décor & other essential services',
    ],
    hero: 'images/services/funerals-and-memorials-hero.webp',
    gallery: [
      'images/services/funerals-and-memorials-1.webp',
      'images/services/funerals-and-memorials-2.webp',
      'images/services/funerals-and-memorials-3.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/funerals-and-memorials/',
    interest: 'Funerals & Memorials',
  },
  {
    slug: 'bespoke-structural-venues',
    title: 'Bespoke Structural Venues & Premium Shelter Systems',
    lead: 'We transform open-air concepts into unforgettable realities.',
    paragraphs: [
      'We transform open-air concepts into unforgettable realities. Whether engineering a large-scale festival landscape or designing an intimate, high-end gala, we provide the ultimate foundation for your event. From direct consumer rentals to bespoke architectural design, we build the environments where experiences happen, handling every logistical detail from concept to flawless execution.',
    ],
    chapters: [
      {
        title: 'Full-Service Event Shelter & Canopy Rentals',
        body: 'Direct, dependable, and completely managed from start to finish. Our rental line provides high-quality marquees and professional canopies tailored for local markets, street fairs, and community celebrations. We eliminate the guesswork by handling all transport, structural anchoring, precision installation, and post-event removal, leaving you with reliable protection from the elements and total peace of mind.',
      },
      {
        title: 'Complete Outdoor Venue Hosting Packages',
        body: 'Why piece together multiple vendors when you can have a singular, turnkey partner? Our comprehensive hosting packages are engineered specifically for festivals and large-scale public events. We take raw outdoor plots and transform them into fully managed, secure venue spaces. By delivering a cohesive blueprint of interconnected modular environments and operational layouts, we give your crowds a safe, immersive space to gather.',
      },
      {
        title: 'Event Architecture & Premium Pavilions',
        body: 'For high-profile corporate gatherings, luxury weddings, and experiential VIP activations, we step in as your premium design partner. Our Event Architecture services focus on intentional, site-specific space creation. Utilizing stunning clear-span structures, custom silhouettes, and engineered pavilions, we craft bespoke environments that complement your aesthetic, elevate your brand, and redefine outdoor luxury.',
      },
    ],
    offerings: [
      'Marquees & professional canopies',
      'Transport, structural anchoring & precision installation',
      'Post-event removal',
      'Turnkey festival and large-scale venue hosting',
      'Clear-span structures & engineered pavilions',
      'Site-specific event architecture',
    ],
    hero: 'images/services/bespoke-structural-venues-hero.webp',
    gallery: [
      'images/services/bespoke-structural-venues-1.webp',
      'images/services/bespoke-structural-venues-2.webp',
      'images/services/bespoke-structural-venues-3.webp',
      'images/services/bespoke-structural-venues-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/bespoke-structural-venues-premium-shelter-systems/',
    interest: 'Bespoke Structural Venues',
  },
  {
    slug: 'sporting-events',
    title: 'Sporting Events',
    lead: 'Complete event solutions from local tournaments to large competitions.',
    paragraphs: [
      'From local tournaments to large-scale sporting competitions, we provide complete event solutions that keep athletes, spectators, and organizers focused on the game. Our services include event setup, tents, seating, branding, sound systems, and crowd management support.',
      'No matter the size of your sporting event, we deliver reliable planning and professional execution that creates an exciting, organized, and enjoyable experience for everyone involved.',
    ],
    offerings: [
      'Event setup',
      'Tents & seating',
      'Branding',
      'Sound systems',
      'Crowd management support',
    ],
    hero: 'images/services/sporting-events-hero.webp',
    gallery: [
      'images/services/sporting-events-1.webp',
      'images/services/sporting-events-2.webp',
      'images/services/sporting-events-3.webp',
      'images/services/sporting-events-4.webp',
    ],
    source: 'https://supertrixevents.co.ke/services/sporting-events/',
    interest: 'Sporting Events',
  },
];

export const serviceBySlug = (slug?: string) => serviceDetails.find((item) => item.slug === slug);

export const serviceSlugForTitle = (title: string) =>
  serviceDetails.find(
    (item) => item.title === title || item.interest === title || item.title.startsWith(title),
  )?.slug ?? '';
