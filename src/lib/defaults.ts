import type { GymSettings, MembershipPlan, TrainerRecord } from './types';
import { GYM_IMAGES } from './utils';

export const DEFAULT_GYM_SETTINGS: GymSettings = {
  gymName: 'Ironhouse',
  tagline: 'Strength, conditioning, and recovery engineered for measurable progress.',
  email: 'concierge@ironhouseclub.com',
  phone: '+91 98201 44019',
  address: '14 Indiranagar 100 Feet Road, Level 2',
  city: 'Bengaluru, 560038',
  openingHours: 'Mon–Sat 05:30–22:30 · Sun 07:00–19:00',
  currency: 'INR',
  taxRate: 18,
  reminderDaysBefore: 2,
  emailProvider: 'not_configured',
};

export const STARTER_PLANS: Omit<MembershipPlan, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Monthly Access',
    targetAudience: 'For flexible training schedules',
    durationDays: 30,
    durationLabel: '1 Month',
    price: 4500,
    description: 'Full access to the strength floor, conditioning deck, and locker suite on a rolling 30-day cycle.',
    benefits: [
      'Unlimited strength & conditioning floor access',
      'Initial movement & posture screen',
      'Locker suite & rainfall showers',
      'Digital membership card & attendance log',
    ],
    featured: false,
    status: 'active',
  },
  {
    name: 'Quarterly Performance',
    targetAudience: 'For committed 90-day training blocks',
    durationDays: 90,
    durationLabel: '3 Months',
    price: 12000,
    description: 'Structured quarterly membership pairing floor access with coach check-ins and recovery lounge privileges.',
    benefits: [
      'Everything in Monthly Access',
      '2 private coaching check-ins per quarter',
      'Cold plunge & cedar sauna recovery access',
      'Body composition review every 6 weeks',
      '1 guest pass per month',
    ],
    featured: true,
    status: 'active',
  },
  {
    name: 'Half-Yearly Commit',
    targetAudience: 'For sustained strength progression',
    durationDays: 180,
    durationLabel: '6 Months',
    price: 21500,
    description: 'Six months of uninterrupted programming, priority coaching slots, and full recovery sanctuary access.',
    benefits: [
      'Everything in Quarterly Performance',
      'Custom 6-month periodized program',
      'Unlimited contrast therapy suite access',
      'Priority booking for small-group sessions',
      '2 guest passes per month',
    ],
    featured: false,
    status: 'active',
  },
  {
    name: 'Annual Black Card',
    targetAudience: 'For year-round athletic living',
    durationDays: 365,
    durationLabel: '12 Months',
    price: 38000,
    description: 'Our most complete tier offering dedicated coaching reviews, personal locker reservation, and full club privileges.',
    benefits: [
      'Everything in Half-Yearly Commit',
      'Dedicated private locker reservation',
      'Monthly 1-on-1 strength coaching session',
      'Complimentary laundry & apparel drop',
      'Membership freeze up to 30 days/year',
      '4 guest passes per month',
    ],
    featured: false,
    status: 'active',
  },
];

export const STARTER_TRAINERS: Omit<TrainerRecord, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Marcus Vance',
    role: 'Head of Strength',
    specialty: 'Barbell Strength & Hypertrophy',
    experience: '11 years',
    credentials: 'CSCS · USAW-L2',
    bio: 'Former national-level powerlifting coach focused on joint-friendly mechanics, progressive overload, and measurable barbell totals for everyday athletes.',
    photoUrl: GYM_IMAGES.trainerStrength,
    status: 'active',
  },
  {
    name: 'Elena Rostova',
    role: 'Director of Conditioning',
    specialty: 'Metabolic Conditioning & Mobility',
    experience: '9 years',
    credentials: 'EXOS-XPS · FRCms',
    bio: 'Specializes in aerobic engine development, rotational power, and end-range joint control built to sustain high output without burnout.',
    photoUrl: GYM_IMAGES.trainerConditioning,
    status: 'active',
  },
  {
    name: 'Devon Brooks',
    role: 'Performance Coach',
    specialty: 'Olympic Lifting & Athletic Speed',
    experience: '8 years',
    credentials: 'USAW-L1 · CF-L2',
    bio: 'Guides members through technical snatch, clean and jerk progressions, plyometric speed work, and competition preparation blocks.',
    photoUrl: GYM_IMAGES.galleryAthlete,
    status: 'active',
  },
  {
    name: 'Arjun Nair',
    role: 'Recovery & Rehab Lead',
    specialty: 'Contrast Therapy & Return-to-Load',
    experience: '10 years',
    credentials: 'MPT · CSCS',
    bio: 'Blends orthopedic physiotherapy with active strength restoration so members bounce back stronger from high-volume blocks and nagging injuries.',
    photoUrl: '',
    status: 'active',
  },
];

