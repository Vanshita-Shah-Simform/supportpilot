import { Body, Controller, Post, Query, Get } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { setupApp } from '../src/app.setup.js';

const createSchema = z.strictObject({
  title: z.string().trim().min(1).max(10),
});
const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// Test-only controller: proves the global pipe is wired without any feature code.
@Controller('probe-items')
class ProbeController {
  @Post()
  create(@Body({ schema: createSchema }) body: z.infer<typeof createSchema>) {
    return body;
  }

  @Get()
  list(@Query({ schema: listSchema }) query: z.infer<typeof listSchema>) {
    return query;
  }
}

describe('Global validation pipe (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProbeController],
    }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('accepts a valid body and trims it', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/probe-items')
      .send({ title: '  hi  ' })
      .expect(201);
    expect(res.body).toEqual({ title: 'hi' });
  });

  it('returns 400 when a field is invalid', () =>
    request(app.getHttpServer())
      .post('/api/v1/probe-items')
      .send({ title: '' })
      .expect(400));

  it('returns 400 for unknown keys on a strict schema', () =>
    request(app.getHttpServer())
      .post('/api/v1/probe-items')
      .send({ title: 'ok', admin: true })
      .expect(400));

  it('coerces and defaults query params', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/probe-items?limit=5')
      .expect(200);
    expect(res.body).toEqual({ limit: 5 });
  });

  it('returns 400 when a query param is out of range', () =>
    request(app.getHttpServer())
      .get('/api/v1/probe-items?limit=1000')
      .expect(400));
});
