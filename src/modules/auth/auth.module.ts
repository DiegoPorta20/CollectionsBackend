import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../../config/env.js';
import { AdminSeeder } from './application/admin-seeder.js';
import { AuthService } from './application/auth.service.js';
import { PasswordHasher, RefreshTokensRepository, UsersRepository } from './domain/user.js';
import { RefreshTokenOrmEntity, UserOrmEntity } from './infrastructure/auth.orm-entities.js';
import { ScryptPasswordHasher } from './infrastructure/scrypt-password-hasher.js';
import { TypeOrmRefreshTokensRepository, TypeOrmUsersRepository } from './infrastructure/typeorm-auth.repositories.js';
import { AuthController } from './presentation/auth.controller.js';
import { JwtAuthGuard } from './presentation/jwt-auth.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserOrmEntity, RefreshTokenOrmEntity]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({ secret: config.get('JWT_SECRET', { infer: true }) }),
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
export class AuthModule {}
