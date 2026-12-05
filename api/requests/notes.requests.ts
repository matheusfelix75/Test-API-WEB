import { APIRequestContext } from '@playwright/test';

// Akun dan catatan untuk API publik "Notes" milik Expand Testing.
export interface NotesParameter {
  name?: string;
  email?: string;
  password?: string;
  token?: string;
  title?: string;
  description?: string;
  category?: string;
  note_id?: string;
}

// Token dikirim lewat header "x-auth-token" (bukan Authorization).
const authHeaders = (parameter: NotesParameter): Record<string, string> =>
  parameter['token'] ? { 'x-auth-token': parameter['token'] } : {};

/** Daftar akun baru. */
export const registerUser = (api: APIRequestContext, parameter: NotesParameter) =>
  api.post('users/register', {
    data: { name: parameter['name'], email: parameter['email'], password: parameter['password'] },
  });

/** Login, mengembalikan token di body: data.token. */
export const loginUser = (api: APIRequestContext, parameter: NotesParameter) =>
  api.post('users/login', { data: { email: parameter['email'], password: parameter['password'] } });

/** Membuat catatan baru. */
export const createNote = (api: APIRequestContext, parameter: NotesParameter) =>
  api.post('notes', {
    headers: authHeaders(parameter),
    data: {
      title: parameter['title'],
      description: parameter['description'],
      category: parameter['category'],
    },
  });

/** Mengambil semua catatan milik akun. */
export const getNotes = (api: APIRequestContext, parameter: NotesParameter) =>
  api.get('notes', { headers: authHeaders(parameter) });

/** Menghapus akun beserta semua catatannya (dipakai untuk bersih-bersih). */
export const deleteAccount = (api: APIRequestContext, parameter: NotesParameter) =>
  api.delete('users/delete-account', { headers: authHeaders(parameter) });
