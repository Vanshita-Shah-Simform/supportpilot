import type { INestApplication } from '@nestjs/common';

export const API_PREFIX = 'api/v1';

/** Global app settings shared by main.ts and the e2e tests. */
export function setupApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
}
