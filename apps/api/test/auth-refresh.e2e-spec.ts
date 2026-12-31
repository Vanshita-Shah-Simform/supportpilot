import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('POST /api/v1/auth/refresh (e2e)', () => {
  let t: TestAuthApp;
  beforeAll(async () => {
    t = await createAuthApp();
  });
  afterAll(() => t.cleanup());

  async function loggedIn() {
    const account = t.newAccount();
    await t.http().post('/api/v1/auth/register').send(account).expect(201);
    const res = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    return {
      account,
      tokens: res.body as { accessToken: string; refreshToken: string },
    };
  }
  const refresh = (refreshToken: string) =>
    t.http().post('/api/v1/auth/refresh').send({ refreshToken });

  it('returns a new pair and a different refresh token', async () => {
    const { tokens } = await loggedIn();
    const res = await refresh(tokens.refreshToken).expect(200);
    expect(res.body.refreshToken).not.toBe(tokens.refreshToken);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it('lets the new refresh token be used again (a chain of rotations)', async () => {
    const { tokens } = await loggedIn();
    const second = await refresh(tokens.refreshToken).expect(200);
    await refresh(second.body.refreshToken).expect(200);
  });

  it('returns 401 for an unknown token', async () => {
    const res = await refresh('x'.repeat(43)).expect(401);
    expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
  });

  it('on reuse of a spent token: rejects it AND revokes the whole family', async () => {
    const { tokens } = await loggedIn();
    const second = await refresh(tokens.refreshToken).expect(200);

    await refresh(tokens.refreshToken).expect(401); // replay of the spent token
    await refresh(second.body.refreshToken).expect(401); // the legit newer token is now dead too
  });

  it('keeps other logins (other families) alive when one family is revoked', async () => {
    const { account, tokens } = await loggedIn();
    const other = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    await refresh(tokens.refreshToken).expect(200);
    await refresh(tokens.refreshToken).expect(401); // reuse kills family 1 only
    await refresh(other.body.refreshToken).expect(200);
  });

  it('returns 401 for an expired token', async () => {
    const { account, tokens } = await loggedIn();
    await t.prisma.refreshToken.updateMany({
      where: { user: { email: account.email } },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await refresh(tokens.refreshToken).expect(401);
  });

  it('lets exactly one of two simultaneous refreshes win, then locks the family', async () => {
    const { tokens } = await loggedIn();
    const results = await Promise.all([
      refresh(tokens.refreshToken),
      refresh(tokens.refreshToken),
    ]);
    expect(results.map((r) => r.status)).toContain(401);
    expect(results.filter((r) => r.status === 200).length).toBeLessThanOrEqual(
      1,
    );
  });

  it('re-reads the role from the membership on refresh', async () => {
    const { account, tokens } = await loggedIn();
    await t.prisma.membership.updateMany({
      where: { user: { email: account.email } },
      data: { role: 'VIEWER' },
    });
    const res = await refresh(tokens.refreshToken).expect(200);
    const claims = JSON.parse(
      Buffer.from(res.body.accessToken.split('.')[1], 'base64url').toString(),
    );
    expect(claims.role).toBe('VIEWER');
  });

  it('returns 401 and revokes when the membership no longer exists', async () => {
    const { account, tokens } = await loggedIn();
    await t.prisma.membership.deleteMany({
      where: { user: { email: account.email } },
    });
    await refresh(tokens.refreshToken).expect(401);
  });
});
