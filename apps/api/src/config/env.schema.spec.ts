import { envSchema } from './env.schema.js';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5434/db',
  REDIS_URL: 'redis://localhost:6380',
  JWT_SECRET: 'x'.repeat(32),
};

describe('envSchema', () => {
  it('applies defaults for NODE_ENV and PORT', () => {
    const env = envSchema.parse(valid);
    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
  });

  it('coerces PORT from a string to a number', () => {
    expect(envSchema.parse({ ...valid, PORT: '4000' }).PORT).toBe(4000);
  });

  it('rejects a missing DATABASE_URL', () => {
    const { DATABASE_URL: _omit, ...rest } = valid;
    expect(envSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects an invalid REDIS_URL', () => {
    expect(
      envSchema.safeParse({ ...valid, REDIS_URL: 'not a url' }).success,
    ).toBe(false);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(envSchema.safeParse({ ...valid, NODE_ENV: 'staging' }).success).toBe(
      false,
    );
  });

  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(envSchema.safeParse({ ...valid, JWT_SECRET: 'short' }).success).toBe(
      false,
    );
  });

  it('rejects an access-token TTL above 15 minutes', () => {
    expect(
      envSchema.safeParse({ ...valid, JWT_ACCESS_TTL_SECONDS: '901' }).success,
    ).toBe(false);
  });

  it('defaults to a 15 minute access token and a 7 day refresh token', () => {
    const env = envSchema.parse(valid);
    expect(env.JWT_ACCESS_TTL_SECONDS).toBe(900);
    expect(env.JWT_REFRESH_TTL_SECONDS).toBe(604800);
  });
});
