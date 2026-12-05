import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../../../api/features/support/world';
import { BASE_URL } from '../../../api/constants';
import { registerUser, loginUser, createNote, getNotes } from '../../../api/requests/notes.requests';
import { NotesPage } from '../../pages/notes.page';
import { SaucePage } from '../../pages/sauce.page';

// ---------- Notes: bagian API (dipakai skenario @api dan skenario gabungan @api @web) ----------
Given('saya menggunakan layanan Notes API', async function (this: ApiWorld) {
  await this.connect(BASE_URL.NOTES_API);
});

Given('akun baru sudah terdaftar lewat API', async function (this: ApiWorld) {
  // Email unik tiap skenario supaya tidak bentrok di server publik.
  const user = {
    name: 'QA Tester',
    email: `qa${Date.now()}${Math.floor(Math.random() * 1000)}@example.com`,
    password: 'Passw0rd!',
  };
  const daftar = await registerUser(this.api, user);
  expect(daftar.status()).toBe(201);
  const login = await loginUser(this.api, user);
  expect(login.status()).toBe(200);
  this.notesUser = { ...user, token: (await login.json()).data.token };
});

When('saya membuat catatan {string} lewat API', async function (this: ApiWorld, judul: string) {
  this.noteTitle = judul;
  this.response = await createNote(this.api, {
    token: this.notesUser?.token,
    title: judul,
    description: `Isi dari catatan ${judul}`,
    category: 'Home',
  });
});

Then('catatan tersimpan dengan judul {string}', async function (this: ApiWorld, judul: string) {
  expect(this.response.status()).toBe(200);
  expect((await this.response.json()).data.title).toBe(judul);
});

Then('daftar catatan lewat API berisi {string}', async function (this: ApiWorld, judul: string) {
  const res = await getNotes(this.api, { token: this.notesUser?.token });
  expect(res.status()).toBe(200);
  const judulJudul = (await res.json()).data.map((n: { title: string }) => n.title);
  expect(judulJudul).toContain(judul);
});

// ---------- Notes: bagian WEB ----------
Given('saya membuka halaman login aplikasi Notes', async function (this: ApiWorld) {
  await new NotesPage(this.page, BASE_URL.NOTES_WEB).openLogin();
});

When('saya login di web dengan akun tadi', async function (this: ApiWorld) {
  const { email, password } = this.notesUser!;
  await new NotesPage(this.page, BASE_URL.NOTES_WEB).login(email!, password!);
});

Then('catatan {string} tampil di halaman web', async function (this: ApiWorld, judul: string) {
  await expect(new NotesPage(this.page, BASE_URL.NOTES_WEB).noteTitle(judul)).toBeVisible();
});

// ---------- Saucedemo: WEB murni ----------
Given('saya membuka situs Saucedemo', async function (this: ApiWorld) {
  await new SaucePage(this.page, BASE_URL.SAUCEDEMO).open();
});

When('saya login ke Saucedemo dengan user {string} dan password {string}', async function (this: ApiWorld, user: string, pass: string) {
  await new SaucePage(this.page, BASE_URL.SAUCEDEMO).login(user, pass);
});

When('saya menambahkan produk pertama ke keranjang', async function (this: ApiWorld) {
  await new SaucePage(this.page, BASE_URL.SAUCEDEMO).addFirstProductToCart();
});

Then('halaman daftar produk tampil', async function (this: ApiWorld) {
  await expect(new SaucePage(this.page, BASE_URL.SAUCEDEMO).productTitle).toHaveText('Products');
});

Then('pesan error Saucedemo berisi {string}', async function (this: ApiWorld, teks: string) {
  await expect(new SaucePage(this.page, BASE_URL.SAUCEDEMO).errorMessage).toContainText(teks);
});

Then('jumlah isi keranjang adalah {string}', async function (this: ApiWorld, jumlah: string) {
  await expect(new SaucePage(this.page, BASE_URL.SAUCEDEMO).cartBadge).toHaveText(jumlah);
});
