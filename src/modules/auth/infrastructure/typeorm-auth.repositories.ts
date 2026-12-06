import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { RefreshTokensRepository, UsersRepository, type RefreshToken, type RevokeReason, type User } from '../domain/user.js';
import { RefreshTokenOrmEntity, UserOrmEntity } from './auth.orm-entities.js';

const toUser = (row: UserOrmEntity): User => ({ id: row.id, email: row.email, name: row.name });

@Injectable()
export class TypeOrmUsersRepository extends UsersRepository {
  constructor(@InjectRepository(UserOrmEntity) private readonly repo: Repository<UserOrmEntity>) {
    super();
  }

  count(): Promise<number> {
    return this.repo.count();
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.repo.findOneBy({ id });
    return row ? toUser(row) : null;
  }

  async findCredentials(email: string) {
    const row = await this.repo.findOneBy({ email: email.trim().toLowerCase() });
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }

  async findPasswordHash(userId: string): Promise<string | null> {
    return (await this.repo.findOneBy({ id: userId }))?.passwordHash ?? null;
  }

  async create(user: User, passwordHash: string): Promise<void> {
    const now = new Date();
    await this.repo.insert({ ...user, email: user.email.trim().toLowerCase(), passwordHash, createdAt: now, updatedAt: now });
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.repo.update({ id: userId }, { passwordHash, updatedAt: new Date() });
  }
}

@Injectable()
export class TypeOrmRefreshTokensRepository extends RefreshTokensRepository {
  constructor(@InjectRepository(RefreshTokenOrmEntity) private readonly repo: Repository<RefreshTokenOrmEntity>) {
    super();
  }

  async create(token: RefreshToken): Promise<void> {
    await this.repo.insert({ ...token, createdAt: new Date() });
  }

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    const row = await this.repo.findOneBy({ tokenHash });
    return row
      ? { id: row.id, userId: row.userId, tokenHash: row.tokenHash, expiresAt: row.expiresAt, revokedAt: row.revokedAt, revokeReason: row.revokeReason }
      : null;
  }

  async revoke(id: string, reason: RevokeReason): Promise<boolean> {
    // Conditional update: two concurrent refreshes with the same token cannot both succeed.
    const result = await this.repo.update({ id, revokedAt: IsNull() }, { revokedAt: new Date(), revokeReason: reason });
    return (result.affected ?? 0) > 0;
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.repo.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date(), revokeReason: 'CLOSED' });
  }
}
