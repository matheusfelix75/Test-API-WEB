import { test as base, expect } from '@playwright/test';
import { BookingClient } from '../../api/clients/booking.client';
import { buildBooking } from '../../api/data/booking.data';
import { bookingSchema, createdBookingSchema, validateSchema } from '../../api/schemas/booking.schema';

// Fixture: setiap test mendapat client yang sudah login.
const test = base.extend<{ booking: BookingClient }>({
  booking: async ({ request }, use) => {
    const client = new BookingClient(request);
    await client.login();
    await use(client);
  },
});

test.use({ baseURL: process.env.BOOKER_URL ?? 'https://restful-booker.herokuapp.com' });

test.describe('Restful-Booker: Authentication', () => {
  test('login dengan kredensial benar mengembalikan token', async ({ request }) => {
    const res = await new BookingClient(request).login();
    expect(res.status()).toBe(200);
    expect((await res.json()).token).toEqual(expect.any(String));
  });

  test('login dengan password salah tidak mengembalikan token', async ({ request }) => {
    const res = await new BookingClient(request).login('admin', 'salah');
    // API ini membalas 200 dengan pesan, bukan 401. Yang dicek: tidak ada token.
    const body = await res.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });
});

test.describe('Restful-Booker: Booking lifecycle', () => {
  let id: number;
  let data = buildBooking();

  // Setup: buat data sendiri sebelum tiap test, supaya test tidak saling bergantung.
  test.beforeEach(async ({ booking }) => {
    data = buildBooking();
    const res = await booking.create(data);
    expect(res.status()).toBe(200);
    id = (await res.json()).bookingid;
  });

  // Teardown: bersihkan data setelah test selesai.
  test.afterEach(async ({ booking }) => {
    await booking.remove(id);
  });

  test('create: response sesuai schema dan data yang dikirim', async ({ booking }) => {
    const res = await booking.create(data);
    const body = await res.json();
    expect(validateSchema(createdBookingSchema, body)).toEqual([]);
    expect(body.booking).toMatchObject(data);
    await booking.remove(body.bookingid); // bersihkan data tambahan
  });

  test('get: data yang dibuat bisa dibaca kembali', async ({ booking }) => {
    const res = await booking.get(id);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(validateSchema(bookingSchema, body)).toEqual([]);
    expect(body).toMatchObject(data);
  });

  test('get: response time di bawah 3 detik', async ({ booking }) => {
    const start = Date.now();
    await booking.get(id);
    expect(Date.now() - start).toBeLessThan(3000);
  });

  test('filter: pencarian berdasarkan lastname menemukan booking kita', async ({ booking }) => {
    const res = await booking.list({ lastname: data.lastname });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(id);
  });

  test('update (PUT): seluruh data berubah', async ({ booking }) => {
    const updated = buildBooking({ firstname: 'Updated', totalprice: 999 });
    const res = await booking.update(id, updated);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ firstname: 'Updated', totalprice: 999 });
  });

  test('patch: hanya field yang dikirim yang berubah', async ({ booking }) => {
    const res = await booking.patch(id, { firstname: 'Patched' });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.firstname).toBe('Patched');
    expect(body.lastname).toBe(data.lastname); // field lain tidak berubah
  });

  test('delete: data hilang setelah dihapus', async ({ booking }) => {
    const del = await booking.remove(id);
    expect(del.status()).toBe(201); // API ini memakai 201 untuk delete
    expect((await booking.get(id)).status()).toBe(404);
  });
});

test.describe('Restful-Booker: Negative & keamanan', () => {
  test('delete tanpa token ditolak (403)', async ({ booking }) => {
    const created = await (await booking.create(buildBooking())).json();
    const res = await booking.remove(created.bookingid, false);
    expect(res.status()).toBe(403);
    await booking.remove(created.bookingid); // bersihkan
  });

  test('update tanpa token ditolak (403)', async ({ booking }) => {
    const created = await (await booking.create(buildBooking())).json();
    const res = await booking.update(created.bookingid, buildBooking(), false);
    expect(res.status()).toBe(403);
    await booking.remove(created.bookingid);
  });

  test('get id yang tidak ada mengembalikan 404', async ({ booking }) => {
    expect((await booking.get(999999999)).status()).toBe(404);
  });
});

// Data-driven: satu test dijalankan untuk banyak data.
const harga = [0, 1, 100, 99999];
for (const totalprice of harga) {
  test(`data-driven: booking dengan totalprice ${totalprice} berhasil dibuat`, async ({ booking }) => {
    const res = await booking.create(buildBooking({ totalprice }));
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.booking.totalprice).toBe(totalprice);
    await booking.remove(body.bookingid);
  });
}
