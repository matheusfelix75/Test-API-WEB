// ============================================================
// CONTOH API TESTING UNTUK PEMULA
// API yang dipakai: PokeAPI (gratis, tanpa login) https://pokeapi.co
// Skenario: "Kalau saya minta data Pikachu, apakah jawabannya benar?"
// ============================================================

// Langkah 0: ambil alat dari Playwright.
// `test`    = membuat satu skenario pengujian
// `expect`  = membandingkan hasil asli dengan hasil yang kita harapkan
import { test, expect } from '@playwright/test';

test('Minta data Pikachu, hasilnya harus benar', async ({ request }) => {
  // `request` = "browser tanpa tampilan" yang bisa mengirim permintaan ke API.

  // Langkah 1: KIRIM PERMINTAAN (Request)
  // Sama seperti membuka alamat di browser, tapi ini lewat kode.
  // GET artinya "tolong berikan saya data".
  const response = await request.get('https://pokeapi.co/api/v2/pokemon/pikachu');

  // Langkah 2: CEK STATUS CODE
  // Server membalas dengan kode angka. 200 = berhasil.
  // (404 = tidak ditemukan, 500 = server error)
  expect(response.status()).toBe(200);

  // Langkah 3: BACA ISI JAWABAN (Response body)
  // Jawaban API berbentuk JSON, yaitu data teks berformat { kunci: nilai }.
  const data = await response.json();

  // Langkah 4: CEK ISI DATA
  // Bandingkan nilai asli dengan yang kita harapkan.
  expect(data.name).toBe('pikachu');            // namanya harus "pikachu"
  expect(data.id).toBe(25);                     // nomor Pokedex Pikachu adalah 25
  expect(data.types[0].type.name).toBe('electric'); // tipenya listrik
  expect(data.abilities.length).toBeGreaterThan(0); // punya minimal 1 kemampuan
});

test('Minta Pokemon yang tidak ada, harus gagal dengan 404', async ({ request }) => {
  // Tes negatif: pastikan API menolak permintaan yang salah dengan benar.
  const response = await request.get('https://pokeapi.co/api/v2/pokemon/bukan-pokemon');
  expect(response.status()).toBe(404);
});
