import { Repository } from 'typeorm';
import { RefreshTokensRepository, UsersRepository, type RefreshToken, type RevokeReason, type User } from '../domain/user.js';
import { RefreshTokenOrmEntity, UserOrmEntity } from './auth.orm-entities.js';
export declare class TypeOrmUsersRepository extends UsersRepository {
    private readonly repo;
    constructor(repo: Repository<UserOrmEntity>);
    count(): Promise<number>;
    findById(id: string): Promise<User | null>;
    findCredentials(email: string): Promise<{
        user: User;
        passwordHash: string;
    } | null>;
    findPasswordHash(userId: string): Promise<string | null>;
    create(user: User, passwordHash: string): Promise<void>;
    updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
}
export declare class TypeOrmRefreshTokensRepository extends RefreshTokensRepository {
    private readonly repo;
    constructor(repo: Repository<RefreshTokenOrmEntity>);
    create(token: RefreshToken): Promise<void>;
    findByHash(tokenHash: string): Promise<RefreshToken | null>;
    revoke(id: string, reason: RevokeReason): Promise<boolean>;
    revokeAllForUser(userId: string): Promise<void>;
}
