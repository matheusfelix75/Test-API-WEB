import { test, expect } from '@playwright/test';
import { getPosts, getPostById, postCreatePost, putPost, deletePost } from '../../api/requests/posts.requests';
import { newPost } from '../../api/data/posts.data';

test.describe('Posts API', () => {
  test('GET /posts returns list', async ({ request }) => {
    const res = await getPosts(request);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  test('GET /posts/1 returns correct schema', async ({ request }) => {
    const res = await getPostById(request, { post_id: 1 });
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toMatchObject({
      id: 1,
      userId: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  test('GET unknown post returns 404', async ({ request }) => {
    expect((await getPostById(request, { post_id: 99999 })).status()).toBe(404);
  });

  test('POST /posts creates post', async ({ request }) => {
    const res = await postCreatePost(request, newPost);
    expect(res.status()).toBe(201);
    expect(await res.json()).toMatchObject({
      title: newPost.title,
      body: newPost.body,
      userId: newPost.user_id,
      id: expect.any(Number),
    });
  });

  test('PUT /posts/1 updates post', async ({ request }) => {
    const res = await putPost(request, { ...newPost, post_id: 1, title: 'updated' });
    expect(res.status()).toBe(200);
    expect((await res.json()).title).toBe('updated');
  });

  test('DELETE /posts/1', async ({ request }) => {
    expect((await deletePost(request, { post_id: 1 })).status()).toBe(200);
  });
});
