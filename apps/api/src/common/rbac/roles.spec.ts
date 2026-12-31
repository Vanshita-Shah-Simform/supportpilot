import { Role } from '../../generated/prisma/enums.js';
import { hasAtLeast, ROLE_RANK } from './roles.js';

describe('role hierarchy', () => {
  it('ranks every role in the Prisma enum (a new role cannot be forgotten)', () => {
    expect(Object.keys(ROLE_RANK).sort()).toEqual(Object.values(Role).sort());
  });

  it.each([
    ['OWNER', 'ADMIN', true],
    ['ADMIN', 'ADMIN', true],
    ['AGENT', 'ADMIN', false],
    ['VIEWER', 'AGENT', false],
    ['AGENT', 'VIEWER', true],
    ['VIEWER', 'VIEWER', true],
  ] as const)('%s satisfies %s: %s', (actual, required, expected) => {
    expect(hasAtLeast(actual, required)).toBe(expected);
  });
});
