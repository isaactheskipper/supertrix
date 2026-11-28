/**
 * Verified public information about Supertrix Events.
 * Source: https://supertrixevents.co.ke/ (home, services, projects, contact, news).
 * Nothing in this file is invented — no client counts, awards or statistics.
 */

export const business = {
  name: 'Supertrix Events',
  tagline: 'We create precious memories',
  location: 'Kericho, Kenya',
  address: 'Supertrix Events HQ and Offices, Kericho',
  email: 'info@supertrixevents.co.ke',
  phoneDisplay: '+254 711 357 025',
  phoneDial: '+254711357025',
  originalSite: 'https://supertrixevents.co.ke/',
} as const;

export const whatsapp = {
  url: `https://wa.me/254711357025`,
  display: 'Chat on WhatsApp',
} as const;

export const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/supertrixevent' },
  { label: 'Facebook', href: 'https://web.facebook.com/Eventsbysupertrix' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@eventsbysupertrix' },
] as const;

export type Service = {
  index: string;
  title: string;
  summary: string;
  image: string;
  category: string;
};

export const services: Service[] = [
  {
    index: '01',
    title: 'Weddings & Engagements',
    summary:
      'Elegant weddings and engagement ceremonies, bringing together stunning design and the people who matter most.',
    image: 'images/service-02.webp',
    category: 'Celebrations',
  },
  {
    index: '02',
    title: 'Event Planning',
    summary:
      'From concept to execution, every detail handled with care — photography, videography, coordination and on-the-day management.',
    image: 'images/service-01.webp',
    category: 'Planning',
  },
  {
    index: '03',
    title: 'Corporate Events',
    summary:
      'Conferences, exhibitions, trade shows, launches, seminars and award occasions, planned and executed with precision.',
    image: 'images/service-03.webp',
    category: 'Corporate',
  },
  {
    index: '04',
    title: 'State & County Functions',
    summary:
      'Professional planning and management for official events, where coordination and attention to detail are essential.',
    image: 'images/service-04.webp',
    category: 'Public',
  },
  {
    index: '05',
    title: 'Birthdays & Gender Reveals',
    summary:
      'Beautifully planned birthdays and gender reveal celebrations, from themed décor and entertainment to catering.',
    image: 'images/service-05.webp',
    category: 'Celebrations',
  },
  {
    index: '06',
    title: 'Graduation Ceremonies',
    summary:
      'Elegant ceremonies for schools, institutions, families and graduates, marking the start of new opportunities.',
    image: 'images/service-06.webp',
    category: 'Celebrations',
  },
  {
    index: '07',
    title: 'Funerals & Memorials',
    summary:
      'Compassionate, dependable support for families honouring a life, with respectful and thoughtful event services.',
    image: 'images/service-07.webp',
    category: 'Celebrations',
  },
  {
    index: '08',
    title: 'Bespoke Structural Venues',
    summary:
      'Premium shelter systems and bespoke structures — the foundation for an intimate gala or a large festival landscape.',
    image: 'images/service-08.webp',
    category: 'Production',
  },
  {
    index: '09',
    title: 'Sporting Events',
    summary:
      'Complete event solutions for local tournaments and larger competitions, keeping athletes, spectators and organisers focused on the game.',
    image: 'images/service-09.webp',
    category: 'Public',
  },
] as const;

export type Chapter = {
  number: string;
  verb: string;
  title: string;
  copy: string;
  image: string;
};

/** The company's own published five-step planning process. */
export const chapters: Chapter[] = [
  {
    number: '01',
    verb: 'Dream it',
    title: 'The beginning',
    copy: 'Share your vision and let us understand what makes your event special.',
    image: 'images/chapter-01.webp',
  },
  {
    number: '02',
    verb: 'Plan it',
    title: 'The blueprint',
    copy: 'Together, we develop the perfect plan, timeline and budget.',
    image: 'images/chapter-02.webp',
  },
  {
    number: '03',
    verb: 'Create it',
    title: 'The craft',
    copy: 'Our team brings every detail together with creativity and precision.',
    image: 'images/chapter-03.webp',
  },
  {
    number: '04',
    verb: 'Celebrate it',
    title: 'The day',
    copy: 'Relax and enjoy your event while we handle every aspect behind the scenes.',
    image: 'images/chapter-04.webp',
  },
  {
    number: '05',
    verb: 'Remember it',
    title: 'The afterglow',
    copy: 'Leave with unforgettable memories and an experience that exceeds expectations.',
    image: 'images/chapter-05.webp',
  },
] as const;

export type Project = {
  id: string;
  title: string;
  place: string;
  date: string;
  category: string;
  summary: string;
  image: string;
  source: string;
};

