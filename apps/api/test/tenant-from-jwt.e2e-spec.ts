import {
  Body,
  Controller,
  Post,
  Query,
  type INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { TenantId } from '../src/common/tenancy/tenant-id.decorator.js';
import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

const bodySchema = z.object({ title: z.string() });

// Test-only route that (wrongly) invites a tenantId from every source.
@Controller('tenant-probe')
class TenantProbeController {
  @Post()
  echo(
    @TenantId() tenantId: string,
    @Body({ schema: bodySchema }) body: unknown,
    @Query() query: unknown,
  ) {
    return { tenantId, body, query };
  }
}

describe('Tenant comes from the JWT only (e2e)', () => {
  let t: TestAuthApp;
  let probe: INestApplication<App>;

  beforeAll(async () => {
    t = await createAuthApp();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [TenantProbeController],
    }).compile();
    probe = moduleRef.createNestApplication();
    setupApp(probe);
    await probe.init();
  });
  afterAll(async () => {
    await probe.close();
    await t.cleanup();
  });

  async function login() {
    const account = t.newAccount();
    const reg = await t
      .http()
      .post('/api/v1/auth/register')
      .send(account)
      .expect(201);
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    return {
      token: res.body.accessToken as string,
      tenantId: reg.body.tenant.id as string,
    };
  }

  it('uses the token tenant and ignores a tenantId in body and query', async () => {
    const { token, tenantId } = await login();
    const res = await request(probe.getHttpServer())
      .post('/api/v1/tenant-probe?tenantId=evil-query')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'x', tenantId: 'evil-body' })
      .expect(201);

    expect(res.body.tenantId).toBe(tenantId);
    expect(res.body.body).toEqual({ title: 'x' }); // schema strips the unknown tenantId
  });

  it('returns 401 without a token (no anonymous tenant)', () =>
    request(probe.getHttpServer())
      .post('/api/v1/tenant-probe')
      .send({ title: 'x' })
      .expect(401));
});
