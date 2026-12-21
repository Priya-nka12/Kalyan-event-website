import { EventType } from '../utils/booking';

export type ServiceCategory = 'all' | 'weddings' | 'home' | 'birthdays' | 'lighting';

export interface EventService {
  id: string;
  title: string;
  categoryLabel: string;
  categories: Exclude<ServiceCategory, 'all'>[];
  eventType: EventType;
  image: string;
  imageAlt: string;
  shortDescription: string;
  highlights: string[];
  idealFor: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  categoryLabel: string;
  aspectClass: string;
}

export const STORE_INFO = {
  brandShort: 'Kalyan Event',
  name: 'KALYAN EVENT BUSINESS',
  addressLine1: 'Shop no. 2902, Gali No. 1, Pocket A',
  addressLine2: 'Sanjay Gandhi Memorial Nagar, Sector 48',
  addressLine3: 'Faridabad, Haryana 121001',
  fullAddress:
    'Shop no. 2902, Gali No. 1, Pocket A, Sanjay Gandhi Memorial Nagar, Sector 48, Faridabad, Haryana 121001',
  phoneDisplay: '078276 53836',
  phoneRaw: '07827653836',
  phoneHref: 'tel:+917827653836',
  whatsappHref: 'https://wa.me/917827653836',
  mapsHref: 'https://maps.app.goo.gl/y3L8FvqWozvzsCJBA',
};

export const STORE_PILLARS = [
  {
    index: '01',
    title: 'Weddings & Mandaps',
    description:
      'Complete blush canopy setups, floral mandaps, welcome consoles, and coordinated reception walkways.',
  },
  {
    index: '02',
    title: 'Home Facade Draping',
    description:
      'Vibrant fabric drapes, umbrella motifs, and entrance canopies designed for traditional family homes.',
  },
  {
    index: '03',
    title: 'Entry & Fairy Lighting',
    description:
      'Sparkling LED curtains, red carpet arrival tunnels, and warm ambient lighting for evening celebrations.',
  },
  {
    index: '04',
    title: 'Stress-Free Coordination',
    description:
      'On-time setup, clean finishing, and dedicated event management from decoration to guest arrival.',
  },
];

export const SERVICE_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'weddings', label: 'Weddings' },
  { id: 'home', label: 'Home Decor' },
  { id: 'birthdays', label: 'Birthdays' },
  { id: 'lighting', label: 'Lighting & Entry' },
];

