import { SetMetadata } from '@nestjs/common';
import type { Role } from '../../generated/prisma/enums.js';

export const ROLES_KEY = 'minRole';

/** `@Roles('ADMIN')`: caller must be ADMIN or stronger (OWNER). Works on a method or a controller. */
export const Roles = (minRole: Role): MethodDecorator & ClassDecorator =>
  SetMetadata(ROLES_KEY, minRole);
