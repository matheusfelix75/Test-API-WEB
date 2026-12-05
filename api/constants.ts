// Nilai tetap yang dipakai berulang. Jangan menaruh data rahasia di sini (pakai file .env).
export const BASE_URL = {
  BOOKER: process.env.BOOKER_URL ?? 'https://restful-booker.herokuapp.com',
  // Diakhiri "/" supaya path "pokemon/..." tidak menimpa bagian /api/v2
  POKEAPI: 'https://pokeapi.co/api/v2/',
  // Diakhiri "/" supaya path "pet/..." tidak menimpa bagian /v2
  PETSTORE: process.env.PETSTORE_URL ?? 'https://petstore.swagger.io/v2/',
  // API Notes (publik, boleh daftar akun sendiri). Diakhiri "/" supaya path tidak menimpa /notes/api
  NOTES_API: process.env.NOTES_API_URL ?? 'https://practice.expandtesting.com/notes/api/',
  // Aplikasi web yang memakai API Notes di atas (tanpa "/" di akhir)
  NOTES_WEB: process.env.NOTES_WEB_URL ?? 'https://practice.expandtesting.com/notes/app',
  // Situs latihan WEB murni
  SAUCEDEMO: process.env.SAUCEDEMO_URL ?? 'https://www.saucedemo.com',
};

export const MOCK_DATA = {
  // Akun publik bawaan Restful-Booker
  USERNAME: 'admin',
  PASSWORD: 'password123',
  RESPONSE_TIME_LIMIT_MS: 3000,
};

