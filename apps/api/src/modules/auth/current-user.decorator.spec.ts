import { userFromRequest } from './current-user.decorator.js';

describe('userFromRequest', () => {
  it('returns the user the guard attached', () => {
    const user = { userId: 'u1', tenantId: 't1', role: 'ADMIN' as const };
    expect(userFromRequest({ user })).toBe(user);
  });

  it('throws 401 when no user was attached (e.g. a @Public route)', () => {
    expect(() => userFromRequest({})).toThrowError(
      /Missing or invalid access token/,
    );
  });
});
