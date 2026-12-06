import type { AccommodationCustomerDetail, AccommodationCustomerRoom } from './customer.js';

const pair = (vi: string, ko: string) => ({ vi, ko });
const empty = pair('', '');

function room(id: string, unitType: AccommodationCustomerRoom['unitType'], vi: string, ko: string): AccommodationCustomerRoom {
  return {
    id, unitType, category: unitType === 'hotel-room' ? 'standard' : unitType === 'residence' ? 'custom' : unitType,
    name: pair(vi, ko), description: empty, view: empty, highlights: { vi: [], ko: [] },
    area: { min: 40, max: null },
    capacity: { standardAdults: 2, maxAdults: 2, maxChildren: 0, maxGuests: 2, childAgeFrom: null, childAgeTo: null },
    beds: [{ type: 'king', quantity: 1 }], bedrooms: [], amenities: [],
    featured: false, coverUrl: '', media: [], policy: empty, extraBedPolicy: empty, extraBedPolicySource: null,
  };
}

const residence = room('00000000-0000-4000-8000-000000000013', 'residence', 'Căn hộ hai phòng ngủ', '침실 두 개 레지던스');
residence.area = { min: 65, max: 80 };
residence.bedrooms = [
  {
    id: '00000000-0000-4000-8000-000000000021', name: pair('Phòng ngủ chính', '주 침실'),
    configurations: [
      { id: '00000000-0000-4000-8000-000000000031', beds: [{ type: 'king', quantity: 1 }] },
      { id: '00000000-0000-4000-8000-000000000032', beds: [{ type: 'twin', quantity: 2 }] },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000022', name: pair('Phòng ngủ thứ hai', '두 번째 침실'),
    configurations: [{ id: '00000000-0000-4000-8000-000000000033', beds: [{ type: 'twin', quantity: 2 }] }],
  },
];
residence.beds = [{ type: 'king', quantity: 1 }, { type: 'twin', quantity: 2 }];
residence.capacity = { standardAdults: 4, maxAdults: 4, maxChildren: 1, maxGuests: 5, childAgeFrom: 0, childAgeTo: 11 };

export const hiddenRoomId = '00000000-0000-4000-8000-000000000099';

export const accommodationCustomerFixture = {
  id: '00000000-0000-4000-8000-000000000001', slug: 'fixture-accommodation',
  categoryId: 'accommodation', revision: 1, destinationIds: ['da-nang'],
  name: pair('Cơ sở lưu trú kiểm thử', '테스트 숙소'), summary: empty, overview: empty,
  cover: { url: null, alt: empty }, media: [], content: [],
  accommodation: {
    property: {
      type: 'resort', starRating: '5', address: pair('Địa chỉ kiểm thử', ''),
      district: pair('Đà Nẵng', '다낭'), checkInTime: '15:00', checkOutTime: '11:00',
      childPolicy: empty, extraBedPolicy: empty, cancellationNote: empty,
    },
    amenities: [{
      id: 'custom-test-wifi', category: 'general', condition: 'free', featured: false,
      name: pair('Wi-Fi', '와이파이'), note: empty,
    }],
    rooms: [
      room('00000000-0000-4000-8000-000000000011', 'hotel-room', 'Phòng tiêu chuẩn', '스탠더드 객실'),
      room('00000000-0000-4000-8000-000000000012', 'suite', 'Suite', '스위트'),
      residence,
      room('00000000-0000-4000-8000-000000000014', 'villa', 'Biệt thự', '빌라'),
    ],
    ratePlans: [],
    pricing: { status: 'QUOTE_REQUIRED' },
  },
} satisfies AccommodationCustomerDetail;

export const missingAccommodationDataFixture: AccommodationCustomerDetail = {
  ...accommodationCustomerFixture, cover: { url: null, alt: empty },
  accommodation: {
    ...accommodationCustomerFixture.accommodation,
    property: {
      type: '', starRating: '', address: empty, district: empty,
      checkInTime: '', checkOutTime: '', childPolicy: empty, extraBedPolicy: empty, cancellationNote: empty,
    },
    rooms: [], amenities: [],
  },
};

