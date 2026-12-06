var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, PrimaryColumn } from 'typeorm';
let UserOrmEntity = class UserOrmEntity {
    id;
    email;
    name;
    passwordHash;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], UserOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 190 }),
    __metadata("design:type", String)
], UserOrmEntity.prototype, "email", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], UserOrmEntity.prototype, "name", void 0);
__decorate([
    Column({ name: 'password_hash', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], UserOrmEntity.prototype, "passwordHash", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], UserOrmEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'updated_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], UserOrmEntity.prototype, "updatedAt", void 0);
UserOrmEntity = __decorate([
    Entity('users')
], UserOrmEntity);
export { UserOrmEntity };
let RefreshTokenOrmEntity = class RefreshTokenOrmEntity {
    id;
    userId;
    tokenHash;
    expiresAt;
    revokedAt;
    revokeReason;
    createdAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], RefreshTokenOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'user_id', type: 'char', length: 36 }),
    __metadata("design:type", String)
], RefreshTokenOrmEntity.prototype, "userId", void 0);
__decorate([
    Column({ name: 'token_hash', type: 'char', length: 64 }),
    __metadata("design:type", String)
], RefreshTokenOrmEntity.prototype, "tokenHash", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], RefreshTokenOrmEntity.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'revoked_at', type: 'datetime', precision: 3, nullable: true }),
    __metadata("design:type", Object)
], RefreshTokenOrmEntity.prototype, "revokedAt", void 0);
__decorate([
    Column({ name: 'revoke_reason', type: 'varchar', length: 10, nullable: true }),
    __metadata("design:type", Object)
], RefreshTokenOrmEntity.prototype, "revokeReason", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], RefreshTokenOrmEntity.prototype, "createdAt", void 0);
RefreshTokenOrmEntity = __decorate([
    Entity('refresh_tokens')
], RefreshTokenOrmEntity);
export { RefreshTokenOrmEntity };
//# sourceMappingURL=auth.orm-entities.js.map