import { test, expect } from '../../api/fixtures';
import { newPost } from '../../api/data/posts.data';

test.describe('Posts API', () => {
  test('GET /posts returns list', async ({ posts }) => {
    const res = await posts.list();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  test('GET /posts/1 returns correct schema', async ({ posts }) => {
    const res = await posts.get(1);
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toMatchObject({
      id: 1,
      userId: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  test('GET unknown post returns 404', async ({ posts }) => {
    expect((await posts.get(99999)).status()).toBe(404);
  });

  test('POST /posts creates post', async ({ posts }) => {
    const res = await posts.create(newPost);
    expect(res.status()).toBe(201);
    expect(await res.json()).toMatchObject({ ...newPost, id: expect.any(Number) });
  });

  test('PUT /posts/1 updates post', async ({ posts }) => {
    const res = await posts.update(1, { ...newPost, title: 'updated' });
    expect(res.status()).toBe(200);
    expect((await res.json()).title).toBe('updated');
  });

  test('DELETE /posts/1', async ({ posts }) => {
    expect((await posts.remove(1)).status()).toBe(200);
  });
});
