import { BookingParameter } from '../requests/booking.requests';

/** Membuat data booking unik tiap dipanggil. `overrides` untuk mengubah sebagian field. */
export function buildBooking(overrides: BookingParameter = {}): BookingParameter {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    firstname: 'QA',
    lastname: `Tester${unique}`,
    totalprice: 500,
    depositpaid: true,
    checkin: '2026-01-10',
    checkout: '2026-01-15',
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
