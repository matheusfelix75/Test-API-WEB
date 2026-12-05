import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../support/world';
import { BookingClient } from '../../api/clients/booking.client';
import { buildBooking } from '../../api/data/booking.data';
import { bookingSchema, createdBookingSchema, validateSchema } from '../../api/schemas/booking.schema';

// ---------- GIVEN (persiapan) ----------

Given('saya menggunakan layanan Restful-Booker', async function (this: ApiWorld) {
  await this.connect(process.env.BOOKER_URL ?? 'https://restful-booker.herokuapp.com');
  this.booking = new BookingClient(this.api);
});

Given('saya sudah login sebagai admin', async function (this: ApiWorld) {
  const res = await this.booking.login();
  expect(res.status()).toBe(200);
});

Given('saya sudah memiliki sebuah booking', async function (this: ApiWorld) {
  this.bookingData = buildBooking();
  const res = await this.booking.create(this.bookingData);
  expect(res.status()).toBe(200);
  this.bookingId = (await res.json()).bookingid;
  this.createdIds.push(this.bookingId!);
});

// ---------- WHEN (aksi) ----------

When('saya login dengan username {string} dan password {string}', async function (this: ApiWorld, u: string, p: string) {
  this.response = await this.booking.login(u, p);
});

When(
  'saya membuat booking baru atas nama {string} {string} dengan total harga {string}',
  async function (this: ApiWorld, depan: string, belakang: string, harga: string) {
    this.bookingData = buildBooking({ firstname: depan, lastname: belakang, totalprice: Number(harga) });
    this.response = await this.booking.create(this.bookingData);
    const body = await this.response.json();
    if (body.bookingid) {
      this.bookingId = body.bookingid;
      this.createdIds.push(body.bookingid);
    }
  },
);

When('saya membaca booking tersebut', async function (this: ApiWorld) {
  this.response = await this.booking.get(this.bookingId!);
});

When('saya membaca booking dengan id {int}', async function (this: ApiWorld, id: number) {
  this.response = await this.booking.get(id);
});

When('saya mencari booking berdasarkan nama belakang booking tersebut', async function (this: ApiWorld) {
  this.response = await this.booking.list({ lastname: this.bookingData!.lastname });
});

When(
  'saya mengubah booking menjadi nama depan {string} dengan total harga {string}',
  async function (this: ApiWorld, depan: string, harga: string) {
    const baru = buildBooking({ firstname: depan, totalprice: Number(harga) });
    this.response = await this.booking.update(this.bookingId!, baru);
  },
);

When('saya mengubah sebagian nama depan booking menjadi {string}', async function (this: ApiWorld, depan: string) {
  this.response = await this.booking.patch(this.bookingId!, { firstname: depan });
});

When('saya menghapus booking tersebut', async function (this: ApiWorld) {
  this.response = await this.booking.remove(this.bookingId!);
});

When('saya menghapus booking tersebut tanpa token', async function (this: ApiWorld) {
  this.response = await this.booking.remove(this.bookingId!, false);
});

// ---------- THEN (pengecekan) ----------

Then('response harus berisi token', async function (this: ApiWorld) {
  expect((await this.response.json()).token).toEqual(expect.any(String));
});

Then('response tidak boleh berisi token', async function (this: ApiWorld) {
  expect((await this.response.json()).token).toBeUndefined();
});

Then('pesan error harus {string}', async function (this: ApiWorld, pesan: string) {
  expect((await this.response.json()).reason).toBe(pesan);
});

Then('booking id harus terbentuk', async function (this: ApiWorld) {
  expect((await this.response.json()).bookingid).toEqual(expect.any(Number));
});

Then('data booking pada response harus sesuai dengan yang dikirim', async function (this: ApiWorld) {
  expect((await this.response.json()).booking).toMatchObject(this.bookingData!);
});

Then('struktur data booking harus valid', async function (this: ApiWorld) {
  const body = await this.response.json();
  // Response "create" dibungkus {bookingid, booking}; response "get" langsung berisi data booking.
  const schema = body.booking ? createdBookingSchema : bookingSchema;
  expect(validateSchema(schema, body)).toEqual([]);
});

Then('nama depan pada response harus {string}', async function (this: ApiWorld, nama: string) {
  expect((await this.response.json()).firstname).toBe(nama);
});

Then('nama belakang pada response tidak berubah', async function (this: ApiWorld) {
  expect((await this.response.json()).lastname).toBe(this.bookingData!.lastname);
});

Then('total harga pada response harus {string}', async function (this: ApiWorld, harga: string) {
  const body = await this.response.json();
  expect((body.booking ?? body).totalprice).toBe(Number(harga));
});

Then('hasil pencarian harus memuat booking tersebut', async function (this: ApiWorld) {
  const ids = (await this.response.json()).map((b: { bookingid: number }) => b.bookingid);
  expect(ids).toContain(this.bookingId);
});
