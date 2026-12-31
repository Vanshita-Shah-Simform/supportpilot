import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Owner role: migrations create tables and policies. The API itself uses DATABASE_URL.
    // Not env(): `prisma generate` must work without a database (CI, Docker builds).
    url: process.env['DATABASE_ADMIN_URL'],
  },
});
