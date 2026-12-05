import { APIRequestContext } from '@playwright/test';
import { ROUTES } from '../routes';

// Mengikuti dokumentasi Swagger: https://petstore.swagger.io (salinan: api/swagger/petstore.swagger.json)
// Field yang tidak diisi (undefined) otomatis tidak ikut terkirim.

export interface PetParameter {
  pet_id?: number | string;
  name?: string;
  photo_urls?: string[];
  status?: string;
  category_name?: string;
  tag_name?: string;
}

export interface OrderParameter {
  order_id?: number | string;
  pet_id?: number;
  quantity?: number;
  ship_date?: string;
  status?: string;
  complete?: boolean;
}

const petPath = (parameter: PetParameter) => ROUTES.PET_BY_ID.replace(':pet_id', String(parameter['pet_id']));
const orderPath = (parameter: OrderParameter) =>
  ROUTES.STORE_ORDER_BY_ID.replace(':order_id', String(parameter['order_id']));

/** Bentuk body sesuai definisi "Pet" di Swagger. */
export const toPetBody = (parameter: PetParameter) => ({
  id: parameter['pet_id'],
  category: parameter['category_name'] ? { id: 1, name: parameter['category_name'] } : undefined,
  name: parameter['name'],
  photoUrls: parameter['photo_urls'],
  tags: parameter['tag_name'] ? [{ id: 1, name: parameter['tag_name'] }] : undefined,
  status: parameter['status'],
});

/** Bentuk body sesuai definisi "Order" di Swagger. */
export const toOrderBody = (parameter: OrderParameter) => ({
  id: parameter['order_id'],
  petId: parameter['pet_id'],
  quantity: parameter['quantity'],
  shipDate: parameter['ship_date'],
  status: parameter['status'],
  complete: parameter['complete'],
});

// ---------- Pet ----------
export const postCreatePet = (api: APIRequestContext, parameter: PetParameter) =>
  api.post(ROUTES.PET, { data: toPetBody(parameter) });

/**
 * Mengirim body apa adanya (dipakai untuk tes JSON rusak).
 * Dikirim sebagai Buffer, karena teks biasa akan dibungkus Playwright menjadi string JSON yang valid.
 */
export const postCreatePetRaw = (api: APIRequestContext, rawBody: string) =>
  api.post(ROUTES.PET, { data: Buffer.from(rawBody), headers: { 'Content-Type': 'application/json' } });

export const putPet = (api: APIRequestContext, parameter: PetParameter) =>
  api.put(ROUTES.PET, { data: toPetBody(parameter) });

export const getPetById = (api: APIRequestContext, parameter: PetParameter) => api.get(petPath(parameter));

export const getPetsByStatus = (api: APIRequestContext, parameter: PetParameter) =>
  api.get(ROUTES.PET_FIND_BY_STATUS, { params: { status: String(parameter['status']) } });

export const deletePet = (api: APIRequestContext, parameter: PetParameter) => api.delete(petPath(parameter));

// ---------- Store / Order ----------
export const postCreateOrder = (api: APIRequestContext, parameter: OrderParameter) =>
  api.post(ROUTES.STORE_ORDER, { data: toOrderBody(parameter) });

export const getOrderById = (api: APIRequestContext, parameter: OrderParameter) => api.get(orderPath(parameter));

export const deleteOrder = (api: APIRequestContext, parameter: OrderParameter) => api.delete(orderPath(parameter));
