import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import type { Env } from '../config/env.schema.js';
import { buildPinoHttpOptions } from './logger.options.js';

@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        pinoHttp: buildPinoHttpOptions(
          config.get('LOG_LEVEL', { infer: true }),
        ),
      }),
    }),
  ],
})
export class LoggingModule {}
