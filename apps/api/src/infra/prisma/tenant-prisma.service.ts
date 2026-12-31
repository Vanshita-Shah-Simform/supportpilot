import { Injectable } from '@nestjs/common';
import { TenantContext } from '../../common/tenancy/tenant-context.js';
import { PrismaService } from './prisma.service.js';
import { createTenantClient, type TenantClient } from './tenant.extension.js';

/**
 * The client for tenant-scoped tables. Inject this (not PrismaService) in feature services:
 * every query is tagged with the caller's tenant, so Postgres RLS filters rows for you.
 */
@Injectable()
export class TenantPrismaService {
  readonly db: TenantClient;

  constructor(prisma: PrismaService, tenantContext: TenantContext) {
    this.db = createTenantClient(prisma, () => tenantContext.requireTenantId());
  }
}
