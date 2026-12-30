import { Controller, Get, Logger } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Logger as PinoLogger, LoggerModule } from 'nestjs-pino';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { setupApp } from '../src/app.setup.js';
import { buildPinoHttpOptions } from '../src/logging/logger.options.js';

@Controller('probe')
class ProbeController {
  @Get()
  ping() {
    new Logger('ProbeService').log('hello from service');
    return { ok: true };
  }

  @Get('health')
  noop() {
    return { ok: true };
  }
}

interface LogLine {
  msg?: string;
  reqId?: string;
  req?: { id: string; url: string };
  res?: { statusCode: number };
}

describe('Logging (e2e)', () => {
  let app: INestApplication<App>;
  let lines: LogLine[];

  beforeEach(async () => {
    lines = [];
    const stream = {
      write: (line: string) => void lines.push(JSON.parse(line)),
    };
    const moduleRef = await Test.createTestingModule({
      imports: [
        LoggerModule.forRoot({
          pinoHttp: { ...buildPinoHttpOptions('info'), stream },
        }),
      ],
      controllers: [ProbeController],
    }).compile();
    app = moduleRef.createNestApplication({ bufferLogs: true });
    app.useLogger(app.get(PinoLogger));
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('logs one JSON line per request with the request id', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/probe')
      .set('X-Request-Id', 'client-req-12345')
      .expect(200);
    const line = lines.find((l) => l.req?.url === '/api/v1/probe' && l.res);
    expect(line?.req?.id).toBe('client-req-12345');
    expect(line?.res?.statusCode).toBe(200);
  });

  it('adds the request id to logs written inside a service', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/probe')
      .set('X-Request-Id', 'client-req-12345')
      .expect(200);
    const line = lines.find((l) => l.msg === 'hello from service');
    expect(line?.reqId).toBe('client-req-12345');
  });

  it('never logs the Authorization header value', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/probe')
      .set('Authorization', 'Bearer secret-token-xyz')
      .expect(200);
    expect(JSON.stringify(lines)).not.toContain('secret-token-xyz');
  });
});
