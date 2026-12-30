import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './env.schema.js';

/** Loads .env (api folder first, then repo root) and validates it at boot. */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validationSchema: envSchema,
    }),
  ],
})
export class AppConfigModule {}
