export interface User {
    id: string;
    email: string;
    name: string;
}
export type RevokeReason = 'ROTATED' | 'CLOSED';
export interface RefreshToken {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
    revokeReason: RevokeReason | null;
}
export declare abstract class UsersRepository {
    abstract count(): Promise<number>;
    abstract findById(id: string): Promise<User | null>;
    abstract findCredentials(email: string): Promise<{
        user: User;
        passwordHash: string;
    } | null>;
    abstract findPasswordHash(userId: string): Promise<string | null>;
    abstract create(user: User, passwordHash: string): Promise<void>;
    abstract updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
}
export declare abstract class RefreshTokensRepository {
    abstract create(token: RefreshToken): Promise<void>;
    abstract findByHash(tokenHash: string): Promise<RefreshToken | null>;
    abstract revoke(id: string, reason: RevokeReason): Promise<boolean>;
    abstract revokeAllForUser(userId: string): Promise<void>;
}
export declare abstract class PasswordHasher {
    abstract hash(password: string): Promise<string>;
    abstract verify(password: string, hash: string | undefined): Promise<boolean>;
}
