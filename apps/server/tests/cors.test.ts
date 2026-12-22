import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('CORS middleware', () => {
  const appDev = createApp({ dev: true, auth: { authRateLimitMax: 1000 } });
  const appProd = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });

  it('allows same-origin or no origin requests', async () => {
    const res = await request(appDev).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('allows ngrok-free.dev origin in development', async () => {
    const res = await request(appDev)
      .get('/api/health')
      .set('Origin', 'https://variety-swizzle-reggae.ngrok-free.dev');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe(
      'https://variety-swizzle-reggae.ngrok-free.dev',
    );
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('allows ngrok-free.app origin', async () => {
    const res = await request(appDev)
      .get('/api/health')
      .set('Origin', 'https://random-subdomain.ngrok-free.app');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe(
      'https://random-subdomain.ngrok-free.app',
    );
  });

  it('allows ngrok.io origin', async () => {
    const res = await request(appProd)
      .get('/api/health')
      .set('Origin', 'https://my-tunnel.ngrok.io');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('https://my-tunnel.ngrok.io');
  });

  it('allows localhost origin', async () => {
    const res = await request(appProd)
      .get('/api/health')
      .set('Origin', 'http://localhost:3000');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });
});
