export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

const DEFAULT_PORT = 8787;
const DEFAULT_NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function parsePort(raw) {
  if (raw === undefined || raw === '') return DEFAULT_PORT;
  if (!/^\d+$/.test(raw)) throw new ConfigError(`PORT must be an integer, got "${raw}"`);
  const port = Number(raw);
  if (port < 1 || port > 65535) throw new ConfigError(`PORT must be between 1 and 65535, got ${port}`);
  return port;
}

function parseBaseUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new ConfigError(`NVIDIA_BASE_URL is not a valid URL: "${raw}"`);
  }
  const httpToLoopback = url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname);
  if (url.protocol !== 'https:' && !httpToLoopback) {
    throw new ConfigError('NVIDIA_BASE_URL must use https (http is allowed only for localhost)');
  }
  return url.toString().replace(/\/+$/, '');
}

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const nvidiaApiKey = env.NVIDIA_API_KEY?.trim() || undefined;
  if (nodeEnv === 'production' && !nvidiaApiKey) {
    throw new ConfigError('NVIDIA_API_KEY is required when NODE_ENV=production');
  }
  return Object.freeze({
    nodeEnv,
    port: parsePort(env.PORT),
    nvidiaApiKey,
    nvidiaBaseUrl: parseBaseUrl(env.NVIDIA_BASE_URL || DEFAULT_NVIDIA_BASE_URL),
  });
}

// Safe to log. Anything that prints config must go through this.
export function redactConfig(config) {
  return { ...config, nvidiaApiKey: config.nvidiaApiKey ? '[REDACTED]' : undefined };
}
