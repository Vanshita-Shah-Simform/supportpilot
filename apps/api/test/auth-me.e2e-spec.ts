import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('GET /api/v1/auth/me (e2e)', () => {
  let t: TestAuthApp;
  beforeAll(async () => {
    t = await createAuthApp();
  });
  afterAll(() => t.cleanup());

  it('returns the identity from the token: register -> login -> me', async () => {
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

    const me = await t
      .http()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body).toEqual({
      userId: reg.body.user.id,
      tenantId: reg.body.tenant.id,
      role: 'OWNER',
    });
  });

  it('returns 401 without a token', () =>
    t.http().get('/api/v1/auth/me').expect(401));
});
