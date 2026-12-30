import { randomUUID } from 'node:crypto';
import type { Options } from 'pino-http';
import type { RequestWithId } from '../common/middleware/request-id.middleware.js';

export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

const PROBE_URLS = new Set(['/health', '/ready']);

/** JSON logs with the request id on every line; headers never logged; probes not logged. */
export function buildPinoHttpOptions(level: LogLevel): Options {
  return {
    level,
    genReqId: (req) => (req as RequestWithId).id ?? randomUUID(),
    quietReqLogger: true,
    autoLogging: { ignore: (req) => PROBE_URLS.has(req.url ?? '') },
    customLogLevel: (_req, res, err) =>
      err || res.statusCode >= 500
        ? 'error'
        : res.statusCode >= 400
          ? 'warn'
          : 'info',
    serializers: {
      req: (req: { id: string; method: string; url: string }) => ({
        id: req.id,
        method: req.method,
        url: req.url,
      }),
      res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
    },
    // Defence in depth in case a serializer is ever widened.
    redact: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-api-key"]',
      'res.headers["set-cookie"]',
    ],
  };
}
