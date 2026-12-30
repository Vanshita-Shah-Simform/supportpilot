import { Body, Controller, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { setupApp } from '../src/app.setup.js';
import { setupSwagger } from '../src/swagger.setup.js';

const schema = z.object({ title: z.string().min(1) });

@Controller('probe-items')
class ProbeController {
  @Post()
  create(@Body({ schema }) body: z.infer<typeof schema>) {
    return body;
  }
}

describe('Swagger (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProbeController],
    }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    setupSwagger(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('serves the OpenAPI document with the API title', async () => {
    const res = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    expect(res.body.info.title).toBe('SupportPilot API');
  });

  it('describes Zod request bodies from the schema', async () => {
    const res = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    const body =
      res.body.paths['/api/v1/probe-items'].post.requestBody.content[
        'application/json'
      ];
    expect(JSON.stringify(body.schema)).toContain('title');
  });

  it('serves the interactive UI at /docs', () =>
    request(app.getHttpServer()).get('/docs').expect(200));
});
