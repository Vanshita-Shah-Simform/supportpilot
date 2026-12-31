import { hashPassword, verifyPassword } from './password.util.js';

describe('password util', () => {
  it('produces an argon2id hash, not the plain password', async () => {
    const hash = await hashPassword('correct horse');
    expect(hash).toMatch(/^\$argon2id\$/);
    expect(hash).not.toContain('correct horse');
  });

  it('accepts the right password', async () => {
    const hash = await hashPassword('correct horse');
    expect(await verifyPassword(hash, 'correct horse')).toBe(true);
  });

  it('rejects a wrong password', async () => {
    const hash = await hashPassword('correct horse');
    expect(await verifyPassword(hash, 'battery staple')).toBe(false);
  });

  it('salts: hashing the same password twice gives different hashes', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });

  it('returns false (does not throw) for a malformed stored hash', async () => {
    expect(await verifyPassword('seed-placeholder-not-a-real-hash', 'x')).toBe(
      false,
    );
  });
});
