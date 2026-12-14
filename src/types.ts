export type PoleId =
  | 'cotonou'
  | 'ouidah'
  | 'portonovo'
  | 'abomey'
  | 'parakou'
  | 'natitingou';

export type EventCategory =
  | 'Festival'
  | 'Concert & Groove'
  | 'Marché & Artisanat'
  | 'Exposition'
  | 'Patrimoine & Visite'
  | 'Théâtre & Contes'
  | 'Atelier';

export type BoosterId =
  | 'decouverte'
  | 'essentiel'
  | 'dynamique'
  | 'impact'
  | 'grand-public'
  | 'flagship';

export type PaymentMethod = 'MTN Mobile Money' | 'MOOV Money' | 'CELTIIS Cash';

export type PosterVariant =
  | 'groove'
  | 'market'
  | 'vodun'
  | 'royal'
  | 'expo'
  | 'theatre'
  | 'tata';

export interface CulturalPole {
  id: PoleId;
  name: string;
  region: string;
  monumentName: string;
  shortDesc: string;
  imageUrl: string;
  coordinates: { lat: number; lng: number };
  mapPosition: { x: number; y: number }; // percentage inside Benin map SVG
  featuredCities: string[];
}

export interface BoosterPlan {
  id: BoosterId;
  name: string;
  price: number; // FCFA
  estimatedViews: number;
  viewsLabel: string;
  badgeLabel?: string;
  tagline: string;
  highlights: string[];
  placement: string;
  rankScore: number;
}

export interface EventScheduleItem {
  time: string;
  title: string;
  detail: string;
}

export interface NearbyPlace {
  type: 'Dormir' | 'Manger';
  name: string;
  distance: string;
  priceHint: string;
}

export interface EventReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface CulturalEvent {
  id: string;
  title: string;
  subtitle: string;
  poleId: PoleId;
  category: EventCategory;
  dateIso: string; // YYYY-MM-DD
  dateDisplay: string;
  timeDisplay: string;
  isWeekend: boolean;
  isToday?: boolean;
  venue: string;
  address: string;
  coordinates: { lat: number; lng: number };
  isFree: boolean;
  price?: number; // FCFA
  priceLabel: string;
  boosterId: BoosterId;
  imageUrl?: string;
  posterVariant?: PosterVariant;
  posterEyebrow?: string;
  posterAccent?: string;
  summary: string;
  audience: string;
  duration: string;
  organizer: string;
  contact: string;
  schedule: EventScheduleItem[];
  practicalInfo: string[];
  nearbyPlaces: NearbyPlace[];
  reviews: EventReview[];
  spotsRemaining: number;
  isFeatured?: boolean;
  isPromoterSubmitted?: boolean;
}

export interface BookingRecord {
  id: string;
  reference: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  poleName: string;
  type: 'paid' | 'free';
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  fullName: string;
  contact: string;
  createdAt: string;
}

export interface PromoterProfile {
  lastName: string;
  firstName: string;
  organization: string;
  contact: string;
  primaryPoleId: PoleId;
  createdAt: string;
}

export interface HeroScene {
  id: string;
  title: string;
  shortLabel: string;
  caption: string;
  poleId: PoleId;
  linkedEventId: string;
  imageUrl: string;
  videoUrl?: string;
  motionClass: 'pan-right' | 'pan-left' | 'zoom-in' | 'drift-up';
}

export interface UserAccount {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  role: 'member';
  createdAt: string;
}

export type AppView = 'home' | 'tickets' | 'promoter' | 'favorites' | 'profile' | 'ktribu';
