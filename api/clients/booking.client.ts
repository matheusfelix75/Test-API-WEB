import { APIRequestContext, APIResponse } from '@playwright/test';

export class BookingClient {
  private token = '';

  constructor(private request: APIRequestContext) {}

  /** Login dan simpan token untuk request yang butuh otorisasi. */
  async login(username = 'admin', password = 'password123'): Promise<APIResponse> {
    const res = await this.request.post('/auth', { data: { username, password } });
    const body = await res.json();
    this.token = body.token ?? '';
    return res;
  }

  private authHeaders() {
    return { Cookie: `token=${this.token}` };
  }

  list(query: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: query });
  }
  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }
  create(data: object): Promise<APIResponse> {
    return this.request.post('/booking', { data });
  }
  update(id: number, data: object, withAuth = true): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data, headers: withAuth ? this.authHeaders() : {} });
  }
  patch(id: number, data: object): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data, headers: this.authHeaders() });
  }
  remove(id: number, withAuth = true): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: withAuth ? this.authHeaders() : {} });
  }
}
