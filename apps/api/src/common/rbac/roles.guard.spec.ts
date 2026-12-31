import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { Role } from '../../generated/prisma/enums.js';
import { RolesGuard } from './roles.guard.js';

function check(required: Role | undefined, userRole?: Role) {
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({
      getRequest: () => ({
        user: userRole && { userId: 'u', tenantId: 't', role: userRole },
      }),
    }),
  } as unknown as ExecutionContext;
  const guard = new RolesGuard({
    getAllAndOverride: () => required,
  } as unknown as Reflector);
  return () => guard.canActivate(context);
}

describe('RolesGuard', () => {
  it('allows any authenticated role when no @Roles is set', () => {
    expect(check(undefined, 'VIEWER')()).toBe(true);
  });

  it('allows a role that is high enough', () => {
    expect(check('ADMIN', 'OWNER')()).toBe(true);
    expect(check('ADMIN', 'ADMIN')()).toBe(true);
  });

  it('throws 403 FORBIDDEN for a lower role', () => {
    expect(check('ADMIN', 'AGENT')).toThrowError(/Requires role ADMIN/);
    expect(check('ADMIN', 'AGENT')).toThrow(
      expect.objectContaining({ code: 'FORBIDDEN' }),
    );
  });

  it('throws 401 when a @Roles route has no authenticated user', () => {
    expect(check('VIEWER', undefined)).toThrow(
      expect.objectContaining({ code: 'UNAUTHORIZED' }),
    );
  });
});
