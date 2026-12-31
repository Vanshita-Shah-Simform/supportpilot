import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.schema.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuthErrors } from './auth.errors.js';

/** SHA-256 is enough here: the token is 256 random bits, so there is nothing to brute-force. */
export const hashToken = (raw: string): string =>
  createHash('sha256').update(raw).digest('hex');

/** Opaque refresh tokens: only the hash is stored, so a DB leak cannot be replayed. */
@Injectable()
export class RefreshTokenService {
  private readonly logger = new Logger(RefreshTokenService.name);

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

  /**
   * Spends a refresh token (single use). Returns who it belonged to so the caller can mint the next one.
   * Presenting an already-spent token means it was stolen or replayed: the whole family is revoked.
   */
  async rotate(
    raw: string,
  ): Promise<{ userId: string; tenantId: string; familyId: string }> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(raw) },
    });
    if (!row || row.revokedAt || row.expiresAt <= new Date())
      throw AuthErrors.invalidRefreshToken();
    if (row.usedAt) return this.reject(row.familyId);

    // Atomic claim: only one concurrent request can flip usedAt from null.
    const claimed = await this.prisma.refreshToken.updateMany({
      where: { id: row.id, usedAt: null, revokedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) return this.reject(row.familyId);
    return {
      userId: row.userId,
      tenantId: row.tenantId,
      familyId: row.familyId,
    };
  }

  /** Revokes every live token of a login (logout, or reuse detected). */
  async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** Logout: ends the login that owns this token. Unknown tokens are ignored (idempotent, no oracle). */
  async revokeByToken(raw: string): Promise<void> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(raw) },
      select: { familyId: true },
    });
    if (row) await this.revokeFamily(row.familyId);
  }

  private async reject(familyId: string): Promise<never> {
    this.logger.warn(
      { familyId },
      'Refresh token reuse detected; revoking family',
    );
    await this.revokeFamily(familyId);
    throw AuthErrors.invalidRefreshToken();
  }
}
