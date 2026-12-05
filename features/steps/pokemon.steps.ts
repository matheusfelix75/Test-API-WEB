import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../support/world';

Given('saya menggunakan layanan PokeAPI', async function (this: ApiWorld) {
  // Koneksi sudah disiapkan di features/support/world.ts (hook Before).
  expect(this.api).toBeDefined();
});

When('saya meminta data pokemon {string}', async function (this: ApiWorld, nama: string) {
  this.response = await this.api.get(`pokemon/${nama}`);
});

Then('status code harus {int}', async function (this: ApiWorld, kode: number) {
  expect(this.response.status()).toBe(kode);
});

Then('nama pokemon harus {string}', async function (this: ApiWorld, nama: string) {
  expect((await this.response.json()).name).toBe(nama);
});

Then('tipe pokemon harus {string}', async function (this: ApiWorld, tipe: string) {
  expect((await this.response.json()).types[0].type.name).toBe(tipe);
});

