import { setWorldConstructor, World, After, setDefaultTimeout } from '@cucumber/cucumber';
import { request, APIRequestContext, APIResponse } from '@playwright/test';
import { BookingParameter, deleteBooking, getAuthToken } from '../../api/requests/booking.requests';

setDefaultTimeout(30_000);

// World = "kotak bersama" yang dipakai semua step dalam satu skenario.
// Setiap skenario punya World sendiri, jadi data tidak tercampur antar skenario.
export class ApiWorld extends World {
  api!: APIRequestContext;
  response!: APIResponse;

  // Khusus fitur booking
  token?: string;
  bookingId?: number;
  bookingData?: BookingParameter;
  createdIds: number[] = [];

  /** Membuka koneksi ke sebuah API. Dipanggil dari step "Given". */
  async connect(baseURL: string) {
    this.api = await request.newContext({ baseURL });
  }
}
setWorldConstructor(ApiWorld);

// Setelah tiap skenario: hapus data booking yang dibuat, lalu tutup koneksi.
After(async function (this: ApiWorld) {
  if (this.api && this.createdIds.length > 0) {
    const token = await getAuthToken(this.api);
    for (const id of this.createdIds) await deleteBooking(this.api, { booking_id: id, token });
  }
  await this.api?.dispose();
});
