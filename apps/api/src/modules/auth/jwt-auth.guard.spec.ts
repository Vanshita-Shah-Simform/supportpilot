import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type { TokenService } from './token.service.js';

const user = { userId: 'u1', tenantId: 't1', role: 'VIEWER' as const };

function setup(opts: { isPublic?: boolean; authorization?: string }) {
  const request: { headers: Record<string, string>; user?: unknown } = {
    headers: opts.authorization ? { authorization: opts.authorization } : {},
  };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  const verify = vi.fn().mockResolvedValue(user);
  const guard = new JwtAuthGuard(
    { getAllAndOverride: () => opts.isPublic ?? false } as unknown as Reflector,
    { verifyAccessToken: verify } as unknown as TokenService,
  );
  return { guard, context, request, verify };
}

describe('JwtAuthGuard', () => {
  it('lets @Public routes through without verifying anything', async () => {
    const { guard, context, verify } = setup({ isPublic: true });
    expect(await guard.canActivate(context)).toBe(true);
    expect(verify).not.toHaveBeenCalled();
  });

  it('attaches the verified user to the request for a Bearer token', async () => {
    const { guard, context, request, verify } = setup({
      authorization: 'Bearer abc',
    });
    expect(await guard.canActivate(context)).toBe(true);
    expect(verify).toHaveBeenCalledWith('abc');
    expect(request.user).toBe(user);
  });

  it('accepts the scheme case-insensitively', async () => {
    const { guard, context } = setup({ authorization: 'bearer abc' });
    expect(await guard.canActivate(context)).toBe(true);
  });

  it.each([undefined, 'Basic abc', 'Bearer', 'abc'])(
    'throws 401 for Authorization: %s',
    async (header) => {
      const { guard, context } = setup({ authorization: header });
      await expect(guard.canActivate(context)).rejects.toMatchObject({
        code: 'UNAUTHORIZED',
      });
    },
  );
});
