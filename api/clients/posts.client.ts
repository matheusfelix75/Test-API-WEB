import { APIRequestContext, APIResponse } from '@playwright/test';

export class PostsClient {
  constructor(private request: APIRequestContext) {}

  list(): Promise<APIResponse> {
    return this.request.get('/posts');
  }
  get(id: number): Promise<APIResponse> {
    return this.request.get(`/posts/${id}`);
  }
  create(data: object): Promise<APIResponse> {
    return this.request.post('/posts', { data });
  }
  update(id: number, data: object): Promise<APIResponse> {
    return this.request.put(`/posts/${id}`, { data });
  }
  remove(id: number): Promise<APIResponse> {
    return this.request.delete(`/posts/${id}`);
  }
}
