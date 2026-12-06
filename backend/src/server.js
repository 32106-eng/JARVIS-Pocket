import { buildApp } from './app.js';
import { ConfigError, loadConfig, redactConfig } from './config.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  if (error instanceof ConfigError) {
    console.error(`Configuration error: ${error.message}`);
    process.exit(1);
  }
  throw error;
}

const app = buildApp({
  config,
  logger: { level: 'info', redact: ['req.headers.authorization'] },
});

app.log.info({ config: redactConfig(config) }, 'starting JARVIS Pocket proxy');
await app.listen({ port: config.port, host: '0.0.0.0' });
