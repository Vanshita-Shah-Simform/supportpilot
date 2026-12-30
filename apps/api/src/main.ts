import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { setupSwagger } from './swagger.setup.js';
import type { Env } from './config/env.schema.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  setupApp(app);
  app.enableShutdownHooks();
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  // Docs are not exposed in production until they sit behind auth.
  if (config.get('NODE_ENV', { infer: true }) !== 'production')
    setupSwagger(app);
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
