import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

describe('Notes API (e2e)', () => {
  let t: TestAuthApp;
  beforeAll(async () => {
    t = await createAuthApp();
  });
  afterAll(() => t.cleanup());

  /** New tenant whose single member has `role`; returns a bearer token and the tenant id. */
  async function member(
    role: 'OWNER' | 'ADMIN' | 'AGENT' | 'VIEWER' = 'OWNER',
  ) {
    const account = t.newAccount();
    const reg = await t
      .http()
      .post('/api/v1/auth/register')
      .send(account)
      .expect(201);
    await t.prisma.membership.updateMany({
      where: { user: { email: account.email } },
      data: { role },
    });
    const login = await t
      .http()
      .post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    const auth = { Authorization: `Bearer ${login.body.accessToken}` };
    return {
      auth,
      tenantId: reg.body.tenant.id as string,
      userId: reg.body.user.id as string,
    };
  }
  const create = (auth: Record<string, string>, title = 'hello') =>
    t.http().post('/api/v1/notes').set(auth).send({ title, body: 'world' });

  it('creates a note stamped with the caller as author, without leaking tenantId', async () => {
    const { auth, userId } = await member('AGENT');
    const res = await create(auth).expect(201);
    expect(res.body).toMatchObject({
      title: 'hello',
      body: 'world',
      createdBy: userId,
    });
    expect(res.body).not.toHaveProperty('tenantId');
    const fetched = await t
      .http()
      .get(`/api/v1/notes/${res.body.id}`)
      .set(auth)
      .expect(200);
    expect(fetched.body.id).toBe(res.body.id);
  });

  it('ignores a tenantId smuggled into the body', async () => {
    const a = await member();
    const b = await member();
    const res = await t
      .http()
      .post('/api/v1/notes')
      .set(a.auth)
      .send({ title: 'x', body: 'y', tenantId: b.tenantId })
      .expect(201);
    await t.http().get(`/api/v1/notes/${res.body.id}`).set(a.auth).expect(200);
    await t.http().get(`/api/v1/notes/${res.body.id}`).set(b.auth).expect(404);
  });

  it('forbids a VIEWER from creating (403) but lets them read', async () => {
    const { auth } = await member('VIEWER');
    await create(auth).expect(403);
    await t.http().get('/api/v1/notes').set(auth).expect(200);
  });

  it('only an ADMIN or above can delete', async () => {
    const agent = await member('AGENT');
    const note = await create(agent.auth).expect(201);
    await t
      .http()
      .delete(`/api/v1/notes/${note.body.id}`)
      .set(agent.auth)
      .expect(403);

    const admin = await member('ADMIN');
    const mine = await create(admin.auth).expect(201);
    await t
      .http()
      .delete(`/api/v1/notes/${mine.body.id}`)
      .set(admin.auth)
      .expect(204);
    await t
      .http()
      .get(`/api/v1/notes/${mine.body.id}`)
      .set(admin.auth)
      .expect(404);
  });

  it('validates input and ids (400)', async () => {
    const { auth } = await member();
    await t
      .http()
      .post('/api/v1/notes')
      .set(auth)
      .send({ title: '', body: 'x' })
      .expect(400);
    await t.http().get('/api/v1/notes/not-a-uuid').set(auth).expect(400);
    await t.http().get('/api/v1/notes?limit=101').set(auth).expect(400);
  });

  it('paginates with a cursor, newest first, without repeats', async () => {
    const { auth } = await member();
    for (const title of ['n1', 'n2', 'n3'])
      await create(auth, title).expect(201);

    const first = await t
      .http()
      .get('/api/v1/notes?limit=2')
      .set(auth)
      .expect(200);
    expect(first.body.data.map((n: { title: string }) => n.title)).toEqual([
      'n3',
      'n2',
    ]);
    expect(first.body.nextCursor).toEqual(expect.any(String));

    const second = await t
      .http()
      .get(`/api/v1/notes?limit=2&cursor=${first.body.nextCursor}`)
      .set(auth)
      .expect(200);
    expect(second.body.data.map((n: { title: string }) => n.title)).toEqual([
      'n1',
    ]);
    expect(second.body.nextCursor).toBeNull();
  });

  it('returns 401 without a token', () =>
    t.http().get('/api/v1/notes').expect(401));
});
