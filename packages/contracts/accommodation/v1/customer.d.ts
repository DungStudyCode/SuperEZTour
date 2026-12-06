export type AccommodationLocalized<T = string> = { ko: T; vi: T };
export type AccommodationUnitType = 'hotel-room' | 'suite' | 'residence' | 'villa';
export type AccommodationAmenityCategory = 'leisure' | 'dining' | 'family' | 'transport' | 'general' | 'accessibility';
export type AccommodationAmenityCondition = 'free' | 'paid' | 'by-plan' | 'on-request';
export type AccommodationBedType = 'king' | 'queen' | 'twin' | 'double' | 'sofa-bed' | 'bunk' | 'extra-bed';
export type AccommodationBed = { type: AccommodationBedType; quantity: number };
export type AccommodationCapacity = {
  standardAdults: number;
  maxAdults: number;
  maxChildren: number;
  maxGuests: number;
  childAgeFrom: number | null;
  childAgeTo: number | null;
};

export interface AccommodationCustomerMedia {
  id: string;
  kind: 'image' | 'video';
  url: string;
  alt: AccommodationLocalized;
}

export interface AccommodationCustomerRoom {
  id: string;
  category: 'standard' | 'superior' | 'deluxe' | 'suite' | 'family' | 'villa' | 'custom';
  unitType: AccommodationUnitType;
  name: AccommodationLocalized;
  description: AccommodationLocalized;
  view: AccommodationLocalized;
  highlights: AccommodationLocalized<string[]>;
  area: { min: number; max: number | null };
  capacity: AccommodationCapacity;
  beds: AccommodationBed[];
  bedrooms: {
    id: string;
    name: AccommodationLocalized;
    configurations: { id: string; beds: AccommodationBed[] }[];
  }[];
  amenities: string[];
  featured: boolean;
  coverUrl: string;
  media: AccommodationCustomerMedia[];
  policy: AccommodationLocalized;
  extraBedPolicy: AccommodationLocalized;
  extraBedPolicySource: 'room' | 'property' | null;
}

export interface AccommodationCustomerProperty {
  type: string;
  starRating: string;
  address: AccommodationLocalized;
  district: AccommodationLocalized;
  checkInTime: string;
  checkOutTime: string;
  childPolicy: AccommodationLocalized;
  extraBedPolicy: AccommodationLocalized;
  cancellationNote: AccommodationLocalized;
}

export interface AccommodationCustomerBlock {
  property: AccommodationCustomerProperty;
  amenities: {
    id: string;
    category: AccommodationAmenityCategory;
    condition: AccommodationAmenityCondition;
    featured: boolean;
    name: AccommodationLocalized;
    note: AccommodationLocalized;
  }[];
  rooms: AccommodationCustomerRoom[];
  ratePlans: [];
  pricing: { status: 'QUOTE_REQUIRED' };
}

export interface AccommodationCustomerDetail {
  id: string;
  slug: string;
  categoryId: 'accommodation';
  revision: number;
  destinationIds: string[];
  name: AccommodationLocalized;
  summary: AccommodationLocalized;
  overview: AccommodationLocalized;
  cover: { url: string | null; alt: AccommodationLocalized };
  media: AccommodationCustomerMedia[];
  content: { id: string; kind: 'highlight' | 'policy' | 'faq'; heading: AccommodationLocalized; body: AccommodationLocalized }[];
  accommodation: AccommodationCustomerBlock;
}

export type AccommodationProtectedPreview = AccommodationCustomerDetail & Omit<AccommodationCustomerBlock, 'property'> & {
  /** Compatibility aliases for the original protected preview. Render new consumers from accommodation. */
  property: Omit<AccommodationCustomerProperty, 'address' | 'district'> & { address: string; district: string };
  relatedProducts: [];
};

