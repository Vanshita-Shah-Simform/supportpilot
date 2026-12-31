import type { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Env } from '../../config/env.schema.js';
import { TokenService } from './token.service.js';

const secret = 'unit-test-secret-0123456789abcdef0123456789';
const config = { get: () => 900 } as unknown as ConfigService<Env, true>;
const user = { userId: 'u1', tenantId: 't1', role: 'ADMIN' as const };

function service(): TokenService {
  return new TokenService(
    new JwtService({
      secret,
      signOptions: { expiresIn: 900, algorithm: 'HS256' },
      verifyOptions: { algorithms: ['HS256'] },
    }),
    config,
  );
}

describe('TokenService', () => {
  it('round-trips the user through sign and verify', async () => {
    const tokens = service();
    expect(
      await tokens.verifyAccessToken(await tokens.signAccessToken(user)),
    ).toEqual(user);
  });

  it('rejects a tampered token', async () => {
    const tokens = service();
    const token = await tokens.signAccessToken(user);
    await expect(tokens.verifyAccessToken(`${token}x`)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });

  it('rejects a token whose claims have an unknown role', async () => {
    const jwt = new JwtService({ secret });
    const token = await jwt.signAsync({ sub: 'u1', tid: 't1', role: 'ROOT' });
    await expect(service().verifyAccessToken(token)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });

  it('exposes the configured access TTL', () => {
    expect(service().accessTtlSeconds).toBe(900);
  });
});
