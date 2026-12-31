import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { Roles } from '../src/common/rbac/roles.decorator.js';
import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

// Test-only routes: one open to any member, one admin-only, plus a class-level @Roles case.
@Controller('rbac-probe')
class RbacProbeController {
  @Get('any')
  any() {
    return { ok: true };
  }

  @Roles('ADMIN')
  @Get('admin')
  admin() {
    return { ok: true };
  }
}

@Roles('OWNER')
@Controller('rbac-owner-probe')
class OwnerOnlyController {
  @Get()
  get() {
    return { ok: true };
  }
}

describe('RBAC (e2e)', () => {
  let t: TestAuthApp;
  let probe: INestApplication<App>;

  beforeAll(async () => {
    t = await createAuthApp();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [RbacProbeController, OwnerOnlyController],
    }).compile();
    probe = moduleRef.createNestApplication();
    setupApp(probe);
    await probe.init();
  });
  afterAll(async () => {
    await probe.close();
    await t.cleanup();
  });

  /** Registers an owner, then logs in after setting their role directly in the DB. */
  async function tokenFor(role: 'OWNER' | 'ADMIN' | 'AGENT' | 'VIEWER') {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    await t.prisma.membership.updateMany({
      where: { user: { email: account.email } },
      data: { role },
    });
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    return res.body.accessToken as string;
  }
  const get = (path: string, token: string) =>
    request(probe.getHttpServer())
      .get(path)
      .set('Authorization', `Bearer ${token}`);

  it('lets a VIEWER use a route with no @Roles', async () => {
    await get('/api/v1/rbac-probe/any', await tokenFor('VIEWER')).expect(200);
  });

  it.each([
    ['VIEWER', 403],
    ['AGENT', 403],
    ['ADMIN', 200],
    ['OWNER', 200],
  ] as const)('@Roles(ADMIN): %s gets %i', async (role, status) => {
    await get('/api/v1/rbac-probe/admin', await tokenFor(role)).expect(status);
  });

  it('returns the standard FORBIDDEN error body', async () => {
    const res = await get(
      '/api/v1/rbac-probe/admin',
      await tokenFor('AGENT'),
    ).expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(res.body.error.message).toMatch(/ADMIN/);
  });

  it('applies a class-level @Roles(OWNER) to every route in it', async () => {
    await get('/api/v1/rbac-owner-probe', await tokenFor('ADMIN')).expect(403);
    await get('/api/v1/rbac-owner-probe', await tokenFor('OWNER')).expect(200);
  });

  it('returns 401, not 403, when there is no token', () =>
    request(probe.getHttpServer()).get('/api/v1/rbac-probe/admin').expect(401));
});
