import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { AuthErrors } from './auth.errors.js';
import type { AuthUser } from './auth.types.js';
import type { AuthenticatedRequest } from './jwt-auth.guard.js';

/** Pure part, so it is unit-testable without Nest. */
export function userFromRequest(
  request: Pick<AuthenticatedRequest, 'user'>,
): AuthUser {
  // Missing user means the route was marked @Public but asked for @CurrentUser: a coding bug.
  if (!request.user) throw AuthErrors.unauthenticated();
  return request.user;
}

/** `@CurrentUser() user: AuthUser` — identity and tenant from the verified JWT, never the body. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser =>
    userFromRequest(context.switchToHttp().getRequest<AuthenticatedRequest>()),
);
