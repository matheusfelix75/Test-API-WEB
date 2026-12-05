import { APIRequestContext } from '@playwright/test';
import { ROUTES } from '../routes';
import { MOCK_DATA } from '../constants';

// Semua nilai yang bisa dikirim ke API booking. Setiap fungsi hanya memakai yang ia perlukan.
// Field yang tidak diisi (undefined) otomatis tidak ikut terkirim.
export interface BookingParameter {
  booking_id?: number;
  token?: string;
  username?: string;
  password?: string;
  firstname?: string;
  lastname?: string;
  totalprice?: number;
  depositpaid?: boolean;
  checkin?: string;
  checkout?: string;
  additionalneeds?: string;
}

const bookingPath = (parameter: BookingParameter) =>
  ROUTES.BOOKING_BY_ID.replace(':booking_id', String(parameter['booking_id']));

// Tanpa token, header tidak dikirim (dipakai untuk tes "tanpa login").
const authHeaders = (parameter: BookingParameter): Record<string, string> =>
  parameter['token'] ? { Cookie: `token=${parameter['token']}` } : {};

/** Mengubah parameter menjadi bentuk body yang diminta API. Dipakai juga untuk nilai yang diharapkan di test. */
export const toBookingBody = (parameter: BookingParameter) => ({
  firstname: parameter['firstname'],
  lastname: parameter['lastname'],
  totalprice: parameter['totalprice'],
  depositpaid: parameter['depositpaid'],
  bookingdates:
    parameter['checkin'] !== undefined || parameter['checkout'] !== undefined
      ? { checkin: parameter['checkin'], checkout: parameter['checkout'] }
      : undefined,
  additionalneeds: parameter['additionalneeds'],
});

export const postAuth = (api: APIRequestContext, parameter: BookingParameter = {}) =>
  api.post(ROUTES.AUTH, {
    data: {
      username: parameter['username'] ?? MOCK_DATA.USERNAME,
      password: parameter['password'] ?? MOCK_DATA.PASSWORD,
    },
  });

/** Login lalu mengembalikan token (undefined jika login ditolak). */
export const getAuthToken = async (api: APIRequestContext, parameter: BookingParameter = {}) => {
  const body = await (await postAuth(api, parameter)).json();
  return body.token as string | undefined;
};

export const getBookingList = (api: APIRequestContext, parameter: BookingParameter = {}) =>
  api.get(ROUTES.BOOKING, {
    params: {
      ...(parameter['firstname'] ? { firstname: parameter['firstname'] } : {}),
      ...(parameter['lastname'] ? { lastname: parameter['lastname'] } : {}),
    },
  });

export const getBookingById = (api: APIRequestContext, parameter: BookingParameter) =>
  api.get(bookingPath(parameter));

export const postCreateBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.post(ROUTES.BOOKING, { data: toBookingBody(parameter) });

export const putBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.put(bookingPath(parameter), { headers: authHeaders(parameter), data: toBookingBody(parameter) });

export const patchBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.patch(bookingPath(parameter), { headers: authHeaders(parameter), data: toBookingBody(parameter) });

export const deleteBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.delete(bookingPath(parameter), { headers: authHeaders(parameter) });