/** Featured projects as published on the official site. */
export const projects: Project[] = [
  {
    id: 'grace-and-zein',
    title: 'Grace & Zein',
    place: 'Kisii',
    date: '10 October 2026',
    category: 'Traditional wedding',
    summary:
      'A luxurious traditional wedding in Kisii — rich heritage, refined styling, and a palette of burgundy, beige and pistachio.',
    image: 'images/work-01.webp',
    source: 'https://supertrixevents.co.ke/projects/grace-zein-traditional-wedding/',
  },
  {
    id: 'musa-and-caren',
    title: 'Musa & Caren',
    place: 'Traditional wedding',
    date: '28 September 2026',
    category: 'Traditional wedding',
    summary:
      'A magnificent celebration where rich heritage met refined luxury, set in deep burgundy and timeless tones.',
    image: 'images/work-02.webp',
    source: 'https://supertrixevents.co.ke/projects/musa-carens-traditional-wedding/',
  },
  {
    id: 'godwin-and-mercy',
    title: 'Godwin & Mercy',
    place: 'Kitale',
    date: '9 September 2026',
    category: 'Koito / engagement',
    summary:
      'An engagement celebration in Kitale bringing together family, friends and loved ones for a day filled with joy.',
    image: 'images/work-03.webp',
    source: 'https://supertrixevents.co.ke/projects/godwin-and-mercy-koito/',
  },
  {
    id: 'hosea-and-chelimo',
    title: 'Hosea & Chelimo',
    place: 'Koito',
    date: '2026',
    category: 'Koito / engagement',
    summary:
      'A celebration where cherished culture and traditions met contemporary elegance.',
    image: 'images/work-04.webp',
    source: 'https://supertrixevents.co.ke/projects/hosea-and-chelimo-koito/',
  },
  {
    id: 'verah-and-nigel',
    title: 'Verah & Nigel',
    place: 'Traditional wedding',
    date: '2026',
    category: 'Traditional wedding',
    summary:
      'A beautiful expression of love, elegance and intentional celebration, surrounded by family and friends.',
    image: 'images/work-05.webp',
    source: 'https://supertrixevents.co.ke/projects/verah-nigels-traditional-wedding/',
  },
] as const;

export type GalleryImage = {
  src: string;
  alt: string;
  category: string;
};

export const gallery: GalleryImage[] = [
  { src: 'images/gallery-01.webp', alt: 'Grace and Zein celebration seating area', category: 'Weddings' },
  { src: 'images/gallery-02.webp', alt: 'Burgundy fabric entrance arch with florals', category: 'Weddings' },
  { src: 'images/gallery-03.webp', alt: 'Guests gathered beneath a draped marquee', category: 'Weddings' },
  { src: 'images/gallery-04.webp', alt: 'Corporate conference seating in a red hall', category: 'Corporate' },
  { src: 'images/gallery-05.webp', alt: 'Celebrants dancing at a traditional wedding', category: 'Weddings' },
  { src: 'images/gallery-06.webp', alt: 'Graduation ceremony venue with red seating', category: 'Celebrations' },
  { src: 'images/gallery-07.webp', alt: 'Couple standing together outdoors', category: 'Weddings' },
  { src: 'images/gallery-08.webp', alt: 'State function stage and screen', category: 'Public' },
  { src: 'images/gallery-09.webp', alt: 'Guests celebrating together at a reception', category: 'Weddings' },
  { src: 'images/gallery-10.webp', alt: 'Blue themed birthday celebration setup', category: 'Celebrations' },
  { src: 'images/gallery-11.webp', alt: 'Guests gathered at an outdoor celebration', category: 'Public' },
  { src: 'images/gallery-12.webp', alt: 'Couple in traditional attire at a wedding', category: 'Weddings' },
] as const;

export const journal = [
  {
    date: '19 October 2026',
    title: 'Building Partnerships. Creating Opportunities. Growing Together.',
    excerpt:
      'Johnmark Odhiambo, Director of Supertrix Events, at the Kericho Business Forum.',
    href: 'https://supertrixevents.co.ke/building-partnerships-creating-opportunities-growing-together/',
    image: 'images/journal-01.webp',
  },
  {
    date: '6 October 2026',
    title: 'A conversation with local business stakeholders',
    excerpt:
      'The Director was hosted by Hon. Vincent Oyugi Junior in collaboration with the Ugenya Fresh Socio-Economic Hub.',
    href: 'https://supertrixevents.co.ke/the-director-supertrix-events-was-hosted-by-hon-vincent-oyugi-junior/',
    image: 'images/journal-02.webp',
  },
  {
    date: '29 July 2026',
    title: 'Empowering Young Minds Through Career Mentorship',
    excerpt:
      'Founder and C.E.O Johnmark joined a panel of professionals representing insurance, automotive, healthcare and technology.',
    href: 'https://supertrixevents.co.ke/empowering-young-minds-through-career-mentorship/',
    image: 'images/journal-03.webp',
  },
] as const;

/** One verified client note, quoted from the official site. */
export const clientNote = {
  quote:
    'I have had a wonderful experience with Supertrix Events. Their Service delivery is unique, they provide a one stop shop solution for companies organizing events and celebrations.',
  author: 'Kenneth Odire',
  role: 'County General Manager, Lipton Tea & Infusions, Kenya',
} as const;

export const navLinks = [
  { label: 'Studio', to: '/studio' },
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
] as const;
