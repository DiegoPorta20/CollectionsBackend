var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitialSchema1735700000000 } from './migrations/1735700000000-initial-schema.js';
import { RefreshTokenRevokeReason1735800000000 } from './migrations/1735800000000-refresh-token-revoke-reason.js';
import { Movements1735900000000 } from './migrations/1735900000000-movements.js';
import { LoanLateFee1736000000000 } from './migrations/1736000000000-loan-late-fee.js';
let DatabaseModule = class DatabaseModule {
};
DatabaseModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forRootAsync({
                inject: [ConfigService],
                useFactory: (config) => ({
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
                    dateStrings: ['DATE'],
                    autoLoadEntities: true,
                    synchronize: false,
                    migrations: [InitialSchema1735700000000, RefreshTokenRevokeReason1735800000000, Movements1735900000000, LoanLateFee1736000000000],
                    migrationsRun: true,
                }),
            }),
        ],
    })
], DatabaseModule);
export { DatabaseModule };
//# sourceMappingURL=database.module.js.map