import { envSchema } from './env.schema.js';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5434/db',
  REDIS_URL: 'redis://localhost:6380',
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
});
