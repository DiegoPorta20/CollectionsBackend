import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../../../config/env.js';
import { InitialSchema1735700000000 } from './migrations/1735700000000-initial-schema.js';
import { RefreshTokenRevokeReason1735800000000 } from './migrations/1735800000000-refresh-token-revoke-reason.js';
import { Movements1735900000000 } from './migrations/1735900000000-movements.js';
import { LoanLateFee1736000000000 } from './migrations/1736000000000-loan-late-fee.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        type: 'mysql',
        host: config.get('DB_HOST', { infer: true }),
        port: config.get('DB_PORT', { infer: true }),
        username: config.get('DB_USER', { infer: true }),
        password: config.get('DB_PASSWORD', { infer: true }),
        database: config.get('DB_NAME', { infer: true }),
        charset: 'utf8mb4',
        ssl: config.get('DB_SSL', { infer: true }) ? { rejectUnauthorized: true } : undefined,
        extra: { allowPublicKeyRetrieval: config.get('DB_ALLOW_PUBLIC_KEY_RETRIEVAL', { infer: true }) },
        timezone: 'Z',
        // DATE columns come back as 'YYYY-MM-DD' instead of a Date shifted by the server time zone.
        dateStrings: ['DATE'],
        autoLoadEntities: true,
        synchronize: false,
        migrations: [InitialSchema1735700000000, RefreshTokenRevokeReason1735800000000, Movements1735900000000, LoanLateFee1736000000000],
        migrationsRun: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
