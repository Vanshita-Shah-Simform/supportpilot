import { Injectable } from '@nestjs/common';
import type {
  LoginInput,
  RefreshInput,
  RegisterInput,
  TokenPair,
} from '@supportpilot/shared';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuthErrors } from './auth.errors.js';
import type { AuthUser } from './auth.types.js';
import { hashPassword, verifyPassword } from './password.util.js';
import { RefreshTokenService } from './refresh-token.service.js';
import { TokenService } from './token.service.js';

export interface RegisterResult {
  tenant: { id: string; slug: string; name: string };
  user: { id: string; email: string; name: string };
}

@Injectable()
export class AuthService {
  /** Hashed once at startup; verified against when the email is unknown so timing doesn't leak it. */
  private readonly timingDummyHash = hashPassword('timing-equalizer');

  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  /** Company sign-up: tenant + first user + OWNER membership, all or nothing. */
  async register(input: RegisterInput): Promise<RegisterResult> {
    await this.assertAvailable(input);
    const passwordHash = await hashPassword(input.password);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: { name: input.companyName, slug: input.tenantSlug },
        });
        const user = await tx.user.create({
          data: { email: input.email, name: input.name, passwordHash },
        });
        await tx.membership.create({
          data: { tenantId: tenant.id, userId: user.id, role: 'OWNER' },
        });
        return {
          tenant: { id: tenant.id, slug: tenant.slug, name: tenant.name },
          user: { id: user.id, email: user.email, name: user.name },
        };
      });
    } catch (error) {
      // Two sign-ups racing past the pre-check: the unique indexes still win.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw await this.conflictFor(input);
      }
      throw error;
    }
  }

  async login(input: LoginInput): Promise<TokenPair> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      include: {
        memberships: {
          include: { tenant: { select: { id: true, slug: true } } },
        },
      },
    });
    // Always run one argon2 verify, so unknown email and wrong password cost the same.
    const valid = await verifyPassword(
      user?.passwordHash ?? (await this.timingDummyHash),
      input.password,
    );
    if (!user || !valid) throw AuthErrors.invalidCredentials();

    const membership = this.pickMembership(user.memberships, input.tenantSlug);
    return this.issueTokens({
      userId: user.id,
      tenantId: membership.tenantId,
      role: membership.role,
    });
  }

  /** Spend the old refresh token, re-read the membership (role may have changed), mint a new pair. */
  async refresh(input: RefreshInput): Promise<TokenPair> {
    const spent = await this.refreshTokens.rotate(input.refreshToken);
    const membership = await this.prisma.membership.findUnique({
      where: {
        tenantId_userId: { tenantId: spent.tenantId, userId: spent.userId },
      },
    });
    if (!membership) {
      await this.refreshTokens.revokeFamily(spent.familyId);
      throw AuthErrors.invalidRefreshToken();
    }
    return this.issueTokens(
      { userId: spent.userId, tenantId: spent.tenantId, role: membership.role },
      spent.familyId,
    );
  }

  /** Ends this login: its refresh token and every rotation of it stop working. */
  logout(input: RefreshInput): Promise<void> {
    return this.refreshTokens.revokeByToken(input.refreshToken);
  }

  private pickMembership<
    T extends { tenantId: string; tenant: { slug: string } },
  >(memberships: T[], tenantSlug?: string): T {
    if (tenantSlug) {
      const match = memberships.find((m) => m.tenant.slug === tenantSlug);
      if (!match) throw AuthErrors.invalidCredentials(); // same answer as a bad password
      return match;
    }
    const [only, ...rest] = memberships;
    if (!only) throw AuthErrors.invalidCredentials();
    if (rest.length > 0)
      throw AuthErrors.tenantRequired(memberships.map((m) => m.tenant.slug));
    return only;
  }

  private async issueTokens(
    user: AuthUser,
    familyId?: string,
  ): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokens.signAccessToken(user),
      this.refreshTokens.issue(user.userId, user.tenantId, familyId),
    ]);
    return {
      accessToken,
      refreshToken,
      expiresIn: this.tokens.accessTtlSeconds,
    };
  }

  /** Friendly pre-check; the unique indexes remain the real guarantee. */
  private async assertAvailable(input: RegisterInput): Promise<void> {
    const conflict = await this.conflictFor(input);
    if (conflict) throw conflict;
  }

  private async conflictFor(input: RegisterInput) {
    const [tenant, user] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { slug: input.tenantSlug },
        select: { id: true },
      }),
      this.prisma.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      }),
    ]);
    if (tenant) return AuthErrors.slugTaken();
    if (user) return AuthErrors.emailTaken();
    return null;
  }
}