export const EVENT_SERVICES: EventService[] = [
  {
    id: 'wedding-canopy-mandap',
    title: 'Blush Draped Canopy & Stage Setup',
    categoryLabel: 'Weddings & Receptions',
    categories: ['weddings', 'lighting'],
    eventType: 'Wedding & Reception',
    image: '/assets/kalyan/pink-canopy.jpg',
    imageAlt:
      'Wedding venue entrance decorated with blush pink ceiling drapes, warm fairy lights, floral arches, green grass carpet, and white arched welcome tables',
    shortDescription:
      'Full tent drapery, arched floral frames, green aisle carpeting, and coordinated welcome tables leading to your stage.',
    highlights: [
      'Ceiling fabric draping in custom wedding palettes',
      'Fresh & artificial floral archwork with chandeliers',
      'Stage backdrop, seating & entry table styling',
    ],
    idealFor: 'Weddings, Receptions & Engagements',
  },
  {
    id: 'floral-entry-tunnel',
    title: 'Floral & Fairy-Light Entry Tunnel',
    categoryLabel: 'Lighting & Entry',
    categories: ['weddings', 'lighting', 'birthdays'],
    eventType: 'Entry & Lighting Setup',
    image: '/assets/kalyan/floral-tunnel.jpg',
    imageAlt:
      'Walkway tunnel framed with pink and white roses overhead and cascading warm fairy light curtains along a tiled aisle',
    shortDescription:
      'A luminous corridor of hanging string lights and lush floral canopies crafted for grand couple and guest arrivals.',
    highlights: [
      'Dense vertical LED curtain lights across full tunnel length',
      'Rose & pastel floral arch borders at eye level',
      'Suitable for banquet lawns, farmhouses & open terraces',
    ],
    idealFor: 'Couple Entries, Sangeet & Anniversaries',
  },
  {
    id: 'red-carpet-led',
    title: 'Red Carpet Arrival & Celebration Lighting',
    categoryLabel: 'Birthdays & Galas',
    categories: ['birthdays', 'lighting', 'weddings'],
    eventType: 'Birthday Party',
    image: '/assets/kalyan/red-carpet-entry.jpg',
    imageAlt:
      'Vibrant red draped wedding and party entrance tunnel lined with red carpet, warm hanging string lights, and uplighting',
    shortDescription:
      'High-impact red carpet walkways, pillar uplighting, and ceiling light canopies for energetic night celebrations.',
    highlights: [
      'Bold red carpet aisle with framed entry pillars',
      'Warm hanging bulb & fairy-light ceiling strands',
      'Adaptable for birthdays, cocktail nights & family galas',
    ],
    idealFor: 'Birthday Parties, Receptions & Evening Functions',
  },
  {
    id: 'home-facade-draping',
    title: 'Home Facade & Haldi-Mehendi Draping',
    categoryLabel: 'Home Decor',
    categories: ['home', 'weddings'],
    eventType: 'Haldi / Mehendi & Home Decor',
    image: '/assets/kalyan/home-draping-tall.jpg',
    imageAlt:
      'Multi-storey residential home exterior decorated with vibrant purple and yellow wedding fabric drapes, decorative umbrellas, and orange entry canopy',
    shortDescription:
      'Festive multi-floor exterior fabric draping, decorative Rajasthani umbrellas, and shaded entrance canopies at home.',
    highlights: [
      'Full front-elevation draping tailored to your building height',
      'Gate styling, shade canopy & floor matting included',
      'Traditional haldi, mehendi & wedding color combinations',
    ],
    idealFor: 'Home Weddings, Haldi, Mehendi & Roka',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'g-canopy',
    src: '/assets/kalyan/pink-canopy.jpg',
    alt: 'Blush draped wedding canopy with fairy lights and floral stage backdrop',
    title: 'Blush Wedding Canopy & Stage',
    categoryLabel: 'Wedding Decor',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'g-tunnel',
    src: '/assets/kalyan/floral-tunnel.jpg',
    alt: 'Rose floral arch tunnel with cascading warm fairy lights',
    title: 'Floral Fairy-Light Tunnel',
    categoryLabel: 'Couple Entry',
    aspectClass: 'aspect-[5/4]',
  },
  {
    id: 'g-red-carpet',
    src: '/assets/kalyan/red-carpet-entry.jpg',
    alt: 'Red carpet LED arrival tunnel decorated for an evening event',
    title: 'Red Carpet LED Entrance',
    categoryLabel: 'Lighting Setup',
    aspectClass: 'aspect-square',
  },
  {
    id: 'g-home',
    src: '/assets/kalyan/home-draping-tall.jpg',
    alt: 'Traditional purple and yellow draped home exterior with orange canopy',
    title: 'Home Facade Wedding Draping',
    categoryLabel: 'Home Decor',
    aspectClass: 'aspect-[2/3]',
  },
];

export const REVIEW_SUMMARY = {
  rating: '4.8',
  outOf: '5',
  totalRatings: 5,
  label: 'Customer Reviews',
};

export interface BaselineReview {
  author: string;
  meta: string;
  relativeTime: string;
  rating: number;
  quote: string;
}

export const CUSTOMER_REVIEWS: BaselineReview[] = [
  {
    author: 'Kandari Pawan',
    meta: '2 reviews',
    relativeTime: 'a month ago',
    rating: 5,
    quote:
      'Excellent event planning service! The team was professional, creative, and well-organized. They managed every detail perfectly, from decoration to overall arrangements, making the event memorable and stress-free. Their service, coordination, and attention to detail were outstanding. Highly recommended for weddings, birthday parties, and other special occasions!',
  },
];
