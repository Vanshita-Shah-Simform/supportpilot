import { Prisma, type PrismaClient } from '../../generated/prisma/client.js';

/**
 * Models protected by row-level security. Every query on them runs in a transaction that first
 * tells Postgres who the tenant is. Add a model here in the SAME change that adds its RLS policy
 * (tenant-extension.spec.ts fails if a model with tenantId is neither listed nor exempted).
 */
export const RLS_MODELS: ReadonlySet<string> = new Set(['Note']);

/**
 * Has a tenantId column but is deliberately NOT under RLS: auth reads these before any tenant
 * context exists (login looks memberships up by user; refresh looks tokens up by hash).
 */
export const RLS_EXEMPT_MODELS: ReadonlySet<string> = new Set([
  'Membership',
  'RefreshToken',
]);

/**
 * Prisma client extension: for RLS models, runs `set_config('app.tenant_id', <tenant>, true)` and
 * the query as ONE transaction. `true` = local to that transaction, so a pooled connection never
 * carries one request's tenant into the next. Raw queries (`$queryRaw`) are not wrapped on
 * purpose: with no tenant set, RLS returns nothing (fail closed).
 */
export const tenantExtension = (getTenantId: () => string) =>
  Prisma.defineExtension((client) =>
    client.$extends({
      name: 'tenant-rls',
      query: {
        $allModels: {
          async $allOperations({ model, args, query }) {
            if (!RLS_MODELS.has(model)) return query(args);
            const tenantId = getTenantId(); // throws outside an authenticated request
            const [, result] = await client.$transaction([
              client.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`,
              query(args),
            ]);
            return result;
          },
        },
      },
    }),
  );

/** Typed factory so the extended client keeps full model types (`db.note.findMany(...)`). */
export const createTenantClient = (
  client: PrismaClient,
  getTenantId: () => string,
) => client.$extends(tenantExtension(getTenantId));
export type TenantClient = ReturnType<typeof createTenantClient>;
