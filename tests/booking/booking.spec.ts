import { test as base, expect } from '@playwright/test';
import {
  BookingParameter,
  deleteBooking,
  getAuthToken,
  getBookingById,
  getBookingList,
  patchBooking,
  postAuth,
  postCreateBooking,
  putBooking,
  toBookingBody,
} from '../../api/requests/booking.requests';
import { buildBooking } from '../../api/data/booking.data';
import { bookingSchema, createdBookingSchema, validateSchema } from '../../api/schemas/booking.schema';
import { BASE_URL, MOCK_DATA } from '../../api/constants';

// Fixture: setiap test mendapat token sendiri (login otomatis), sehingga aman dijalankan paralel.
const test = base.extend<{ token: string }>({
  token: async ({ request }, use) => {
    const token = await getAuthToken(request);
    expect(token).toEqual(expect.any(String));
    await use(token as string);
  },
});

test.use({ baseURL: BASE_URL.BOOKER });

test.describe('Restful-Booker: Authentication', () => {
  test('login dengan kredensial benar mengembalikan token', async ({ request }) => {
    const res = await postAuth(request);
    expect(res.status()).toBe(200);
    expect((await res.json()).token).toEqual(expect.any(String));
  });

  test('login dengan password salah tidak mengembalikan token', async ({ request }) => {
    const res = await postAuth(request, { username: MOCK_DATA.USERNAME, password: 'salah' });
    // API ini membalas 200 dengan pesan, bukan 401. Yang dicek: tidak ada token.
    const body = await res.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });
});

test.describe('Restful-Booker: Booking lifecycle', () => {
  let id: number;
  let data: BookingParameter = buildBooking();

  // Setup: buat data sendiri sebelum tiap test, supaya test tidak saling bergantung.
  test.beforeEach(async ({ request }) => {
    data = buildBooking();
    const res = await postCreateBooking(request, data);
    expect(res.status()).toBe(200);
    id = (await res.json()).bookingid;
  });

  // Teardown: bersihkan data setelah test selesai.
  test.afterEach(async ({ request, token }) => {
    await deleteBooking(request, { booking_id: id, token });
  });

  test('create: response sesuai schema dan data yang dikirim', async ({ request, token }) => {
    const res = await postCreateBooking(request, data);
    const body = await res.json();
    expect(validateSchema(createdBookingSchema, body)).toEqual([]);
    expect(body.booking).toMatchObject(toBookingBody(data));
    await deleteBooking(request, { booking_id: body.bookingid, token }); // bersihkan data tambahan
  });

  test('get: data yang dibuat bisa dibaca kembali', async ({ request }) => {
    const res = await getBookingById(request, { booking_id: id });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(validateSchema(bookingSchema, body)).toEqual([]);
    expect(body).toMatchObject(toBookingBody(data));
  });

  test('get: response time di bawah batas', async ({ request }) => {
    const start = Date.now();
    await getBookingById(request, { booking_id: id });
    expect(Date.now() - start).toBeLessThan(MOCK_DATA.RESPONSE_TIME_LIMIT_MS);
  });

  test('filter: pencarian berdasarkan lastname menemukan booking kita', async ({ request }) => {
    const res = await getBookingList(request, { lastname: data.lastname });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(id);
  });

  test('update (PUT): seluruh data berubah', async ({ request, token }) => {
    const updated = buildBooking({ firstname: 'Updated', totalprice: 999 });
    const res = await putBooking(request, { ...updated, booking_id: id, token });
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ firstname: 'Updated', totalprice: 999 });
  });

  test('patch: hanya field yang dikirim yang berubah', async ({ request, token }) => {
    const res = await patchBooking(request, { booking_id: id, token, firstname: 'Patched' });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.firstname).toBe('Patched');
    expect(body.lastname).toBe(data.lastname); // field lain tidak berubah
  });

  test('delete: data hilang setelah dihapus', async ({ request, token }) => {
    const del = await deleteBooking(request, { booking_id: id, token });
    expect(del.status()).toBe(201); // API ini memakai 201 untuk delete
    expect((await getBookingById(request, { booking_id: id })).status()).toBe(404);
  });
});

test.describe('Restful-Booker: Negative & keamanan', () => {
  test('delete tanpa token ditolak (403)', async ({ request, token }) => {
    const created = await (await postCreateBooking(request, buildBooking())).json();
    const res = await deleteBooking(request, { booking_id: created.bookingid }); // tanpa token
    expect(res.status()).toBe(403);
    await deleteBooking(request, { booking_id: created.bookingid, token }); // bersihkan
  });

  test('update tanpa token ditolak (403)', async ({ request, token }) => {
    const created = await (await postCreateBooking(request, buildBooking())).json();
    const res = await putBooking(request, { ...buildBooking(), booking_id: created.bookingid }); // tanpa token
    expect(res.status()).toBe(403);
    await deleteBooking(request, { booking_id: created.bookingid, token });
  });

  test('get id yang tidak ada mengembalikan 404', async ({ request }) => {
    expect((await getBookingById(request, { booking_id: 999999999 })).status()).toBe(404);
  });
});

// Data-driven: satu test dijalankan untuk banyak data.
const harga = [0, 1, 100, 99999];
for (const totalprice of harga) {
  test(`data-driven: booking dengan totalprice ${totalprice} berhasil dibuat`, async ({ request, token }) => {
    const res = await postCreateBooking(request, buildBooking({ totalprice }));
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.booking.totalprice).toBe(totalprice);
    await deleteBooking(request, { booking_id: body.bookingid, token });
  });
}
