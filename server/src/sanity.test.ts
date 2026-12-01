import request from 'supertest';
import { describe, expect, test } from 'vitest';
import app from './app.ts';

describe('sanity', () => {
  test('GET / returns 200 and the body', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      message: 'Welcome to SavePoint API',
      status: 'running',
    });
  });
});
