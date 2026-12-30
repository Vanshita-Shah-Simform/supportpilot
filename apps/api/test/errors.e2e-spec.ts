import { Body, Controller, Get, NotFoundException, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { setupApp } from '../src/app.setup.js';
import { AppException } from '../src/common/errors/app-exception.js';

const schema = z.strictObject({ title: z.string().min(1) });

@Controller('boom')
class BoomController {
  @Get('missing')
  missing() {
    throw new NotFoundException('Thing not found');
  }

  @Get('domain')
  domain() {
    throw new AppException('DOC_TOO_LARGE', 'File is too large', 422);
  }

  @Get('crash')
  crash() {
    throw new Error('secret internals');
  }

  @Post()
  create(@Body({ schema }) body: z.infer<typeof schema>) {
    return body;
  }
}

describe('Error shape (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [BoomController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useLogger(false);
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns the standard shape for a 404', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/boom/missing')
      .expect(404);
    expect(res.body.error).toMatchObject({
      code: 'NOT_FOUND',
      message: 'Thing not found',
      details: [],
    });
  });

  it('returns the code of a domain exception', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/boom/domain')
      .expect(422);
    expect(res.body.error.code).toBe('DOC_TOO_LARGE');
  });

  it('returns validation details as an array', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/boom')
      .send({})
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  it('returns a generic 500 without leaking internals', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/boom/crash')
      .expect(500);
    expect(res.body.error).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });

  it('returns the standard shape for an unknown route', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/nope')
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
