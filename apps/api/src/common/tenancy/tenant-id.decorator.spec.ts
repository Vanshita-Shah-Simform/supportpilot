import { tenantIdFromRequest } from './tenant-id.decorator.js';

describe('tenantIdFromRequest', () => {
  it('returns the tenant of the authenticated user', () => {
    const user = {
      userId: 'u1',
      tenantId: 't-from-jwt',
      role: 'AGENT' as const,
    };
    expect(tenantIdFromRequest({ user })).toBe('t-from-jwt');
  });

  it('throws 401 when there is no authenticated user (e.g. a @Public route)', () => {
    expect(() => tenantIdFromRequest({})).toThrowError(
      /Missing or invalid access token/,
    );
  });
});
