import { buildApp } from './app.js';
import { bootstrap } from './bootstrap.js';
import { config } from './config.js';
import { migrate } from './db/migrate.js';
import { startWorker } from './sync/scheduler.js';

await migrate();
const app = await buildApp();
await bootstrap((msg) => app.log.info(msg));
if (config.RUN_WORKER_IN_PROCESS) startWorker((msg, err) => app.log.error({ err }, msg));
await app.listen({ port: config.PORT, host: '0.0.0.0' });

/**
 * Plano gratuito do Render: o serviço "dorme" após 15 min sem acessos. A própria central se chama pelo
 * endereço público a cada 10 min e fica sempre acordada (sincronização com o Bling contínua).
 * Desligue com KEEP_ALIVE=false.
 */
if (process.env.RENDER && process.env.KEEP_ALIVE !== 'false' && /^https:\/\//.test(config.APP_ORIGIN)) {
  const url = `${config.APP_ORIGIN.replace(/\/+$/, '')}/api/health`;
  setInterval(() => {
    fetch(url, { signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
  }, 10 * 60_000).unref();
  app.log.info(`mantendo a central acordada: ${url} a cada 10 min`);
}
