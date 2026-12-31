import { readFileSync } from 'node:fs';
import { RLS_EXEMPT_MODELS, RLS_MODELS } from './tenant.extension.js';

const schema = readFileSync(
  new URL('../../../../../prisma/schema.prisma', import.meta.url),
  'utf8',
);

/** Names of models in schema.prisma that have a `tenantId` field. */
const modelsWithTenantId = [
  ...schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm),
]
  .filter(([, , body]) => /^\s+tenantId\s/m.test(body ?? ''))
  .map(([, name]) => name as string);

describe('tenant extension coverage', () => {
  it('finds the tenant-scoped models in schema.prisma (sanity check of the parser)', () => {
    expect(modelsWithTenantId).toContain('Note');
    expect(modelsWithTenantId).toContain('Membership');
  });

  it.each(modelsWithTenantId)(
    '%s is either under RLS or explicitly exempted',
    (model) => {
      expect(RLS_MODELS.has(model) || RLS_EXEMPT_MODELS.has(model)).toBe(true);
    },
  );

  it('never lists a model as both RLS and exempt', () => {
    expect([...RLS_MODELS].filter((m) => RLS_EXEMPT_MODELS.has(m))).toEqual([]);
  });
});
