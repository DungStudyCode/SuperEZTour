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

export type AccommodationNearbyCategory =
  | 'airport'
  | 'beach'
  | 'landmark'
  | 'dining'
  | 'shopping'
  | 'golf'
  | 'transit'
  | 'other';

export type AccommodationTravelMode = 'drive' | 'walk';

export interface AccommodationCoordinates {
  lat: number;
  lng: number;
}

export interface AccommodationNearbyPlace {
  id: string;
  name: AccommodationLocalized;
  category: AccommodationNearbyCategory;
  distanceKm: number | null;
  travelMinutes: number | null;
  travelMode: AccommodationTravelMode | null;
  coordinates: AccommodationCoordinates | null;
}

export type AccommodationMediaRightsStatus = 'verified' | 'demo-licensed' | 'unverified';

export interface AccommodationCustomerProperty {
  type: string;
  starRating: string;
  address: AccommodationLocalized;
  district: AccommodationLocalized;
  coordinates?: AccommodationCoordinates | null;
  nearbyPlaces?: AccommodationNearbyPlace[];
  mediaRightsStatus?: AccommodationMediaRightsStatus;
  demoListing?: boolean;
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

export type AccommodationReferencePrice = {
  /** Major currency units. USD allows two decimal places, KRW and VND allow none. */
  amount: number;
  currency: 'KRW' | 'VND' | 'USD';
  unit: 'ROOM_PER_NIGHT' | 'UNIT_PER_NIGHT';
};

type AccommodationProtectedRoom = AccommodationCustomerRoom & {
  referencePrice: AccommodationReferencePrice | null;
};

export type AccommodationProtectedPreview = Omit<AccommodationCustomerDetail, 'accommodation'> &
  Omit<AccommodationCustomerBlock, 'property' | 'rooms'> & {
  accommodation: Omit<AccommodationCustomerBlock, 'rooms'> & { rooms: AccommodationProtectedRoom[] };
  rooms: AccommodationProtectedRoom[];
  /** Compatibility aliases for the original protected preview. Render new consumers from accommodation. */
  property: Omit<AccommodationCustomerProperty, 'address' | 'district'> & {
    address: string;
    district: string;
    latitude?: string;
    longitude?: string;
  };
  relatedProducts: [];
};

