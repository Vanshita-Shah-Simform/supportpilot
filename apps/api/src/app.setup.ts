import {
  StandardSchemaValidationPipe,
  type INestApplication,
} from '@nestjs/common';
import { HttpErrorFilter } from './common/filters/http-error.filter.js';

export const API_PREFIX = 'api/v1';
/** Platform probes live at the root, outside the versioned API. */
export const PROBE_PATHS = ['health', 'ready'];

/** Global app settings shared by main.ts and the e2e tests. */
export function setupApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX, { exclude: PROBE_PATHS });
  // Validates every @Body/@Query/@Param that declares a Zod `schema`.
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalFilters(new HttpErrorFilter());
}
