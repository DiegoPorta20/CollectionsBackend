var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { RefreshTokensRepository, UsersRepository } from '../domain/user.js';
import { RefreshTokenOrmEntity, UserOrmEntity } from './auth.orm-entities.js';
const toUser = (row) => ({ id: row.id, email: row.email, name: row.name });
let TypeOrmUsersRepository = class TypeOrmUsersRepository extends UsersRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    count() {
        return this.repo.count();
    }
    async findById(id) {
        const row = await this.repo.findOneBy({ id });
        return row ? toUser(row) : null;
    }
    async findCredentials(email) {
        const row = await this.repo.findOneBy({ email: email.trim().toLowerCase() });
        return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
    }
    async findPasswordHash(userId) {
        return (await this.repo.findOneBy({ id: userId }))?.passwordHash ?? null;
    }
    async create(user, passwordHash) {
        const now = new Date();
        await this.repo.insert({ ...user, email: user.email.trim().toLowerCase(), passwordHash, createdAt: now, updatedAt: now });
    }
    async updatePasswordHash(userId, passwordHash) {
        await this.repo.update({ id: userId }, { passwordHash, updatedAt: new Date() });
    }
};
TypeOrmUsersRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(UserOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmUsersRepository);
export { TypeOrmUsersRepository };
let TypeOrmRefreshTokensRepository = class TypeOrmRefreshTokensRepository extends RefreshTokensRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    async create(token) {
        await this.repo.insert({ ...token, createdAt: new Date() });
    }
    async findByHash(tokenHash) {
        const row = await this.repo.findOneBy({ tokenHash });
        return row
            ? { id: row.id, userId: row.userId, tokenHash: row.tokenHash, expiresAt: row.expiresAt, revokedAt: row.revokedAt, revokeReason: row.revokeReason }
            : null;
    }
    async revoke(id, reason) {
        const result = await this.repo.update({ id, revokedAt: IsNull() }, { revokedAt: new Date(), revokeReason: reason });
        return (result.affected ?? 0) > 0;
    }
    async revokeAllForUser(userId) {
        await this.repo.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date(), revokeReason: 'CLOSED' });
    }
};
TypeOrmRefreshTokensRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(RefreshTokenOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmRefreshTokensRepository);
export { TypeOrmRefreshTokensRepository };
//# sourceMappingURL=typeorm-auth.repositories.js.map