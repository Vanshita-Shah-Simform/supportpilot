import type { Role } from '../../generated/prisma/enums.js';

/** The authenticated caller, as handlers see it. Tenant comes from the token, never the body. */
export interface AuthUser {
  userId: string;
  tenantId: string;
  role: Role;
}

/** Claims inside the access JWT (short names keep the token small). */
export interface AccessTokenPayload {
  sub: string;
  tid: string;
  role: Role;
}
