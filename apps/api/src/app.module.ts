import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { LoggingModule } from './logging/logging.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './infra/prisma/prisma.module.js';

@Module({
  imports: [AppConfigModule, LoggingModule, PrismaModule, HealthModule],
})
export class AppModule {}
