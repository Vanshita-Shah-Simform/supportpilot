import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { setupApp } from '../../src/app.setup.js';
import { PrismaService } from '../../src/infra/prisma/prisma.service.js';

export interface TestAuthApp {
  app: INestApplication<App>;
  prisma: PrismaService;
  /** Unique-per-run values so tests never collide with seed data or each other. */
  newAccount: () => {
    companyName: string;
    tenantSlug: string;
    name: string;
    email: string;
    password: string;
  };
  http: () => ReturnType<typeof request>;
  cleanup: () => Promise<void>;
}

export async function createAuthApp(): Promise<TestAuthApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  setupApp(app);
  await app.init();
  const prisma = app.get(PrismaService);
  const run = Math.random().toString(36).slice(2, 8);
  let n = 0;

  return {
    app,
    prisma,
    newAccount: () => {
      n += 1;
      return {
        companyName: `Test Co ${run}${n}`,
        tenantSlug: `t-${run}-${n}`,
        name: 'Tess Tester',
        email: `tess-${run}-${n}@auth-test.local`,
        password: 'a-long-test-password',
      };
    },
    http: () => request(app.getHttpServer()),
    cleanup: async () => {
      // Tenants cascade to memberships/refresh tokens; users by this run's email prefix (files run in parallel).
      await prisma.tenant.deleteMany({
        where: { slug: { startsWith: `t-${run}-` } },
      });
      await prisma.user.deleteMany({
        where: { email: { startsWith: `tess-${run}-` } },
      });
      await app.close();
    },
  };
}
