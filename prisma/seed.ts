import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../apps/api/src/generated/prisma/client.js';

// Placeholder, NOT a valid hash: nobody can log in with it. Auth phase (argon2) replaces it.
const PASSWORD_HASH = 'seed-placeholder-not-a-real-hash';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'] }),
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

  for (const { email, name, role } of users) {
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name, passwordHash: PASSWORD_HASH },
    });
    await prisma.membership.upsert({
      where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      update: { role },
      create: { tenantId: tenant.id, userId: user.id, role },
    });
  }
  console.log(`Seeded tenant "${tenant.slug}" with ${users.length} members`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
