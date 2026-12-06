var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidInputError } from '../../../shared/domain/errors.js';
import { PasswordHasher, RefreshTokensRepository, UsersRepository } from '../domain/user.js';
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export class InvalidCredentialsError extends Error {
    constructor(message = 'Credenciales inválidas') {
        super(message);
        this.name = 'InvalidCredentialsError';
    }
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
let AuthService = AuthService_1 = class AuthService {
    users;
    refreshTokens;
    hasher;
    jwt;
    logger = new Logger(AuthService_1.name);
    constructor(users, refreshTokens, hasher, jwt) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.hasher = hasher;
        this.jwt = jwt;
    }
    async login(email, password) {
        const found = await this.users.findCredentials(email);
        const valid = await this.hasher.verify(password, found?.passwordHash);
        if (!valid || !found)
            throw new InvalidCredentialsError('Correo o contraseña incorrectos');
        return this.issue(found.user.id);
    }
    async refresh(refreshToken) {
        const stored = await this.refreshTokens.findByHash(sha256(refreshToken));
        if (!stored)
            throw new InvalidCredentialsError('Sesión expirada');
        if (stored.revokedAt) {
            if (stored.revokeReason === 'ROTATED') {
                this.logger.warn(`Refresh token reuse detected for user ${stored.userId}; revoking all sessions`);
                await this.refreshTokens.revokeAllForUser(stored.userId);
            }
            throw new InvalidCredentialsError('Sesión expirada');
        }
        if (stored.expiresAt.getTime() < Date.now())
            throw new InvalidCredentialsError('Sesión expirada');
        if (!(await this.refreshTokens.revoke(stored.id, 'ROTATED')))
            throw new InvalidCredentialsError('Sesión expirada');
        if (!(await this.users.findById(stored.userId)))
            throw new InvalidCredentialsError('Sesión expirada');
        return this.issue(stored.userId);
    }
    async logout(refreshToken) {
        const stored = await this.refreshTokens.findByHash(sha256(refreshToken));
        if (stored)
            await this.refreshTokens.revoke(stored.id, 'CLOSED');
    }
    async changePassword(userId, currentPassword, newPassword) {
        const hash = await this.users.findPasswordHash(userId);
        if (!hash || !(await this.hasher.verify(currentPassword, hash)))
            throw new InvalidInputError('La contraseña actual es incorrecta');
        await this.users.updatePasswordHash(userId, await this.hasher.hash(newPassword));
        await this.refreshTokens.revokeAllForUser(userId);
        return this.issue(userId);
    }
    async authenticate(accessToken) {
        try {
            const { sub } = await this.jwt.verifyAsync(accessToken, { algorithms: ['HS256'] });
            return await this.users.findById(sub);
        }
        catch {
            return null;
        }
    }
    async ensureAdmin(admin) {
        if ((await this.users.count()) > 0)
            return false;
        await this.users.create({ id: randomUUID(), email: admin.email, name: admin.name }, await this.hasher.hash(admin.password));
        return true;
    }
    async issue(userId) {
        const refreshToken = randomBytes(32).toString('base64url');
        await this.refreshTokens.create({
            id: randomUUID(),
            userId,
            tokenHash: sha256(refreshToken),
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
            revokedAt: null,
            revokeReason: null,
        });
        const accessToken = await this.jwt.signAsync({ sub: userId }, { expiresIn: ACCESS_TOKEN_TTL_SECONDS, algorithm: 'HS256' });
        return { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS };
    }
};
AuthService = AuthService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersRepository,
        RefreshTokensRepository,
        PasswordHasher,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map