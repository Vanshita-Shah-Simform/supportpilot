import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { Public } from '../modules/auth/public.decorator.js';

/** Liveness: the process is up. Never touches Postgres or Redis (see /ready, later). */
@Public() // platform probes carry no token
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([]);
  }
}
