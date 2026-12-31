import { Controller, Get, Query, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { TenantContext } from '../src/common/tenancy/tenant-context.js';
import { Public } from '../src/modules/auth/public.decorator.js';
import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

// Test-only: reads the tenant from the context AFTER an await, like a real service would.
@Controller('ctx-probe')
class ContextProbeController {
  constructor(private readonly ctx: TenantContext) {}

  @Get()
  async slow(@Query('delay') delay: string) {
    await new Promise((resolve) => setTimeout(resolve, Number(delay)));
    return { tenantId: this.ctx.requireTenantId() };
  }

  @Public()
  @Get('open')
  open() {
    return { context: this.ctx.get() ?? null };
  }
}

describe('TenantContext through real requests (e2e)', () => {
  let t: TestAuthApp;
  let probe: INestApplication<App>;

  beforeAll(async () => {
    t = await createAuthApp();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ContextProbeController],
    }).compile();
    probe = moduleRef.createNestApplication();
    setupApp(probe);
    await probe.init();
  });
  afterAll(async () => {
    await probe.close();
    await t.cleanup();
  });

  async function tenant() {
    const account = t.newAccount();
    const reg = await t
      .http()
      .post('/api/v1/auth/register')
      .send(account)
      .expect(201);
    const login = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    return {
      token: login.body.accessToken as string,
      id: reg.body.tenant.id as string,
    };
  }
  const get = (path: string, token?: string) => {
    const req = request(probe.getHttpServer()).get(path);
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  };

  it('keeps overlapping requests from different tenants apart', async () => {
    const [a, b] = await Promise.all([tenant(), tenant()]);
    const [resA, resB] = await Promise.all([
      get('/api/v1/ctx-probe?delay=120', a.token),
      get('/api/v1/ctx-probe?delay=10', b.token),
    ]);
    expect(resA.body.tenantId).toBe(a.id);
    expect(resB.body.tenantId).toBe(b.id);
  });

  it('has no context on a public route', async () => {
    const res = await get('/api/v1/ctx-probe/open').expect(200);
    expect(res.body.context).toBeNull();
  });
});
