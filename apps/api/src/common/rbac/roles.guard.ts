import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '../../generated/prisma/enums.js';
import { AuthErrors } from '../../modules/auth/auth.errors.js';
import type { AuthenticatedRequest } from '../../modules/auth/jwt-auth.guard.js';
import { RbacErrors } from './rbac.errors.js';
import { ROLES_KEY } from './roles.decorator.js';
import { hasAtLeast } from './roles.js';

/** Global. Routes without @Roles are open to any authenticated role; with it, role must be enough. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) throw AuthErrors.unauthenticated();
    if (!hasAtLeast(user.role, required)) throw RbacErrors.forbidden(required);
    return true;
  }
}
