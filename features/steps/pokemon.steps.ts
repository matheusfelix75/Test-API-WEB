import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../support/world';
import { BASE_URL } from '../../api/constants';
import { getPokemonByName } from '../../api/requests/pokemon.requests';

Given('saya menggunakan layanan PokeAPI', async function (this: ApiWorld) {
  await this.connect(BASE_URL.POKEAPI);
});

When('saya meminta data pokemon {string}', async function (this: ApiWorld, nama: string) {
  this.response = await getPokemonByName(this.api, { name: nama });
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
