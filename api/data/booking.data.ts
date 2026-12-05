export interface BookingData {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

/** Membuat data booking unik tiap dipanggil. `overrides` untuk mengubah sebagian field. */
export function buildBooking(overrides: Partial<BookingData> = {}): BookingData {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    firstname: 'QA',
    lastname: `Tester${unique}`,
    totalprice: 500,
    depositpaid: true,
    bookingdates: { checkin: '2026-01-10', checkout: '2026-01-15' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
