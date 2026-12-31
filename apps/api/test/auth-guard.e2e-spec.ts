import { Controller, Get, type INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { Public } from '../src/modules/auth/public.decorator.js';

// Test-only routes: one protected by default, one explicitly public.
@Controller('guard-probe')
class GuardProbeController {
  @Get('private')
  privateRoute() {
    return { ok: true };
  }

  @Public()
  @Get('open')
  openRoute() {
    return { ok: true };
  }
}

const SECRET = 'test-only-secret-0123456789abcdef0123456789'; // same as vitest.config.e2e.ts
const claims = { sub: 'u1', tid: 't1', role: 'AGENT' };

describe('JwtAuthGuard (e2e)', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  const get = (path: string, token?: string) => {
    const req = request(app.getHttpServer()).get(path);
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [GuardProbeController],
    }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    jwt = app.get(JwtService);
  });
  afterAll(() => app.close());

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const res = await get('/api/v1/guard-probe/private').expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 200 with a valid access token', async () => {
    const token = await jwt.signAsync(claims);
    await get('/api/v1/guard-probe/private', token).expect(200);
  });

  it('returns 401 for a garbage token', () =>
    get('/api/v1/guard-probe/private', 'not.a.jwt').expect(401));

  it('returns 401 for an expired token', async () => {
    const token = await jwt.signAsync(claims, { expiresIn: -10 });
    await get('/api/v1/guard-probe/private', token).expect(401);
  });

  it('returns 401 for a token signed with another secret', async () => {
    const token = await new JwtService({
      secret: 'another-secret-another-secret-123456',
    }).signAsync(claims);
    await get('/api/v1/guard-probe/private', token).expect(401);
  });

  it('returns 401 for an unsigned (alg none) token', async () => {
    const b64 = (o: object) =>
      Buffer.from(JSON.stringify(o)).toString('base64url');
    const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ ...claims, exp: 9999999999 })}.`;
    await get('/api/v1/guard-probe/private', none).expect(401);
  });

  it('returns 401 for a token signed with a different HS algorithm (HS512)', async () => {
    const token = await new JwtService({ secret: SECRET }).signAsync(claims, {
      algorithm: 'HS512',
    });
    await get('/api/v1/guard-probe/private', token).expect(401);
  });

  it('returns 401 when the claims have the wrong shape (unknown role)', async () => {
    const token = await jwt.signAsync({ ...claims, role: 'SUPERADMIN' });
    await get('/api/v1/guard-probe/private', token).expect(401);
  });

  it('returns 401 for a non-Bearer Authorization scheme', async () => {
    const token = await jwt.signAsync(claims);
    await request(app.getHttpServer())
      .get('/api/v1/guard-probe/private')
      .set('Authorization', `Basic ${token}`)
      .expect(401);
  });

  it('lets @Public routes through without a token', () =>
    get('/api/v1/guard-probe/open').expect(200));

  it('keeps /health public', () => get('/health').expect(200));
});
