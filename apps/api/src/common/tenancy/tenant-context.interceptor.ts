import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import type { AuthenticatedRequest } from '../../modules/auth/jwt-auth.guard.js';
import { TenantContext } from './tenant-context.js';

/**
 * Interceptors run AFTER guards, so `request.user` is already verified here.
 * The handler executes inside `run`, so the context follows it through every await.
 */
@Injectable()
export class TenantContextInterceptor implements NestInterceptor {
  constructor(private readonly tenantContext: TenantContext) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) return next.handle(); // @Public route: no tenant, so none is set
    return new Observable((subscriber) =>
      this.tenantContext.run(user, () => next.handle().subscribe(subscriber)),
    );
  }
}
