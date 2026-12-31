import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { userFromRequest } from '../../modules/auth/current-user.decorator.js';
import type { AuthenticatedRequest } from '../../modules/auth/jwt-auth.guard.js';

/** Pure part, unit-testable without Nest. The tenant is whatever the verified JWT says. */
export function tenantIdFromRequest(
  request: Pick<AuthenticatedRequest, 'user'>,
): string {
  return userFromRequest(request).tenantId;
}

/**
 * `@TenantId() tenantId: string` — the caller's tenant, taken ONLY from the verified access token.
 * Never read a tenant from the body, query or path for authorization (security.md).
 */
export const TenantId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string =>
    tenantIdFromRequest(
      context.switchToHttp().getRequest<AuthenticatedRequest>(),
    ),
);
