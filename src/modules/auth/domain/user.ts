export interface User {
  id: string;
  email: string;
  name: string;
}

/** ROTATED: exchanged for a new pair (presenting it again means theft). CLOSED: logout or password change. */
export type RevokeReason = 'ROTATED' | 'CLOSED';

export interface RefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  revokeReason: RevokeReason | null;
}

export abstract class UsersRepository {
  abstract count(): Promise<number>;
  abstract findById(id: string): Promise<User | null>;
  /** The only method that exposes the password hash. */
  abstract findCredentials(email: string): Promise<{ user: User; passwordHash: string } | null>;
  abstract findPasswordHash(userId: string): Promise<string | null>;
  abstract create(user: User, passwordHash: string): Promise<void>;
  abstract updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
}

export abstract class RefreshTokensRepository {
  abstract create(token: RefreshToken): Promise<void>;
  abstract findByHash(tokenHash: string): Promise<RefreshToken | null>;
  /** Marks the token revoked only if it was still active. Returns false if it was already revoked. */
  abstract revoke(id: string, reason: RevokeReason): Promise<boolean>;
  abstract revokeAllForUser(userId: string): Promise<void>;
}

export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>;
  /** Always does the full work, even without a hash, so timing does not reveal whether the user exists. */
  abstract verify(password: string, hash: string | undefined): Promise<boolean>;
}
