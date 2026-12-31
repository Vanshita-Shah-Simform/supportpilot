import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../../modules/auth/auth.types.js';

/**
 * Per-request "backpack": whoever is calling and for which tenant. Readable anywhere in the
 * request's call chain (services, the DB layer) without passing it through every signature.
 */
@Injectable()
export class TenantContext {
  private readonly storage = new AsyncLocalStorage<AuthUser>();

  /** Runs `fn` (and everything it awaits) with `user` as the current caller. */
  run<T>(user: AuthUser, fn: () => T): T {
    return this.storage.run(user, fn);
  }

  /** The current caller, or undefined outside a request / on public routes. */
  get(): AuthUser | undefined {
    return this.storage.getStore();
  }

  /** For code that must never run without a tenant: failing loudly beats leaking data. */
  requireTenantId(): string {
    const user = this.get();
    if (!user)
      throw new Error(
        'No tenant context: this code ran outside an authenticated request',
      );
    return user.tenantId;
  }
}
