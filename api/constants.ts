// Nilai tetap yang dipakai berulang. Jangan menaruh data rahasia di sini (pakai file .env).
export const BASE_URL = {
  BOOKER: process.env.BOOKER_URL ?? 'https://restful-booker.herokuapp.com',
  // Diakhiri "/" supaya path "pokemon/..." tidak menimpa bagian /api/v2
  POKEAPI: 'https://pokeapi.co/api/v2/',
  // Diakhiri "/" supaya path "pet/..." tidak menimpa bagian /v2
  PETSTORE: process.env.PETSTORE_URL ?? 'https://petstore.swagger.io/v2/',
};

export const MOCK_DATA = {
  // Akun publik bawaan Restful-Booker
  USERNAME: 'admin',
  PASSWORD: 'password123',
  RESPONSE_TIME_LIMIT_MS: 3000,
};
