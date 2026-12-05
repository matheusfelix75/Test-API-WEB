import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../support/world';
import { buildBooking } from '../../api/data/booking.data';

// Step khusus untuk booking-outline.feature (data-driven).

When(
  'saya membuat booking dengan nama depan {string}, nama belakang {string}, total harga {string}, deposit {word}, check-in {string}, check-out {string}',
  async function (this: ApiWorld, depan: string, belakang: string, harga: string, deposit: string, checkin: string, checkout: string) {
    this.bookingData = buildBooking({
      firstname: depan,
      lastname: belakang,
      totalprice: Number(harga),
      depositpaid: deposit === 'true',
      bookingdates: { checkin, checkout },
    });
    this.response = await this.booking.create(this.bookingData);
    const body = await this.response.json();
    if (body.bookingid) {
      this.bookingId = body.bookingid;
      this.createdIds.push(body.bookingid);
    }
  },
);

When('saya membuat booking tanpa field {string}', async function (this: ApiWorld, field: string) {
  const data: Record<string, unknown> = { ...buildBooking() };
  delete data[field];
  // Respons error (500) bukan JSON, jadi tidak dibaca di sini.
  this.response = await this.booking.create(data);
});

Then('login harus {word}', async function (this: ApiWorld, hasil: string) {
  const body = await this.response.json();
  if (hasil === 'berhasil') {
    expect(body.token).toEqual(expect.any(String));
  } else if (hasil === 'ditolak') {
    // API ini membalas 200 + pesan, bukan 401. Yang dicek: tidak ada token.
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  } else {
    throw new Error(`Hasil login "${hasil}" tidak dikenal. Gunakan "berhasil" atau "ditolak".`);
  }
});

When('saya mencari booking dengan filter {string} sesuai booking tersebut', async function (this: ApiWorld, filter: string) {
  const query: Record<string, string> = {};
  for (const nama of filter.split(',')) {
    const kunci = nama.trim() as 'firstname' | 'lastname';
    query[kunci] = this.bookingData![kunci];
  }
  this.response = await this.booking.list(query);
});

When('saya mengubah field {string} booking menjadi {string}', async function (this: ApiWorld, field: string, nilai: string) {
  // Angka dikirim sebagai angka, bukan teks.
  const value = field === 'totalprice' ? Number(nilai) : nilai;
  this.response = await this.booking.patch(this.bookingId!, { [field]: value });
});

Then('field {string} pada response harus {string}', async function (this: ApiWorld, field: string, nilai: string) {
  const body = await this.response.json();
  expect(String(body[field])).toBe(nilai);
});

Then('status code harus {string}', async function (this: ApiWorld, kode: string) {
  expect(this.response.status()).toBe(Number(kode));
});
