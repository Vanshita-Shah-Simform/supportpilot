import { resolveRequestId } from './request-id.middleware.js';

describe('resolveRequestId', () => {
  it('reuses a well-formed incoming id', () => {
    expect(resolveRequestId('abc-12345_XYZ')).toBe('abc-12345_XYZ');
  });

  it('generates a UUID when there is no incoming id', () => {
    expect(resolveRequestId(undefined)).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('replaces ids with unsafe characters (log injection)', () => {
    const id = resolveRequestId('bad id\nINJECTED');
    expect(id).not.toContain('INJECTED');
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('replaces ids that are too short or too long', () => {
    expect(resolveRequestId('short')).toMatch(/^[0-9a-f-]{36}$/);
    expect(resolveRequestId('x'.repeat(65))).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('uses the first value when the header is repeated', () => {
    expect(resolveRequestId(['first-id-1234', 'second-id-5678'])).toBe(
      'first-id-1234',
    );
  });
});
