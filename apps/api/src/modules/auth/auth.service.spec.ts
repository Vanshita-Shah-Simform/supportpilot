import type { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { hashPassword } from './password.util.js';
import type { RefreshTokenService } from './refresh-token.service.js';
import type { TokenService } from './token.service.js';

const membership = (slug: string, role = 'OWNER') => ({
  tenantId: `t-${slug}`,
  role,
  tenant: { id: `t-${slug}`, slug },
});

async function setup(memberships = [membership('acme')], found = true) {
  const user = found
    ? {
        id: 'u1',
        email: 'a@b.co',
        passwordHash: await hashPassword('right-password-1'),
        memberships,
      }
    : null;
  const prisma = {
    user: { findUnique: vi.fn().mockResolvedValue(user) },
    membership: { findUnique: vi.fn() },
  };
  const tokens = {
    signAccessToken: vi.fn().mockResolvedValue('jwt'),
    accessTtlSeconds: 900,
  };
  const refreshTokens = {
    issue: vi.fn().mockResolvedValue('refresh-raw'),
    rotate: vi.fn(),
    revokeFamily: vi.fn(),
    revokeByToken: vi.fn(),
  };
  const service = new AuthService(
    prisma as unknown as PrismaService,
    tokens as unknown as TokenService,
    refreshTokens as unknown as RefreshTokenService,
  );
  return { service, prisma, tokens, refreshTokens };
}
const creds = { email: 'a@b.co', password: 'right-password-1' };

describe('AuthService.login', () => {
  it('issues access + refresh tokens for the only tenant, with the membership role', async () => {
    const { service, tokens, refreshTokens } = await setup([
      membership('acme', 'AGENT'),
    ]);
    const pair = await service.login(creds);
    expect(pair).toEqual({
      accessToken: 'jwt',
      refreshToken: 'refresh-raw',
      expiresIn: 900,
    });
    expect(tokens.signAccessToken).toHaveBeenCalledWith({
      userId: 'u1',
      tenantId: 't-acme',
      role: 'AGENT',
    });
    expect(refreshTokens.issue).toHaveBeenCalledWith('u1', 't-acme', undefined);
  });

  it('rejects a wrong password with INVALID_CREDENTIALS', async () => {
    const { service } = await setup();
    await expect(
      service.login({ ...creds, password: 'wrong-password-1' }),
    ).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('rejects an unknown email with the same error', async () => {
    const { service } = await setup([], false);
    await expect(service.login(creds)).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('asks for tenantSlug (422) when there are several tenants', async () => {
    const { service } = await setup([membership('acme'), membership('beta')]);
    await expect(service.login(creds)).rejects.toMatchObject({
      code: 'TENANT_REQUIRED',
      details: ['acme', 'beta'],
    });
  });

  it('uses the chosen tenant when tenantSlug is given', async () => {
    const { service, tokens } = await setup([
      membership('acme'),
      membership('beta', 'VIEWER'),
    ]);
    await service.login({ ...creds, tenantSlug: 'beta' });
    expect(tokens.signAccessToken).toHaveBeenCalledWith({
      userId: 'u1',
      tenantId: 't-beta',
      role: 'VIEWER',
    });
  });

  it('rejects when the user has no membership at all', async () => {
    const { service } = await setup([]);
    await expect(service.login(creds)).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
  });
});

describe('AuthService.refresh', () => {
  it('keeps the family and takes the role from the current membership', async () => {
    const { service, prisma, tokens, refreshTokens } = await setup();
    refreshTokens.rotate.mockResolvedValue({
      userId: 'u1',
      tenantId: 't1',
      familyId: 'f1',
    });
    prisma.membership.findUnique.mockResolvedValue({ role: 'VIEWER' });
    await service.refresh({ refreshToken: 'old' });
    expect(tokens.signAccessToken).toHaveBeenCalledWith({
      userId: 'u1',
      tenantId: 't1',
      role: 'VIEWER',
    });
    expect(refreshTokens.issue).toHaveBeenCalledWith('u1', 't1', 'f1');
  });

  it('revokes the family when the membership is gone', async () => {
    const { service, prisma, refreshTokens } = await setup();
    refreshTokens.rotate.mockResolvedValue({
      userId: 'u1',
      tenantId: 't1',
      familyId: 'f1',
    });
    prisma.membership.findUnique.mockResolvedValue(null);
    await expect(
      service.refresh({ refreshToken: 'old' }),
    ).rejects.toMatchObject({ code: 'INVALID_REFRESH_TOKEN' });
    expect(refreshTokens.revokeFamily).toHaveBeenCalledWith('f1');
  });
});

describe('AuthService.logout', () => {
  it('delegates to revokeByToken', async () => {
    const { service, refreshTokens } = await setup();
    await service.logout({ refreshToken: 'tok' });
    expect(refreshTokens.revokeByToken).toHaveBeenCalledWith('tok');
  });
});
