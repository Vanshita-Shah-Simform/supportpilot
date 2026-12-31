import { hash, verify } from '@node-rs/argon2';

/** argon2id with the library defaults (OWASP minimum: 19 MiB, 2 passes). Salt is random per hash. */
export function hashPassword(plain: string): Promise<string> {
  return hash(plain);
}

/** False for a wrong password AND for a malformed hash; never throws on bad stored data. */
export async function verifyPassword(
  storedHash: string,
  plain: string,
): Promise<boolean> {
  try {
    return await verify(storedHash, plain);
  } catch {
    return false;
  }
}