export const FACILITIES_SHOWCASE = [
  {
    number: '01',
    title: 'Olympic Strength Floor',
    specs: '8 oak lifting platforms · Calibrated kg plates · Competition racks',
    description:
      'Engineered around custom matte-black half racks, calibrated steel plates, and shock-absorbing oak platforms laid out with generous spacing for focused lifting.',
    image: GYM_IMAGES.strengthFloor,
    highlights: [
      'Knurled steel dumbbells from 2.5 kg to 60 kg',
      'Eleiko-spec barbells and specialty safety squat bars',
      'Belt squat, pendulum squat, and calibrated plate-loaded machines',
    ],
  },
  {
    number: '02',
    title: 'Main Performance Arena',
    specs: '6,400 sq ft floorplate · Acoustic raw concrete · Daylight bays',
    description:
      'An expansive training volume combining natural architectural sightlines, competition rigs, sled lanes, and focused lighting designed to eliminate distractions.',
    image: GYM_IMAGES.hero,
    highlights: [
      '25-meter turf track with weighted prowler sleds',
      'Rowers, SkiErgs, and assault air bikes in pacing bays',
      'Climate-controlled HEPA filtration throughout the club',
    ],
  },
  {
    number: '03',
    title: 'Recovery Sanctuary',
    specs: '8°C basalt cold plunge · 90°C cedar sauna · Normatec bays',
    description:
      'Purpose-built contrast therapy rooms lined in charred cedar timber and matte basalt stone to accelerate parasympathetic recovery between training sessions.',
    image: GYM_IMAGES.recoveryLounge,
    highlights: [
      'Dual temperature-regulated cold plunge pools',
      'Full-spectrum dry sauna crafted from kiln-dried cedar',
      'Dedicated breathwork deck and hydration bar',
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: 'Rohan Mehta',
    role: 'Architect · Member since 2024',
    quote:
      'Within 14 weeks my deadlift went from 120 kg to 175 kg with zero lower-back flare-ups. The floor stays calm even at 7 AM, and the coaching notes are concrete.',
    result: '+55 kg Deadlift in 14 Weeks',
  },
  {
    name: 'Priya Kulkarni',
    role: 'Product Director · Member since 2025',
    quote:
      'Having my membership card, fee receipts, attendance streak, and coach checkpoints in one portal finally made consistency effortless while traveling.',
    result: '112 Sessions Logged This Year',
  },
  {
    name: 'Siddharth Rao',
    role: 'Founder · Member since 2023',
    quote:
      'The sauna and cold plunge right off the lifting floor changed how I recover after heavy blocks. I train four days a week and sleep noticeably better.',
    result: '-9.4% Body Fat in 6 Months',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Main Arena — Dusk Lighting',
    category: 'Architecture',
    caption: 'Oak lifting platforms beneath linear architectural light beams.',
    image: GYM_IMAGES.hero,
  },
  {
    id: 'gal-2',
    title: 'Free Weight Vault',
    category: 'Strength',
    caption: 'Precision matte steel dumbbells paired with brushed slate walls.',
    image: GYM_IMAGES.strengthFloor,
  },
  {
    id: 'gal-3',
    title: 'Contrast Recovery Pool',
    category: 'Recovery',
    caption: 'Basalt cold plunge anchored inside charred cedar timber.',
    image: GYM_IMAGES.recoveryLounge,
  },
  {
    id: 'gal-4',
    title: 'Heavy Pull Prep',
    category: 'Training',
    caption: 'Chalk, steel, and uninterrupted focus before an evening top set.',
    image: GYM_IMAGES.galleryAthlete,
  },
  {
    id: 'gal-5',
    title: 'Coaching Standards',
    category: 'Team',
    caption: 'Head of Strength Marcus Vance during technique review.',
    image: GYM_IMAGES.trainerStrength,
  },
  {
    id: 'gal-6',
    title: 'Engine & Mobility',
    category: 'Team',
    caption: 'Director of Conditioning Elena Rostova between athletic blocks.',
    image: GYM_IMAGES.trainerConditioning,
  },
];
