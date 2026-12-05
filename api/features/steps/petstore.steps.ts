import { Given, When, Then } from '@cucumber/cucumber';
import { APIResponse, expect } from '@playwright/test';
import { ApiWorld } from '../support/world';
import { BASE_URL } from '../../constants';
import {
  deletePet,
  getOrderById,
  getPetById,
  getPetsByStatus,
  postCreateOrder,
  postCreatePet,
  postCreatePetRaw,
  putPet,
} from '../../requests/petstore.requests';
import { validateSwaggerDefinition, validateSwaggerResponse } from '../../schemas/swagger.validator';

// ID unik supaya tidak bentrok dengan data orang lain di server publik.
const uniqueId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

/**
 * Server Petstore publik kadang butuh waktu sebelum data baru atau data yang dihapus terlihat.
 * Fungsi ini mengulang request sampai kondisi terpenuhi (maksimal ~10 detik), lalu mengembalikan response terakhir.
 */
async function retry(send: () => Promise<APIResponse>, done: (res: APIResponse) => Promise<boolean>) {
  let res = await send();
  for (let i = 0; i < 10 && !(await done(res)); i++) {
    await new Promise((r) => setTimeout(r, 1000));
    res = await send();
  }
  return res;
}

async function createPet(world: ApiWorld, name: string, status: string) {
  world.petData = { pet_id: uniqueId(), name, status, photo_urls: ['https://example.com/foto.jpg'], category_name: 'QA' };
  world.response = await postCreatePet(world.api, world.petData);
  if (world.response.status() === 200) {
    world.petId = world.petData.pet_id as number;
    world.createdPetIds.push(world.petId);
  }
}

// ---------- GIVEN ----------

Given('saya menggunakan layanan Petstore', async function (this: ApiWorld) {
  await this.connect(BASE_URL.PETSTORE);
});

Given('saya sudah menambah pet dengan status {string}', async function (this: ApiWorld, status: string) {
  await createPet(this, `QA-${uniqueId()}`, status);
  expect(this.response.status()).toBe(200);
});

// ---------- WHEN ----------

When('saya menambah pet bernama {string} dengan status {string}', async function (this: ApiWorld, name: string, status: string) {
  await createPet(this, name, status);
});

When('saya membaca pet tersebut', async function (this: ApiWorld) {
  this.response = await retry(
    () => getPetById(this.api, { pet_id: this.petId }),
    async (res) => res.status() === 200,
  );
});

When('saya membaca pet dengan id {string}', async function (this: ApiWorld, id: string) {
  this.response = await getPetById(this.api, { pet_id: id });
});

When('saya mencari pet dengan status {string}', async function (this: ApiWorld, status: string) {
  this.response = await retry(
    () => getPetsByStatus(this.api, { status }),
    async (res) => res.status() === 200 && (await res.json()).some((p: { id: number }) => p.id === this.petId),
  );
});

When(
  'saya mengubah pet menjadi nama {string} dengan status {string}',
  async function (this: ApiWorld, name: string, status: string) {
    this.petData = { ...this.petData, name, status };
    this.response = await putPet(this.api, this.petData);
  },
);

When('saya menghapus pet tersebut', async function (this: ApiWorld) {
  this.response = await deletePet(this.api, { pet_id: this.petId });
});

When(
  'saya membuat order untuk pet tersebut sebanyak {string} dengan status {string}',
  async function (this: ApiWorld, jumlah: string, status: string) {
    const orderId = uniqueId();
    this.response = await postCreateOrder(this.api, {
      order_id: orderId,
      pet_id: this.petId,
      quantity: Number(jumlah),
      ship_date: '2026-01-10T08:00:00.000Z',
      status,
      complete: false,
    });
    if (this.response.status() === 200) this.createdOrderIds.push(orderId);
  },
);

When('saya membaca order tersebut', async function (this: ApiWorld) {
  const orderId = this.createdOrderIds[this.createdOrderIds.length - 1];
  this.response = await retry(
    () => getOrderById(this.api, { order_id: orderId }),
    async (res) => res.status() === 200,
  );
});

