import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { TenantContext } from './tenant-context.js';
import { TenantContextInterceptor } from './tenant-context.interceptor.js';

function run(user: unknown) {
  const ctx = new TenantContext();
  const interceptor = new TenantContextInterceptor(ctx);
  const executionContext = {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
  const next = {
    handle: () => of(ctx.get()?.tenantId ?? 'none'),
  } as CallHandler;
  return lastValueFrom(interceptor.intercept(executionContext, next));
}

describe('TenantContextInterceptor', () => {
  it('runs the handler with the request user as context', async () => {
    expect(await run({ userId: 'u', tenantId: 't1', role: 'OWNER' })).toBe(
      't1',
    );
  });

  it('sets no context on public routes (no user)', async () => {
    expect(await run(undefined)).toBe('none');
  });
});
