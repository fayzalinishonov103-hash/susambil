import type { CityId } from '../../content/cities.ts';
import type { PhotoKey } from '../../content/photos.ts';
import type { Lang, L } from '../i18n.ts';
import type { Level, Stop } from '../plan.ts';

export type Kind = 'stay' | 'transport' | 'experience' | 'guide';
export const SUBS = {
  stay: ['hotel', 'hostel', 'guesthouse', 'family'],
  transport: ['train', 'flight', 'bus', 'taxi', 'transfer', 'rental'],
  experience: ['culture', 'eco', 'food', 'adventure', 'workshop'],
  guide: ['guide'],
} as const satisfies Record<Kind, readonly string[]>;
export type Sub = (typeof SUBS)[Kind][number];
/** What the price is for. */
export type Unit = 'night' | 'person' | 'day' | 'car';

export const AMENITIES = {
  stay: ['wifi', 'breakfast', 'ac', 'parking', 'kitchen', 'laundry', 'family', 'pickup'],
  transport: ['wifi', 'ac', 'family', 'pickup'],
  experience: ['meal', 'ticket', 'pickup', 'family'],
  guide: ['ticket', 'pickup', 'family'],
} as const satisfies Record<Kind, readonly string[]>;
export type Amenity = (typeof AMENITIES)[Kind][number];
/** Free cancellation until 1, 5 or 14 days before. */
export const CANCEL = ['d1', 'd5', 'd14'] as const;
export type Cancel = (typeof CANCEL)[number];

export interface Listing {
  id: string;
  kind: Kind;
  sub: Sub;
  city: CityId;
  to: CityId | null;
  name: L;
  about: L;
  /** Dollars. null means the price is only given on request. */
  price: number | null;
  unit: Unit;
  hours: number | null;
  languages: string[];
  amenities: Amenity[];
  cancel: Cancel | null;
  /** Days the partner cannot take guests, as 2027-04-01. */
  closed: string[];
  rating: number | null;
  reviews: number;
  /** A picture from the site's own set, shown until the partner adds real ones. */
  photo: PhotoKey | null;
  /** Addresses of the partner's own photographs, cover first. */
  photos: string[];
  featured: boolean;
  status: 'pending' | 'published' | 'hidden';
  /** Sample data. The site marks it everywhere it is shown. */
  demo: boolean;
  partner_id: string | null;
}

export type Role = 'traveller' | 'partner' | 'admin';
export interface User { id: string; email: string; full_name: string; phone: string; role: Role }

export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'completed';
export interface Booking {
  id: string;
  code: string;
  user_id: string | null;
  listing_id: string;
  partner_id: string | null;
  title: L;
  kind: Kind;
  start_date: string | null;
  qty: number;
  people: number;
  estimate: number | null;
  final_price: number | null;
  commission_rate: number;
  status: BookingStatus;
  contact_name: string;
  phone: string;
  note: string;
  /** The language the guest used, so the reply can be written in it. */
  lang: Lang;
  created_at: string;
}
export interface BookingItem { listing_id: string; qty: number; people: number; start_date: string | null }
export interface Contact { contact_name: string; phone: string; note: string; lang: Lang }
/** What a guest without an account may see of a request. */
export type OpenBooking = Omit<Booking, 'user_id' | 'partner_id' | 'commission_rate' | 'contact_name' | 'phone' | 'note' | 'lang'>;

export interface Itinerary { id: string; title: string; stops: Stop[]; people: number; level: Level; guide: boolean; created_at: string }
export interface Partner { id: string; company: string; kind: Kind; phone: string; about: string; status: 'pending' | 'approved' | 'rejected'; created_at: string }
export interface Review { id: string; listing_id: string; author: string; rating: number; text: string; created_at: string }
export interface Message { id: string; name: string; contact: string; topic: string; text: string; done: boolean; created_at: string }
export interface Settings { commission: Record<Kind, number>; package_discount: number; contact: { phone: string; telegram: string; address: string; hours: string } }
export const DEFAULT_SETTINGS: Settings = { commission: { stay: 10, transport: 5, experience: 15, guide: 15 }, package_discount: 10, contact: { phone: '', telegram: '', address: '', hours: '' } };

export type ListingInput = Pick<Listing, 'kind' | 'sub' | 'city' | 'to' | 'name' | 'about' | 'price' | 'unit' | 'hours' | 'languages' | 'photos' | 'amenities' | 'cancel'> & { id?: string };
export type ItineraryInput = Omit<Itinerary, 'id' | 'created_at'>;
export const MAX_PHOTOS = 6;
export type Scope = 'mine' | 'partner' | 'all';

/** Errors the interface can explain. Anything else is shown as a general failure. */
export type ErrorCode = 'login' | 'taken' | 'weak' | 'confirm' | 'auth' | 'forbidden' | 'closed' | 'failed';
export class AppError extends Error { constructor(public code: ErrorCode, detail = '') { super(detail || code); } }

/** Everything the site needs from a backend. Supabase in production, the browser's own storage in demo mode. */
export interface Api {
  readonly demo: boolean;
  currentUser(): Promise<User | null>;
  signIn(login: string, password: string): Promise<User>;
  signUp(input: { email: string; password: string; full_name: string; phone: string; lang: Lang }): Promise<User>;
  signOut(): Promise<void>;
  /** Emails a link that opens the page for choosing a new password. */
  resetPassword(email: string): Promise<void>;
  setPassword(password: string): Promise<User>;
  updateProfile(input: Pick<User, 'full_name' | 'phone'>): Promise<User>;

  listings(scope: Scope): Promise<Listing[]>;
  saveListing(input: ListingInput): Promise<void>;
  /** Keeps a prepared JPEG and returns its address for `photos`. */
  uploadPhoto(image: Blob): Promise<string>;
  moderateListing(id: string, change: Partial<Pick<Listing, 'status' | 'featured'>>): Promise<void>;

  setClosed(id: string, days: string[]): Promise<void>;

  /** Needs no account. Returns the request number. */
  requestBookings(items: BookingItem[], contact: Contact): Promise<string>;
  requestStatus(code: string, phone: string): Promise<OpenBooking[]>;
  cancelRequest(code: string, phone: string, id: string): Promise<void>;
  bookings(scope: Scope): Promise<Booking[]>;
  setBooking(id: string, status: BookingStatus, final_price?: number | null): Promise<void>;

  favorites(): Promise<string[]>;
  setFavorite(id: string, on: boolean): Promise<void>;
  itineraries(): Promise<Itinerary[]>;
  saveItinerary(input: ItineraryInput): Promise<void>;
  deleteItinerary(id: string): Promise<void>;

  reviews(listing_id: string): Promise<Review[]>;
  addReview(booking_id: string, rating: number, text: string): Promise<void>;

  myPartner(): Promise<Partner | null>;
  applyPartner(input: Pick<Partner, 'company' | 'kind' | 'phone' | 'about'>): Promise<void>;
  partners(): Promise<Partner[]>;
  setPartner(id: string, status: Partner['status']): Promise<void>;

  users(): Promise<User[]>;
  sendMessage(input: Pick<Message, 'name' | 'contact' | 'topic' | 'text'>): Promise<void>;
  messages(): Promise<Message[]>;
  setMessage(id: string, done: boolean): Promise<void>;
  settings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;
  /** Alerts for the administrator. `code` is what Telegram answered to the latest one: 200 means delivered. */
  telegram(): Promise<{ on: boolean; code: number | null }>;
  saveTelegram(token: string, chat: string): Promise<void>;
}
