import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.schema.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';

/** SHA-256 is enough here: the token is 256 random bits, so there is nothing to brute-force. */
export const hashToken = (raw: string): string =>
  createHash('sha256').update(raw).digest('hex');

/** Opaque refresh tokens: only the hash is stored, so a DB leak cannot be replayed. */
@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Creates a token. A new login starts a new family; a rotation passes the existing familyId. */
  async issue(
    userId: string,
    tenantId: string,
    familyId: string = randomUUID(),
  ): Promise<string> {
    const raw = randomBytes(32).toString('base64url');
    const ttl = this.config.get('JWT_REFRESH_TTL_SECONDS', { infer: true });
    await this.prisma.refreshToken.create({
      data: {
        familyId,
        userId,
        tenantId,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + ttl * 1000),
      },
    });
    return raw;
  }
}
