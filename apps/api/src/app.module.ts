import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { LoggingModule } from './logging/logging.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './infra/prisma/prisma.module.js';
import { RbacModule } from './common/rbac/rbac.module.js';
import { TenancyModule } from './common/tenancy/tenancy.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { NotesModule } from './modules/notes/notes.module.js';

@Module({
  imports: [
    AppConfigModule,
    LoggingModule,
    PrismaModule,
    HealthModule,
    AuthModule,
    TenancyModule,
    RbacModule,
    NotesModule,
  ],
})
export class AppModule {}
