import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidInputError } from '../../../shared/domain/errors.js';
import { PasswordHasher, RefreshTokensRepository, UsersRepository, type User } from '../domain/user.js';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class InvalidCredentialsError extends Error {
  constructor(message = 'Credenciales inválidas') {
    super(message);
    this.name = 'InvalidCredentialsError';
  }
}

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly users: UsersRepository,
    private readonly refreshTokens: RefreshTokensRepository,
    private readonly hasher: PasswordHasher,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<TokenPair> {
    const found = await this.users.findCredentials(email);
    // Verify even when the user doesn't exist, so the response time doesn't reveal valid emails.
    const valid = await this.hasher.verify(password, found?.passwordHash);
    if (!valid || !found) throw new InvalidCredentialsError('Correo o contraseña incorrectos');
    return this.issue(found.user.id);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    const stored = await this.refreshTokens.findByHash(sha256(refreshToken));
    if (!stored) throw new InvalidCredentialsError('Sesión expirada');
    if (stored.revokedAt) {
      if (stored.revokeReason === 'ROTATED') {
        // A token already exchanged was presented again: it may have been stolen. End every session.
        this.logger.warn(`Refresh token reuse detected for user ${stored.userId}; revoking all sessions`);
        await this.refreshTokens.revokeAllForUser(stored.userId);
      }
      throw new InvalidCredentialsError('Sesión expirada');
    }
    if (stored.expiresAt.getTime() < Date.now()) throw new InvalidCredentialsError('Sesión expirada');
    // Lost the race against a concurrent refresh with the same token.
    if (!(await this.refreshTokens.revoke(stored.id, 'ROTATED'))) throw new InvalidCredentialsError('Sesión expirada');
    if (!(await this.users.findById(stored.userId))) throw new InvalidCredentialsError('Sesión expirada');
    return this.issue(stored.userId);
  }

  async logout(refreshToken: string): Promise<void> {
    const stored = await this.refreshTokens.findByHash(sha256(refreshToken));
    if (stored) await this.refreshTokens.revoke(stored.id, 'CLOSED');
  }

  /** Revokes every session, including the caller's, and returns a fresh pair for the caller. */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<TokenPair> {
    const hash = await this.users.findPasswordHash(userId);
    if (!hash || !(await this.hasher.verify(currentPassword, hash))) throw new InvalidInputError('La contraseña actual es incorrecta');
    await this.users.updatePasswordHash(userId, await this.hasher.hash(newPassword));
    await this.refreshTokens.revokeAllForUser(userId);
    return this.issue(userId);
  }

  /** Loads the user for an access token. Returns null when the token is invalid or the user is gone. */
  async authenticate(accessToken: string): Promise<User | null> {
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(accessToken, { algorithms: ['HS256'] });
      return await this.users.findById(sub);
    } catch {
      return null;
    }
  }

  async ensureAdmin(admin: { email: string; password: string; name: string }): Promise<boolean> {
    if ((await this.users.count()) > 0) return false;
    await this.users.create({ id: randomUUID(), email: admin.email, name: admin.name }, await this.hasher.hash(admin.password));
    return true;
  }

  private async issue(userId: string): Promise<TokenPair> {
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
}
