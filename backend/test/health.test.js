import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

test('GET /health reports ok without leaking configuration', async (t) => {
  const app = buildApp({ config: loadConfig({ NVIDIA_API_KEY: 'nvapi-secret-value' }) });
  t.after(() => app.close());

  const response = await app.inject({ method: 'GET', url: '/health' });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { status: 'ok' });
  assert.equal(response.body.includes('nvapi-secret-value'), false);
});

test('unknown routes return 404', async (t) => {
  const app = buildApp({ config: loadConfig({}) });
  t.after(() => app.close());

  const response = await app.inject({ method: 'GET', url: '/v1/does-not-exist' });

  assert.equal(response.statusCode, 404);
});

test('request bodies above the limit are rejected', async (t) => {
  const app = buildApp({ config: loadConfig({}) });
  app.post('/echo', async (request) => request.body);
  t.after(() => app.close());

  const response = await app.inject({
    method: 'POST',
    url: '/echo',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ text: 'x'.repeat(70 * 1024) }),
  });

  assert.equal(response.statusCode, 413);
});
