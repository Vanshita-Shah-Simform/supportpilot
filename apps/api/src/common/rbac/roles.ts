import type { Role } from '../../generated/prisma/enums.js';

/** Higher number = more powerful. One role per membership; a role includes all lower ones. */
export const ROLE_RANK: Record<Role, number> = {
  VIEWER: 0,
  AGENT: 1,
  ADMIN: 2,
  OWNER: 3,
};

/** True when `actual` is `required` or stronger (e.g. OWNER satisfies ADMIN, VIEWER does not). */
export function hasAtLeast(actual: Role, required: Role): boolean {
  return ROLE_RANK[actual] >= ROLE_RANK[required];
}
