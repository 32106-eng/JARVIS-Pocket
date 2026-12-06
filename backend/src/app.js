import Fastify from 'fastify';

// 64 KiB is plenty for one chat turn plus context; larger bodies are rejected before parsing.
const BODY_LIMIT_BYTES = 64 * 1024;

export function buildApp({ config, logger = false }) {
  const app = Fastify({ logger, bodyLimit: BODY_LIMIT_BYTES });
  app.decorate('config', config);

  // Public liveness probe only. Anything about provider state belongs behind authentication (phase 3).
  app.get('/health', async () => ({ status: 'ok' }));

  return app;
}
