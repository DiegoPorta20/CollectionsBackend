var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminSeeder } from './application/admin-seeder.js';
import { AuthService } from './application/auth.service.js';
import { PasswordHasher, RefreshTokensRepository, UsersRepository } from './domain/user.js';
import { RefreshTokenOrmEntity, UserOrmEntity } from './infrastructure/auth.orm-entities.js';
import { ScryptPasswordHasher } from './infrastructure/scrypt-password-hasher.js';
import { TypeOrmRefreshTokensRepository, TypeOrmUsersRepository } from './infrastructure/typeorm-auth.repositories.js';
import { AuthController } from './presentation/auth.controller.js';
import { JwtAuthGuard } from './presentation/jwt-auth.guard.js';
let AuthModule = class AuthModule {
};
AuthModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([UserOrmEntity, RefreshTokenOrmEntity]),
            JwtModule.registerAsync({
                inject: [ConfigService],
                useFactory: (config) => ({ secret: config.get('JWT_SECRET', { infer: true }) }),
            }),
        ],
        controllers: [AuthController],
        providers: [
            AuthService,
            AdminSeeder,
            { provide: UsersRepository, useClass: TypeOrmUsersRepository },
            { provide: RefreshTokensRepository, useClass: TypeOrmRefreshTokensRepository },
            { provide: PasswordHasher, useFactory: () => new ScryptPasswordHasher() },
            { provide: APP_GUARD, useClass: JwtAuthGuard },
        ],
        exports: [AuthService, PasswordHasher],
    })
], AuthModule);
export { AuthModule };
//# sourceMappingURL=auth.module.js.map