// Kasus input tidak valid. Nama kasus diambil dari kolom "kasus" pada tabel Examples.
const invalidRequests: Record<string, (world: ApiWorld) => Promise<APIResponse>> = {
  'tambah pet tanpa name': (w) => postCreatePet(w.api, { pet_id: uniqueId(), photo_urls: [] }),
  'tambah pet tanpa photoUrls': (w) => postCreatePet(w.api, { pet_id: uniqueId(), name: 'QA' }),
  'tambah pet dengan status di luar enum': (w) =>
    postCreatePet(w.api, { pet_id: uniqueId(), name: 'QA', photo_urls: [], status: 'lost' }),
  'tambah pet dengan JSON rusak': (w) => postCreatePetRaw(w.api, '{bukan json'),
  'baca pet dengan id berupa teks': (w) => getPetById(w.api, { pet_id: 'abc' }),
  'buat order dengan status di luar enum': (w) =>
    postCreateOrder(w.api, { order_id: uniqueId(), pet_id: 1, quantity: 1, status: 'unknown' }),
  'baca order dengan id di bawah minimum': (w) => getOrderById(w.api, { order_id: 0 }),
};

When('saya mengirim request {string}', async function (this: ApiWorld, kasus: string) {
  const send = invalidRequests[kasus];
  if (!send) throw new Error(`Kasus "${kasus}" belum dibuat. Pilihan: ${Object.keys(invalidRequests).join(', ')}`);
  this.response = await send(this);
  // Jika server ternyata menerima data, catat agar dihapus setelah skenario.
  if (this.response.status() === 200) {
    const body = await this.response.json().catch(() => ({}));
    if (kasus.startsWith('tambah pet') && body.id) this.createdPetIds.push(body.id);
    if (kasus.startsWith('buat order') && body.id) this.createdOrderIds.push(body.id);
  }
});

// ---------- THEN ----------

Then('response harus sesuai definisi Swagger {string}', async function (this: ApiWorld, definisi: string) {
  expect(validateSwaggerDefinition(definisi, await this.response.json())).toEqual([]);
});

Then('response harus sesuai dokumentasi Swagger {string}', async function (this: ApiWorld, endpoint: string) {
  const errors = validateSwaggerResponse(endpoint, this.response.status(), await this.response.json());
  expect(errors).toEqual([]);
});

Then('nama pet pada response harus {string}', async function (this: ApiWorld, name: string) {
  expect((await this.response.json()).name).toBe(name);
});

Then('status pet pada response harus {string}', async function (this: ApiWorld, status: string) {
  expect((await this.response.json()).status).toBe(status);
});

Then('status order pada response harus {string}', async function (this: ApiWorld, status: string) {
  expect((await this.response.json()).status).toBe(status);
});

Then('semua pet pada hasil pencarian berstatus {string}', async function (this: ApiWorld, status: string) {
  const statuses = (await this.response.json()).map((p: { status: string }) => p.status);
  expect(statuses.length).toBeGreaterThan(0);
  expect(statuses.every((s: string) => s === status)).toBe(true);
});

Then('hasil pencarian harus memuat pet tersebut', async function (this: ApiWorld) {
  const ids = (await this.response.json()).map((p: { id: number }) => p.id);
  expect(ids).toContain(this.petId);
});

Then('pesan pada response harus {string}', async function (this: ApiWorld, pesan: string) {
  expect((await this.response.json()).message).toBe(pesan);
});

Then('pet tersebut sudah tidak ditemukan', async function (this: ApiWorld) {
  const res = await retry(
    () => getPetById(this.api, { pet_id: this.petId }),
    async (r) => r.status() === 404,
  );
  expect(res.status()).toBe(404);
  // Sudah terhapus, jadi tidak perlu dibersihkan lagi.
  this.createdPetIds = this.createdPetIds.filter((id) => id !== this.petId);
});
