import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('POST /api/v1/auth/register (e2e)', () => {
  let t: TestAuthApp;
  beforeAll(async () => {
    t = await createAuthApp();
  });
  afterAll(() => t.cleanup());

  it('creates tenant, user and OWNER membership, and never returns the hash', async () => {
    const account = t.newAccount();
    const res = await t
      .http()
      .post('/api/v1/auth/register')
      .send(account)
      .expect(201);

    expect(res.body.tenant.slug).toBe(account.tenantSlug);
    expect(res.body.user.email).toBe(account.email);
    expect(JSON.stringify(res.body)).not.toMatch(/password|argon2/i);

    const membership = await t.prisma.membership.findFirstOrThrow({
      where: { tenantId: res.body.tenant.id, userId: res.body.user.id },
    });
    expect(membership.role).toBe('OWNER');
  });

  it('stores an argon2id hash, not the password', async () => {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    const user = await t.prisma.user.findUniqueOrThrow({
      where: { email: account.email },
    });
    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
  });

  it('returns 409 EMAIL_TAKEN for a duplicate email (case-insensitive)', async () => {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    const again = { ...t.newAccount(), email: account.email.toUpperCase() };
    const res = await t
      .http()
      .post('/api/v1/auth/register')
      .send(again)
      .expect(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('returns 409 TENANT_SLUG_TAKEN for a duplicate slug', async () => {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    const again = { ...t.newAccount(), tenantSlug: account.tenantSlug };
    const res = await t
      .http()
      .post('/api/v1/auth/register')
      .send(again)
      .expect(409);
    expect(res.body.error.code).toBe('TENANT_SLUG_TAKEN');
  });

  it('returns 400 for a short password', async () => {
    const res = await t
      .http()
      .post('/api/v1/auth/register')
      .send({ ...t.newAccount(), password: 'short' })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('lets exactly one of two simultaneous sign-ups for the same slug win', async () => {
    const a = t.newAccount();
    const b = { ...t.newAccount(), tenantSlug: a.tenantSlug };
    const results = await Promise.all([
      t.http().post('/api/v1/auth/register').send(a),
      t.http().post('/api/v1/auth/register').send(b),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});
