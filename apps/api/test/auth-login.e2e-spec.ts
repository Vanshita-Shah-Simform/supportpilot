import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('POST /api/v1/auth/login (e2e)', () => {
  let t: TestAuthApp;
  beforeAll(async () => {
    t = await createAuthApp();
  });
  afterAll(() => t.cleanup());

  async function registered() {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    return account;
  }

  it('returns an access JWT carrying sub, tenant and role, plus a refresh token', async () => {
    const account = await registered();
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);

    expect(res.body.expiresIn).toBe(900);
    expect(res.body.refreshToken.length).toBeGreaterThanOrEqual(40);
    const claims = JSON.parse(
      Buffer.from(res.body.accessToken.split('.')[1], 'base64url').toString(),
    );
    expect(claims.role).toBe('OWNER');
    expect(claims.exp - claims.iat).toBe(900);
    expect(claims).toHaveProperty('sub');
    expect(claims).toHaveProperty('tid');
  });

  it('stores only a hash of the refresh token', async () => {
    const account = await registered();
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send(account)
      .expect(200);
    const rows = await t.prisma.refreshToken.findMany({
      where: { user: { email: account.email } },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.tokenHash).not.toBe(res.body.refreshToken);
  });

  it('is case-insensitive on the email', async () => {
    const account = await registered();
    await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email.toUpperCase(), password: account.password })
      .expect(200);
  });

  it('returns the same 401 for a wrong password and an unknown email', async () => {
    const account = await registered();
    const wrong = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: 'definitely-wrong' })
      .expect(401);
    const unknown = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@auth-test.local', password: 'whatever-long-pass' })
      .expect(401);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknown.body.error).toEqual({
      ...wrong.body.error,
      requestId: unknown.body.error.requestId,
    });
  });

  it('requires tenantSlug when the user belongs to several tenants', async () => {
    const account = await registered();
    const second = await t.prisma.tenant.create({
      data: { name: 'Second', slug: `${account.tenantSlug}-b` },
    });
    const user = await t.prisma.user.findUniqueOrThrow({
      where: { email: account.email },
    });
    await t.prisma.membership.create({
      data: { tenantId: second.id, userId: user.id, role: 'AGENT' },
    });

    const credentials = { email: account.email, password: account.password };
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send(credentials)
      .expect(422);
    expect(res.body.error.code).toBe('TENANT_REQUIRED');
    expect(res.body.error.details.sort()).toEqual(
      [account.tenantSlug, second.slug].sort(),
    );

    const picked = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ ...credentials, tenantSlug: second.slug })
      .expect(200);
    const claims = JSON.parse(
      Buffer.from(
        picked.body.accessToken.split('.')[1],
        'base64url',
      ).toString(),
    );
    expect(claims.role).toBe('AGENT');
  });

  it('returns 401 when tenantSlug is not one the user belongs to', async () => {
    const account = await registered();
    await t
      .http()
      .post('/api/v1/auth/login')
      .send({ ...account, tenantSlug: 'some-other-tenant' })
      .expect(401);
  });
});
