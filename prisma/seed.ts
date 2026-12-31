import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../apps/api/src/generated/prisma/client.js';
import { hashPassword } from '../apps/api/src/modules/auth/password.util.js';

// Dev-only password for every seeded user. Never reuse outside local development.
const SEED_PASSWORD = 'password-for-dev-1';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env['DATABASE_ADMIN_URL'],
  }),
});

const users = [
  { email: 'owner@acme.test', name: 'Olivia Owner', role: Role.OWNER },
  { email: 'agent@acme.test', name: 'Aiden Agent', role: Role.AGENT },
] as const;

/** Idempotent: safe to run many times (upserts on unique keys). */
async function main(): Promise<void> {
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'acme' },
    update: {},
    create: { name: 'Acme Inc', slug: 'acme' },
  });

  const passwordHash = await hashPassword(SEED_PASSWORD);
  for (const { email, name, role } of users) {
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash }, // also upgrades the old P4 placeholder hash
      create: { email, name, passwordHash },
    });
    await prisma.membership.upsert({
      where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      update: { role },
      create: { tenantId: tenant.id, userId: user.id, role },
    });
  }
  console.log(
    `Seeded tenant "${tenant.slug}" with ${users.length} members (password: ${SEED_PASSWORD})`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
