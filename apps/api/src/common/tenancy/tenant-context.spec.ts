import { TenantContext } from './tenant-context.js';

const user = (tenantId: string) => ({
  userId: `u-${tenantId}`,
  tenantId,
  role: 'AGENT' as const,
});
const tick = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('TenantContext', () => {
  it('is empty outside run()', () => {
    expect(new TenantContext().get()).toBeUndefined();
  });

  it('exposes the user inside run(), including after awaits', async () => {
    const ctx = new TenantContext();
    const seen = await ctx.run(user('a'), async () => {
      await tick(5);
      return ctx.get()?.tenantId;
    });
    expect(seen).toBe('a');
  });

  it('keeps concurrent runs isolated from each other', async () => {
    const ctx = new TenantContext();
    const job = (tenant: string, delay: number) =>
      ctx.run(user(tenant), async () => {
        await tick(delay);
        return ctx.requireTenantId();
      });
    expect(
      await Promise.all([job('a', 20), job('b', 1), job('c', 10)]),
    ).toEqual(['a', 'b', 'c']);
  });

  it('does not leak after run() finishes', async () => {
    const ctx = new TenantContext();
    await ctx.run(user('a'), async () => tick(1));
    expect(ctx.get()).toBeUndefined();
  });

  it('requireTenantId() throws when there is no context', () => {
    expect(() => new TenantContext().requireTenantId()).toThrowError(
      /No tenant context/,
    );
  });
});
