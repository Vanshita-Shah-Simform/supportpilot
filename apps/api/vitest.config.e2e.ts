import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      DATABASE_URL:
        'postgresql://supportpilot_app:supportpilot_app@localhost:5434/supportpilot',
      REDIS_URL: 'redis://localhost:6380',
      JWT_SECRET: 'test-only-secret-0123456789abcdef0123456789',
    },
  },
});
