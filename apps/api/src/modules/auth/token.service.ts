import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { z } from 'zod';
import type { Env } from '../../config/env.schema.js';
import { Role } from '../../generated/prisma/enums.js';
import { AuthErrors } from './auth.errors.js';
import type { AccessTokenPayload, AuthUser } from './auth.types.js';

const payloadSchema = z.object({
  sub: z.string(),
  tid: z.string(),
  role: z.enum(Role),
});

/** Signs and verifies the short-lived access JWT. Pure token work, no database. */
@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  get accessTtlSeconds(): number {
    return this.config.get('JWT_ACCESS_TTL_SECONDS', { infer: true });
  }

  signAccessToken(user: AuthUser): Promise<string> {
    const payload: AccessTokenPayload = {
      sub: user.userId,
      tid: user.tenantId,
      role: user.role,
    };
    return this.jwt.signAsync(payload);
  }

  /** Checks signature (HS256 only), expiry and claim shape. Any failure is the same 401. */
  async verifyAccessToken(token: string): Promise<AuthUser> {
    try {
      const claims = payloadSchema.parse(await this.jwt.verifyAsync(token));
      return { userId: claims.sub, tenantId: claims.tid, role: claims.role };
    } catch {
      throw AuthErrors.unauthenticated();
    }
  }
}
