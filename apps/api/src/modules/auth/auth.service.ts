import { Injectable } from '@nestjs/common';
import type { RegisterInput } from '@supportpilot/shared';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuthErrors } from './auth.errors.js';
import { hashPassword } from './password.util.js';

export interface RegisterResult {
  tenant: { id: string; slug: string; name: string };
  user: { id: string; email: string; name: string };
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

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
