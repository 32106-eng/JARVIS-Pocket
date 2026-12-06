import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConfigError, loadConfig, redactConfig } from '../src/config.js';

test('defaults are safe for local development', () => {
  const config = loadConfig({});
  assert.equal(config.nodeEnv, 'development');
  assert.equal(config.port, 8787);
  assert.equal(config.nvidiaApiKey, undefined);
  assert.equal(config.nvidiaBaseUrl, 'https://integrate.api.nvidia.com/v1');
});

test('production refuses to start without an NVIDIA key', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'production' }), ConfigError);
  assert.throws(() => loadConfig({ NODE_ENV: 'production', NVIDIA_API_KEY: '   ' }), ConfigError);
  assert.equal(
    loadConfig({ NODE_ENV: 'production', NVIDIA_API_KEY: 'nvapi-test' }).nvidiaApiKey,
    'nvapi-test',
  );
});

test('PORT must be an integer in range', () => {
  for (const bad of ['abc', '0', '70000', '12.5', '-1']) {
    assert.throws(() => loadConfig({ PORT: bad }), ConfigError, `PORT=${bad}`);
  }
  assert.equal(loadConfig({ PORT: '3000' }).port, 3000);
});

test('upstream URL must be https except for loopback test servers', () => {
  assert.throws(() => loadConfig({ NVIDIA_BASE_URL: 'http://example.com/v1' }), ConfigError);
  assert.throws(() => loadConfig({ NVIDIA_BASE_URL: 'not a url' }), ConfigError);
  assert.equal(
    loadConfig({ NVIDIA_BASE_URL: 'http://127.0.0.1:9999/v1/' }).nvidiaBaseUrl,
    'http://127.0.0.1:9999/v1',
  );
});

test('redactConfig never exposes the API key', () => {
  const config = loadConfig({ NVIDIA_API_KEY: 'nvapi-secret-value' });
  const redacted = redactConfig(config);
  assert.equal(redacted.nvidiaApiKey, '[REDACTED]');
  assert.equal(JSON.stringify(redacted).includes('nvapi-secret-value'), false);
});
