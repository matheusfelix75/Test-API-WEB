import { setWorldConstructor, World, After, setDefaultTimeout } from '@cucumber/cucumber';
import { request, APIRequestContext, APIResponse } from '@playwright/test';
import { BookingClient } from '../../api/clients/booking.client';
import { BookingData } from '../../api/data/booking.data';

setDefaultTimeout(30_000);

// World = "kotak bersama" yang dipakai semua step dalam satu skenario.
export class ApiWorld extends World {
  api!: APIRequestContext;
  response!: APIResponse;

  // Khusus fitur booking
  booking!: BookingClient;
  bookingId?: number;
  bookingData?: BookingData;
  createdIds: number[] = [];

  /** Membuka koneksi ke sebuah API. Dipanggil dari step "Given". */
  async connect(baseURL: string) {
    this.api = await request.newContext({ baseURL });
  }
}
setWorldConstructor(ApiWorld);

// Setelah tiap skenario: hapus data booking yang dibuat, lalu tutup koneksi.
After(async function (this: ApiWorld) {
  if (this.booking && this.createdIds.length > 0) {
    await this.booking.login();
    for (const id of this.createdIds) await this.booking.remove(id);
  }
  await this.api?.dispose();
});
