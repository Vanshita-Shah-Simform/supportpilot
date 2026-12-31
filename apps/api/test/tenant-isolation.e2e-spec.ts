import { TenantPrismaService } from '../src/infra/prisma/tenant-prisma.service.js';
import { createAuthApp, type TestAuthApp } from './support/auth-app.js';

/**
 * Mandatory cross-tenant test (testing.md). Two layers:
 *  1. API: tenant B can never see or change tenant A's notes.
 *  2. Database: even with application code bypassed, Postgres RLS blocks it for the app role.
 */
describe('Cross-tenant isolation (e2e)', () => {
  let t: TestAuthApp;
  let a: Tenant;
  let b: Tenant;

  interface Tenant {
    auth: Record<string, string>;
    tenantId: string;
    noteIds: string[];
  }

  async function tenantWithNotes(count: number): Promise<Tenant> {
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
    const auth = { Authorization: `Bearer ${login.body.accessToken}` };
    const noteIds: string[] = [];
    for (let i = 0; i < count; i++) {
      const note = await t
        .http()
        .post('/api/v1/notes')
        .set(auth)
        .send({ title: `n${i}`, body: 'secret' })
        .expect(201);
      noteIds.push(note.body.id);
    }
    return { auth, tenantId: reg.body.tenant.id, noteIds };
  }

  /** Runs a statement as the app role with `app.tenant_id` set, in one transaction (what the extension does). */
  const asTenant = <T>(
    tenantId: string,
    run: (tx: TestAuthApp['prisma']) => Promise<T>,
  ) =>
    t.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
      return run(tx as TestAuthApp['prisma']);
    });

  beforeAll(async () => {
    t = await createAuthApp();
    a = await tenantWithNotes(2);
    b = await tenantWithNotes(1);
  });
  afterAll(() => t.cleanup());

  describe('through the API', () => {
    it('each tenant lists only its own notes', async () => {
      const listA = await t.http().get('/api/v1/notes').set(a.auth).expect(200);
      const listB = await t.http().get('/api/v1/notes').set(b.auth).expect(200);
      expect(listA.body.data.map((n: { id: string }) => n.id).sort()).toEqual(
        [...a.noteIds].sort(),
      );
      expect(listB.body.data.map((n: { id: string }) => n.id)).toEqual(
        b.noteIds,
      );
    });

    it("B cannot read A's note by id (404, indistinguishable from not existing)", async () => {
      await t
        .http()
        .get(`/api/v1/notes/${a.noteIds[0]}`)
        .set(b.auth)
        .expect(404);
    });

    it("B cannot delete A's note, and it is still there afterwards", async () => {
      const admin = await t.prisma.membership.updateMany({
        where: { tenantId: b.tenantId },
        data: { role: 'OWNER' },
      });
      expect(admin.count).toBe(1);
      await t
        .http()
        .delete(`/api/v1/notes/${a.noteIds[0]}`)
        .set(b.auth)
        .expect(404);
      await t
        .http()
        .get(`/api/v1/notes/${a.noteIds[0]}`)
        .set(a.auth)
        .expect(200);
    });
  });

  describe('at the database (RLS), bypassing application code', () => {
    it('connects as a role that RLS applies to', async () => {
      const [role] = await t.prisma.$queryRaw<
        { user: string; super: boolean; bypass: boolean }[]
      >`
        SELECT current_user AS user, rolsuper AS super, rolbypassrls AS bypass
        FROM pg_roles WHERE rolname = current_user`;
      expect(role).toEqual({
        user: 'supportpilot_app',
        super: false,
        bypass: false,
      });
    });

    it('has RLS enabled AND forced on notes, with a policy', async () => {
      const [table] = await t.prisma.$queryRaw<
        { rls: boolean; forced: boolean }[]
      >`
        SELECT relrowsecurity AS rls, relforcerowsecurity AS forced FROM pg_class WHERE relname = 'notes'`;
      expect(table).toEqual({ rls: true, forced: true });
      const [policies] = await t.prisma.$queryRaw<{ n: number }[]>`
        SELECT count(*)::int AS n FROM pg_policies WHERE tablename = 'notes'`;
      expect(policies?.n).toBeGreaterThanOrEqual(1);
    });

    it('fails closed: no tenant set means zero visible rows (notes do exist)', async () => {
      expect(await t.prisma.note.findMany()).toEqual([]);
    });

    it('an empty tenant setting also sees nothing', async () => {
      expect(await asTenant('', (tx) => tx.note.findMany())).toEqual([]);
    });

    it("with B's tenant set, A's rows are invisible even when asked for by id", async () => {
      const rows = await asTenant(b.tenantId, (tx) =>
        tx.note.findMany({ where: { id: { in: a.noteIds } } }),
      );
      expect(rows).toEqual([]);
    });

    it("with B's tenant set, an explicit WHERE tenant_id = A still returns nothing", async () => {
      const rows = await asTenant(b.tenantId, (tx) =>
        tx.note.findMany({ where: { tenantId: a.tenantId } }),
      );
      expect(rows).toEqual([]);
    });

    it("B cannot UPDATE or DELETE A's rows (0 affected), and they stay intact", async () => {
      const updated = await asTenant(b.tenantId, (tx) =>
        tx.note.updateMany({
          where: { id: a.noteIds[1] },
          data: { title: 'hacked' },
        }),
      );
      const deleted = await asTenant(b.tenantId, (tx) =>
        tx.note.deleteMany({ where: { id: a.noteIds[1] } }),
      );
      expect([updated.count, deleted.count]).toEqual([0, 0]);
      const mine = await asTenant(a.tenantId, (tx) =>
        tx.note.findUnique({ where: { id: a.noteIds[1] } }),
      );
      expect(mine?.title).toBe('n1');
    });

    it("B cannot INSERT a row into A's tenant (WITH CHECK rejects it)", async () => {
      const attempt = asTenant(b.tenantId, (tx) =>
        tx.note.create({
          data: {
            tenantId: a.tenantId,
            title: 'planted',
            body: 'x',
            createdBy: a.tenantId,
          },
        }),
      );
      await expect(attempt).rejects.toThrow(/row-level security/i);
    });

    it('cannot INSERT at all with no tenant set', async () => {
      const attempt = t.prisma.note.create({
        data: {
          tenantId: a.tenantId,
          title: 'x',
          body: 'x',
          createdBy: a.tenantId,
        },
      });
      await expect(attempt).rejects.toThrow(/row-level security/i);
    });
  });

  it('the tenant-aware client refuses to run outside an authenticated request', async () => {
    const tenantPrisma = t.app.get(TenantPrismaService);
    await expect(tenantPrisma.db.note.findMany()).rejects.toThrow(
      /No tenant context/,
    );
  });
});
