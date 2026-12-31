import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('POST /api/v1/auth/logout (e2e)', () => {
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
    return { account, refreshToken: res.body.refreshToken as string };
  }
  const post = (path: string, refreshToken: string) =>
    t.http().post(`/api/v1/auth/${path}`).send({ refreshToken });

  it('returns 204 and the refresh token stops working', async () => {
    const { refreshToken } = await loggedIn();
    await post('logout', refreshToken).expect(204);
    await post('refresh', refreshToken).expect(401);
  });

  it('also kills tokens minted by earlier rotations of the same login', async () => {
    const { refreshToken } = await loggedIn();
    const rotated = await post('refresh', refreshToken).expect(200);
    await post('logout', rotated.body.refreshToken).expect(204);
    await post('refresh', rotated.body.refreshToken).expect(401);
  });

  it('only ends that login, not the same user logged in elsewhere', async () => {
    const { account, refreshToken } = await loggedIn();
    const other = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    await post('logout', refreshToken).expect(204);
    await post('refresh', other.body.refreshToken).expect(200);
  });

  it('is idempotent and does not reveal whether a token existed', async () => {
    const { refreshToken } = await loggedIn();
    await post('logout', refreshToken).expect(204);
    await post('logout', refreshToken).expect(204);
    await post('logout', 'y'.repeat(43)).expect(204);
  });
});
