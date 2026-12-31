import type { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.schema.js';
import type { PrismaService } from '../../infra/prisma/prisma.service.js';
import { hashToken, RefreshTokenService } from './refresh-token.service.js';

const future = () => new Date(Date.now() + 60_000);
const row = (over: Record<string, unknown> = {}) => ({
  id: 'r1',
  familyId: 'f1',
  userId: 'u1',
  tenantId: 't1',
  expiresAt: future(),
  usedAt: null,
  revokedAt: null,
  ...over,
});

function setup(found: unknown, claimCount = 1) {
  const refreshToken = {
    findUnique: vi.fn().mockResolvedValue(found),
    updateMany: vi.fn().mockResolvedValue({ count: claimCount }),
    create: vi.fn().mockResolvedValue({}),
  };
  const config = { get: () => 3600 } as unknown as ConfigService<Env, true>;
  const service = new RefreshTokenService(
    { refreshToken } as unknown as PrismaService,
    config,
  );
  return { service, refreshToken };
}
const revokedFamily = (m: ReturnType<typeof setup>['refreshToken']) =>
  m.updateMany.mock.calls.some(
    ([arg]) => arg.where.familyId === 'f1' && arg.data.revokedAt,
  );

describe('RefreshTokenService', () => {
  it('issue() stores only the SHA-256 hash and a future expiry', async () => {
    const { service, refreshToken } = setup(null);
    const raw = await service.issue('u1', 't1', 'f1');
    const data = refreshToken.create.mock.calls[0]?.[0].data;
    expect(data.tokenHash).toBe(hashToken(raw));
    expect(data.tokenHash).not.toBe(raw);
    expect(data.familyId).toBe('f1');
    expect(data.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('rotate() rejects an unknown token', async () => {
    await expect(setup(null).service.rotate('nope')).rejects.toMatchObject({
      code: 'INVALID_REFRESH_TOKEN',
    });
  });

  it('rotate() rejects an expired token', async () => {
    const { service } = setup(row({ expiresAt: new Date(Date.now() - 1) }));
    await expect(service.rotate('t')).rejects.toMatchObject({
      code: 'INVALID_REFRESH_TOKEN',
    });
  });

  it('rotate() rejects an already revoked token without touching the DB again', async () => {
    const { service, refreshToken } = setup(row({ revokedAt: new Date() }));
    await expect(service.rotate('t')).rejects.toMatchObject({
      code: 'INVALID_REFRESH_TOKEN',
    });
    expect(refreshToken.updateMany).not.toHaveBeenCalled();
  });

  it('rotate() on a spent token revokes the whole family', async () => {
    const { service, refreshToken } = setup(row({ usedAt: new Date() }));
    await expect(service.rotate('t')).rejects.toMatchObject({
      code: 'INVALID_REFRESH_TOKEN',
    });
    expect(revokedFamily(refreshToken)).toBe(true);
  });

  it('rotate() revokes the family when it loses the atomic claim (concurrent use)', async () => {
    const { service, refreshToken } = setup(row(), 0);
    await expect(service.rotate('t')).rejects.toMatchObject({
      code: 'INVALID_REFRESH_TOKEN',
    });
    expect(revokedFamily(refreshToken)).toBe(true);
  });

  it('rotate() on a fresh token marks it used and returns its owner', async () => {
    const { service, refreshToken } = setup(row());
    expect(await service.rotate('t')).toEqual({
      userId: 'u1',
      tenantId: 't1',
      familyId: 'f1',
    });
    expect(
      refreshToken.updateMany.mock.calls[0]?.[0].data.usedAt,
    ).toBeInstanceOf(Date);
  });

  it('revokeByToken() ignores unknown tokens', async () => {
    const { service, refreshToken } = setup(null);
    await service.revokeByToken('nope');
    expect(refreshToken.updateMany).not.toHaveBeenCalled();
  });
});
